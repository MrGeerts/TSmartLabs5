'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const test = require('node:test');

const root = path.join(__dirname, '..');
const indexHtml = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const appJs = fs.readFileSync(path.join(root, 'app.js'), 'utf8');
const pdfPath = path.join(root, 'assets', 'documenten', 'lpd-dekkingsmatrix.pdf');

function loadLpdData() {
  const context = {window: {}};
  vm.runInNewContext(fs.readFileSync(path.join(root, 'lpd-reference-data.js'), 'utf8'), context);
  return context.window.TSM_LPD_REFERENCE_DATA;
}

test('dashboardmatrix opent met één klik in een Chrome-veilige beeldpreview met PDF-download', () => {
  assert.match(indexHtml, /<button[^>]*id="lpdMatrixButton"[^>]*aria-label="Bekijk de LPD-dekkingsmatrix in een PDF-voorbeeld"/);
  assert.match(indexHtml, /id="lpdMatrixDialog"[^>]*aria-labelledby="lpdMatrixTitle"/);
  assert.match(indexHtml, /<img id="lpdMatrixPage" alt="PDF-pagina">/);
  assert.match(indexHtml, /id="lpdMatrixPrevious"/);
  assert.match(indexHtml, /id="lpdMatrixNext"/);
  assert.match(indexHtml, /id="lpdMatrixZoomIn"/);
  assert.match(indexHtml, /href="assets\/documenten\/lpd-dekkingsmatrix\.pdf" download="TSmartLabs-LPD-dekkingsmatrix\.pdf"/);
  assert.doesNotMatch(indexHtml, /<iframe[^>]+lpdMatrix/);
  assert.match(appJs, /lpdMatrixButton\.addEventListener\('click',openLpdMatrix\)/);
  assert.match(appJs, /lpdMatrixPages=Array\.from\(\{length:5\}/);
  assert.match(appJs, /lpdMatrixDialog\.showModal\(\)/);
  assert.match(appJs, /lpdMatrixDialog\.addEventListener\('close'/);
  assert.ok(indexHtml.includes('style.css?v=dashboard-progress-20261211-v6'));
  assert.ok(indexHtml.includes('app.js?v=dashboard-progress-20261211-v12'));
});

test('de Chrome-veilige preview heeft voor alle vijf PDF-pagina’s een gerenderde afbeelding', () => {
  const previewDir = path.join(root, 'assets', 'lpd-matrix-preview');
  const pageFiles = fs.readdirSync(previewDir).filter(name => /^page-\d{2}\.png$/.test(name)).sort();
  assert.deepEqual(pageFiles, ['page-01.png', 'page-02.png', 'page-03.png', 'page-04.png', 'page-05.png']);
  for (const filename of pageFiles) {
    const image = fs.readFileSync(path.join(previewDir, filename));
    assert.equal(image.subarray(0, 8).toString('hex'), '89504e470d0a1a0a', `${filename} is a PNG`);
    assert.ok(image.length > 50_000, `${filename} is a legible page render`);
  }
});

test('de gekoppelde LPD-matrix-PDF bestaat als valide PDF-bestand', () => {
  const pdf = fs.readFileSync(pdfPath);
  assert.equal(pdf.subarray(0, 5).toString('ascii'), '%PDF-');
  assert.ok(pdf.length > 100_000, 'de PDF bevat de matrix en het doelenregister');
});

test('de matrixbron bevat 31 modules en 38 LPD’s en markeert de acht zonder geregistreerde koppeling', () => {
  const data = loadLpdData();
  assert.equal(Object.keys(data.modules).length, 31);
  assert.equal(Object.keys(data.objectives).length, 38);
  const mapped = new Set(Object.values(data.modules).flatMap(module => module.references.map(ref => String(ref.id))));
  const missing = Object.keys(data.objectives).filter(id => !mapped.has(id));
  assert.deepEqual(missing, ['1', '5', '6', '8', '11', '16', '26', '27']);
});
