import express from 'express';
import helmet from 'helmet';
import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// This file is at the repository root, so the public root is __dirname (not its parent).
const root = path.dirname(fileURLToPath(import.meta.url));
const dataDir = path.join(root, 'data', 'projects');
const app = express();
app.disable('x-powered-by');
app.use(helmet({ contentSecurityPolicy: false }));
app.use(express.json({ limit: '12mb' }));
app.use((req, res, next) => {
  if (req.path.startsWith('/data/') || req.path === '/index.js') return res.sendStatus(404);
  next();
});
app.use(express.static(root, { index: 'index.html', dotfiles: 'deny', fallthrough: true }));

const statuses = ['received', 'review', 'approved', 'production', 'ready', 'completed'];
const adminKey = process.env.ADMIN_KEY || '';
const clean = (v, max = 200) => typeof v === 'string' ? v.trim().slice(0, max) : '';
const safeEqual = (a, b) => {
  const x = Buffer.from(String(a)); const y = Buffer.from(String(b));
  return x.length === y.length && crypto.timingSafeEqual(x, y);
};
function admin(req, res, next) {
  if (!adminKey) return res.status(503).json({ error: 'Admin disabled. Configure ADMIN_KEY in Render environment variables.' });
  if (!safeEqual(req.get('x-admin-key') || '', adminKey)) return res.status(401).json({ error: 'Unauthorized' });
  next();
}
function validImage(data) {
  return typeof data === 'string' && data.length < 11_000_000 && /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(data);
}
await fs.mkdir(dataDir, { recursive: true });

app.get('/api/health', (req, res) => res.json({
  ok: true, service: 'printwear-projects', frontend: 'root-index.html',
  payments: false, marketplaceCheckout: 'external', storage: 'local-filesystem',
  adminConfigured: !!adminKey
}));

app.post('/api/projects', async (req, res) => {
  try {
    const body = req.body || {}; const c = body.customer || {}; const p = body.configuration || {};
    const name = clean(c.name, 120); const email = clean(c.email, 180);
    if (!name || !/^\S+@\S+\.\S+$/.test(email)) return res.status(400).json({ error: 'Valid name and email are required' });
    if (p.artworkDataUrl && !validImage(p.artworkDataUrl)) return res.status(400).json({ error: 'Unsupported or oversized artwork' });
    let code;
    do { code = `PW-${new Date().getFullYear()}-${crypto.randomBytes(4).toString('hex').toUpperCase()}`; }
    while (await fs.access(path.join(dataDir, `${code}.json`)).then(() => true).catch(() => false));
    const project = {
      code, status: 'received', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
      customer: { name, email, phone: clean(c.phone, 40) },
      configuration: {
        product: clean(p.product, 30), productLabel: clean(p.productLabel, 50),
        color: clean(p.color, 20), size: clean(p.size, 8), side: clean(p.side, 20),
        sideLabel: clean(p.sideLabel, 40), quantity: Math.max(1, Math.min(100, Number(p.quantity) || 1)),
        designText: clean(p.designText, 80), font: clean(p.font, 40), printAreaCm: clean(p.printAreaCm, 20),
        language: clean(body.language, 5), source: clean(body.source, 40)
      },
      artworkDataUrl: p.artworkDataUrl || null
    };
    await fs.writeFile(path.join(dataDir, `${code}.json`), JSON.stringify(project, null, 2), { flag: 'wx' });
    res.status(201).json({ code, status: project.status });
  } catch (e) { console.error(e); res.status(500).json({ error: 'Could not save project' }); }
});

app.get('/api/admin/projects', admin, async (req, res) => {
  try {
    const files = (await fs.readdir(dataDir)).filter(x => x.endsWith('.json'));
    const projects = [];
    for (const f of files) {
      try { const p = JSON.parse(await fs.readFile(path.join(dataDir, f), 'utf8')); const { artworkDataUrl, ...summary } = p; projects.push({ ...summary, hasArtwork: !!artworkDataUrl }); } catch {}
    }
    projects.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    res.json({ projects });
  } catch { res.status(500).json({ error: 'Could not read projects' }); }
});
app.get('/api/admin/projects/:code', admin, async (req, res) => {
  const code = clean(req.params.code, 40);
  if (!/^PW-\d{4}-[A-F0-9]{8}$/.test(code)) return res.status(400).json({ error: 'Invalid code' });
  try { res.json(JSON.parse(await fs.readFile(path.join(dataDir, `${code}.json`), 'utf8'))); }
  catch { res.status(404).json({ error: 'Project not found' }); }
});
app.patch('/api/admin/projects/:code', admin, async (req, res) => {
  const code = clean(req.params.code, 40); const status = clean(req.body?.status, 30);
  if (!/^PW-\d{4}-[A-F0-9]{8}$/.test(code) || !statuses.includes(status)) return res.status(400).json({ error: 'Invalid code or status' });
  const file = path.join(dataDir, `${code}.json`);
  try {
    const p = JSON.parse(await fs.readFile(file, 'utf8')); p.status = status; p.updatedAt = new Date().toISOString();
    p.history = [...(p.history || []), { status, at: p.updatedAt }];
    await fs.writeFile(file, JSON.stringify(p, null, 2)); res.json({ code, status });
  } catch { res.status(404).json({ error: 'Project not found' }); }
});
app.get('/api/admin/projects/:code/artwork', admin, async (req, res) => {
  const code = clean(req.params.code, 40);
  try {
    const p = JSON.parse(await fs.readFile(path.join(dataDir, `${code}.json`), 'utf8'));
    if (!p.artworkDataUrl) return res.status(404).send('No artwork');
    const m = p.artworkDataUrl.match(/^data:(image\/(?:png|jpeg|webp));base64,(.+)$/);
    if (!m) return res.status(415).send('Unsupported artwork');
    const ext = m[1].split('/')[1].replace('jpeg', 'jpg');
    res.type(m[1]).attachment(`${code}.${ext}`).send(Buffer.from(m[2], 'base64'));
  } catch { return res.status(404).send('Project not found'); }
});
app.get('/admin', (req, res) => res.sendFile(path.join(root, 'admin.html')));
app.get('*', (req, res) => res.sendFile(path.join(root, 'index.html')));
const port = Number(process.env.PORT) || 3000;
app.listen(port, '0.0.0.0', () => console.log(`PRINTWEAR project server listening on ${port}`));
