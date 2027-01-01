const $ = (id) => document.getElementById(id);
const preview = $('previewCanvas');
const pctx = preview.getContext('2d');
const design = document.createElement('canvas');
design.width = 800; design.height = 1000;
const dctx = design.getContext('2d');
let originalFile = null;
let sourceImage = null;
let lastArtworkBlob = null;
let lastPreviewBlob = null;

function drawDesign() {
  dctx.clearRect(0, 0, design.width, design.height);
  if (sourceImage) {
    const scale = Math.min(650 / sourceImage.width, 690 / sourceImage.height);
    const w = sourceImage.width * scale, h = sourceImage.height * scale;
    dctx.drawImage(sourceImage, (800 - w) / 2, 70 + (690 - h) / 2, w, h);
  }
  const text = $('designText').value.trim();
  if (text) {
    const size = Number($('textSize').value);
    dctx.fillStyle = $('textColor').value;
    dctx.textAlign = 'center'; dctx.textBaseline = 'middle';
    dctx.font = `800 ${size}px Arial, sans-serif`;
    const maxWidth = 740;
    let fontSize = size;
    while (dctx.measureText(text).width > maxWidth && fontSize > 12) {
      fontSize -= 2; dctx.font = `800 ${fontSize}px Arial, sans-serif`;
    }
    dctx.fillText(text, 400, 875, maxWidth);
  }
  pctx.clearRect(0, 0, preview.width, preview.height);
  pctx.drawImage(design, 0, 0, preview.width, preview.height);
}
function updateGarment() {
  const color = $('color').value;
  const map = { 'Biały':'white', 'Czarny':'black', 'Szary':'gray', 'Granatowy':'navy', 'Czerwony':'red', 'Butelkowa zieleń':'green', 'Beżowy':'beige' };
  const productClass = $('product').value === 'Bluza' ? 'hoodie' : 'tee';
  $('mockup').className = `garment ${map[color] || 'white'} ${productClass}`;
  updatePlacement();
}
function updatePlacement() {
  const placement = $('placement').value;
  const frame = $('mockup').querySelector('.print-window');
  if (placement === 'Tył') { frame.style.left = '31%'; frame.style.top = '25%'; frame.style.width = '38%'; frame.style.height = '50%'; }
  else if (placement.includes('rękaw')) { frame.style.left = placement.includes('Lewy') ? '7%' : '55%'; frame.style.top = '30%'; frame.style.width = '25%'; frame.style.height = '27%'; }
  else if (placement.includes('środek')) { frame.style.left = '31%'; frame.style.top = '34%'; frame.style.width = '38%'; frame.style.height = '43%'; }
  else { frame.style.left = '37%'; frame.style.top = '24%'; frame.style.width = '26%'; frame.style.height = '30%'; }
}
function blobFromCanvas(canvas) {
  return new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
}
async function makePrintFile() {
  // 28 x 35 cm at 300 DPI. This keeps the maximum artwork width below a 30 cm DTF film.
  const out = document.createElement('canvas');
  out.width = Math.round(28 / 2.54 * 300);
  out.height = Math.round(35 / 2.54 * 300);
  const ctx = out.getContext('2d');
  ctx.clearRect(0, 0, out.width, out.height);
  ctx.drawImage(design, 0, 0, out.width, out.height);
  return blobFromCanvas(out);
}
$('imageFile').addEventListener('change', async (event) => {
  const file = event.target.files?.[0];
  if (!file) return;
  if (file.size > 12 * 1024 * 1024) { alert('Maksymalny rozmiar pliku to 12 MB.'); event.target.value = ''; return; }
  if (!['image/png','image/jpeg','image/webp'].includes(file.type)) { alert('Wybierz plik PNG, JPG lub WEBP.'); event.target.value = ''; return; }
  try {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => { sourceImage = img; originalFile = file; drawDesign(); URL.revokeObjectURL(url); };
    img.onerror = () => { URL.revokeObjectURL(url); alert('Nie udało się odczytać obrazu.'); };
    img.src = url;
  } catch { alert('Nie udało się wczytać obrazu.'); }
});
['designText','textColor','textSize'].forEach(id => $(id).addEventListener('input', drawDesign));
$('color').addEventListener('change', updateGarment);
$('product').addEventListener('change', updateGarment);
$('placement').addEventListener('change', updatePlacement);
$('clearDesign').addEventListener('click', () => {
  originalFile = null; sourceImage = null; $('imageFile').value = ''; $('designText').value = ''; drawDesign();
});
$('projectForm').addEventListener('submit', async (event) => {
  event.preventDefault();
  const message = $('formMessage');
  const button = $('sendButton');
  if (!originalFile && !$('designText').value.trim()) { message.className = 'form-message error'; message.textContent = 'Dodaj obraz lub wpisz tekst do nadruku.'; return; }
  if (!$('consent').checked) { message.className = 'form-message error'; message.textContent = 'Zaznacz zgodę na przetwarzanie danych.'; return; }
  button.disabled = true; button.textContent = 'Wysyłanie projektu…';
  message.className = 'form-message'; message.textContent = '';
  try {
    drawDesign();
    lastArtworkBlob = await makePrintFile();
    lastPreviewBlob = await blobFromCanvas(preview);
    const form = new FormData(event.currentTarget);
    form.append('product', $('product').value);
    form.append('color', $('color').value);
    form.append('size', $('size').value);
    form.append('placement', $('placement').value);
    if (originalFile) form.append('original', originalFile, originalFile.name);
    form.append('designText', $('designText').value.trim());
    form.append('artwork', lastArtworkBlob, 'projekt-DTF.png');
    form.append('preview', lastPreviewBlob, 'podglad.png');
    const response = await fetch('/api/projects', { method: 'POST', body: form });
    const result = await response.json();
    if (!response.ok || !result.ok) throw new Error(result.error || 'Nie udało się wysłać projektu.');
    message.className = 'form-message success';
    message.textContent = `Projekt wysłany. Numer projektu: ${result.code}. Dziękujemy!`;
    event.currentTarget.reset(); originalFile = null; sourceImage = null; drawDesign();
  } catch (error) {
    message.className = 'form-message error';
    message.textContent = error.message || 'Błąd wysyłania. Spróbuj ponownie.';
  } finally {
    button.disabled = false; button.innerHTML = 'Wyślij projekt <span>→</span>';
  }
});
$('year').textContent = new Date().getFullYear();
updateGarment(); drawDesign();
