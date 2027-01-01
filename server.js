import express from 'express';
import helmet from 'helmet';
import multer from 'multer';
import nodemailer from 'nodemailer';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = Number(process.env.PORT || 10000);
const DESTINATION = process.env.ORDER_EMAIL || 'allegro.printweardtfpl@gmail.com';
const MAX_FILE = 12 * 1024 * 1024;

app.disable('x-powered-by');
app.use(helmet({ contentSecurityPolicy: { directives: {
  defaultSrc: ["'self'"], scriptSrc: ["'self'"], styleSrc: ["'self'", "'unsafe-inline'"],
  imgSrc: ["'self'", 'data:', 'blob:'], connectSrc: ["'self'"], objectSrc: ["'none'"],
  baseUri: ["'self'"], formAction: ["'self'"]
} } }));
app.use(express.static(path.join(__dirname, 'public')));

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: MAX_FILE, files: 3 } });
const rate = new Map();
function rateLimit(req, res, next) {
  const now = Date.now();
  const key = req.ip;
  const entry = rate.get(key) || { start: now, count: 0 };
  if (now - entry.start > 10 * 60 * 1000) { entry.start = now; entry.count = 0; }
  entry.count += 1;
  rate.set(key, entry);
  if (entry.count > 8) return res.status(429).json({ ok: false, error: 'Za dużo prób. Spróbuj ponownie później.' });
  next();
}

function clean(value, max = 300) {
  return String(value ?? '').replace(/[\u0000-\u001f<>]/g, ' ').trim().slice(0, max);
}
function safeFilename(name, fallback) {
  const cleaned = path.basename(String(name || fallback)).replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 100);
  return cleaned || fallback;
}

function crc32(buffer) {
  let crc = 0xffffffff;
  for (const byte of buffer) {
    crc ^= byte;
    for (let bit = 0; bit < 8; bit++) crc = (crc >>> 1) ^ ((crc & 1) ? 0xedb88320 : 0);
  }
  return (crc ^ 0xffffffff) >>> 0;
}
function pngWith300Dpi(input) {
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  if (input.length < 33 || !input.subarray(0, 8).equals(signature)) throw new Error('Invalid PNG signature');
  let offset = 8;
  const chunks = [];
  let inserted = false;
  while (offset + 12 <= input.length) {
    const length = input.readUInt32BE(offset);
    const end = offset + 12 + length;
    if (end > input.length) throw new Error('Invalid PNG chunk');
    const type = input.toString('ascii', offset + 4, offset + 8);
    chunks.push(input.subarray(offset, end));
    offset = end;
    if (type === 'IHDR' && !inserted) {
      const data = Buffer.alloc(9);
      data.writeUInt32BE(11811, 0); data.writeUInt32BE(11811, 4); data[8] = 1;
      const typeBuffer = Buffer.from('pHYs');
      const crcInput = Buffer.concat([typeBuffer, data]);
      const chunk = Buffer.alloc(12 + data.length);
      chunk.writeUInt32BE(data.length, 0); typeBuffer.copy(chunk, 4); data.copy(chunk, 8);
      chunk.writeUInt32BE(crc32(crcInput), 8 + data.length);
      chunks.push(chunk); inserted = true;
    }
    if (type === 'IEND') break;
  }
  if (!inserted) throw new Error('PNG missing IHDR');
  return Buffer.concat([signature, ...chunks]);
}

function smtpConfigured() {
  return Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);
}

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'PRINTWEAR DTF PL configurator', emailConfigured: smtpConfigured() });
});

app.post('/api/projects', rateLimit, upload.fields([
  { name: 'original', maxCount: 1 }, { name: 'artwork', maxCount: 1 }, { name: 'preview', maxCount: 1 }
]), async (req, res) => {
  try {
    if (!smtpConfigured()) return res.status(503).json({ ok: false, error: 'Wysyłka e-mail nie jest jeszcze skonfigurowana.' });
    const fields = req.body || {};
    const name = clean(fields.name, 100);
    const email = clean(fields.email, 180);
    const phone = clean(fields.phone, 50);
    const product = clean(fields.product, 60);
    const color = clean(fields.color, 60);
    const size = clean(fields.size, 20);
    const placement = clean(fields.placement, 60);
    const notes = clean(fields.notes, 1500);
    if (!name || !email || !product || !color || !size || !placement) {
      return res.status(400).json({ ok: false, error: 'Uzupełnij wymagane pola formularza.' });
    }
    if (!/^\S+@\S+\.\S+$/.test(email)) return res.status(400).json({ ok: false, error: 'Podaj poprawny adres e-mail.' });
    const files = req.files || {};
    const original = files.original?.[0];
    const artwork = files.artwork?.[0];
    const preview = files.preview?.[0];
    if (!artwork || !preview) return res.status(400).json({ ok: false, error: 'Brakuje plików projektu.' });
    if (!original && !clean(fields.designText, 80)) return res.status(400).json({ ok: false, error: 'Dodaj obraz lub tekst do nadruku.' });
    if (original && !['image/png', 'image/jpeg', 'image/webp'].includes(original.mimetype)) return res.status(400).json({ ok: false, error: 'Nieobsługiwany format oryginalnego obrazu.' });
    if (artwork.mimetype !== 'image/png' || preview.mimetype !== 'image/png') return res.status(400).json({ ok: false, error: 'Pliki projektu muszą być w formacie PNG.' });
    if (original && original.size + artwork.size + preview.size > 20 * 1024 * 1024) return res.status(413).json({ ok: false, error: 'Łączny rozmiar załączników nie może przekraczać 20 MB.' });
    let printArtwork;
    try { printArtwork = pngWith300Dpi(artwork.buffer); pngWith300Dpi(preview.buffer); }
    catch { return res.status(400).json({ ok: false, error: 'Jeden z plików PNG jest uszkodzony.' }); }
    const code = `PW-${new Date().toISOString().slice(0,10).replaceAll('-', '')}-${Math.random().toString(36).slice(2,8).toUpperCase()}`;
    const transport = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT || 587),
      secure: String(process.env.SMTP_SECURE || 'false') === 'true',
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
      connectionTimeout: 15000, greetingTimeout: 15000, socketTimeout: 30000
    });
    const lines = [
      `Nowy projekt PRINTWEAR DTF PL: ${code}`, '',
      `Klient: ${name}`, `E-mail: ${email}`, `Telefon: ${phone || 'Nie podano'}`,
      `Produkt: ${product}`, `Kolor: ${color}`, `Rozmiar: ${size}`, `Miejsce nadruku: ${placement}`,
      `Tekst nadruku: ${clean(fields.designText, 80) || 'Brak'}`,
      `Uwagi: ${notes || 'Brak'}`, '',
      'Załączniki: oryginalny plik klienta, projekt PNG do druku oraz podgląd produktu.'
    ];
    await transport.sendMail({
      from: process.env.SMTP_FROM || process.env.SMTP_USER,
      to: DESTINATION,
      replyTo: email,
      subject: `[PRINTWEAR] Nowy projekt ${code} — ${product}`,
      text: lines.join('\n'),
      attachments: [
        ...(original ? [{ filename: safeFilename(original.originalname, 'original'), content: original.buffer, contentType: original.mimetype }] : []),
        { filename: `${code}-projekt-DTF-300dpi.png`, content: printArtwork, contentType: 'image/png' },
        { filename: `${code}-podglad.png`, content: preview.buffer, contentType: 'image/png' }
      ]
    });
    await transport.close();
    res.json({ ok: true, code, message: 'Projekt został wysłany.' });
  } catch (error) {
    console.error('Project email failed:', error?.message || error);
    res.status(500).json({ ok: false, error: 'Nie udało się wysłać projektu. Spróbuj ponownie później.' });
  }
});

app.get('*', (_req, res) => res.sendFile(path.join(__dirname, 'public', 'index.html')));
app.listen(PORT, () => console.log(`PRINTWEAR configurator listening on ${PORT}`));
