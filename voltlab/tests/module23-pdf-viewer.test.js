'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const initViewer = require('../module23-pdf-viewer.js');
const projectRoot = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(projectRoot, 'kappen-slijpen.html'), 'utf8');

const pdfAnchors = [...html.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/gi)]
  .map(([, rawAttrs, rawLabel]) => ({
    attrs: Object.fromEntries([...rawAttrs.matchAll(/([\w-]+)="([^"]*)"/g)].map(([, key, value]) => [key, value])),
    label: rawLabel.replace(/<[^>]*>/g, '').trim()
  }))
  .filter(link => link.attrs['data-pdf-viewer']);
assert.equal(pdfAnchors.length, 2);
assert.deepEqual(pdfAnchors.map(link => link.attrs['data-pdf-viewer']), ['toolbox', 'samenvatting']);
assert.ok(html.includes('module23-pdf-viewer.js?v=module23-pdf-viewer-20261211-v1'));
assert.ok(!html.includes('pdfViewerFrame'), 'do not embed Chrome’s blocked PDF plugin in an iframe');

function makeElement() {
  return {
    listeners: {}, style: {}, disabled: false, open: false,
    addEventListener(type, callback) { this.listeners[type] = callback; },
    showModal() { this.open = true; },
    close() { this.open = false; this.listeners.close?.({}); },
    removeAttribute(name) { if (name === 'src') this.src = ''; }
  };
}
const ids = [
  'm23PdfViewer', 'm23PdfPage', 'm23PdfTitle', 'm23PdfPageStatus', 'm23PdfZoomStatus',
  'm23PdfFooter', 'm23PdfDownload', 'm23PdfPrevious', 'm23PdfNext', 'm23PdfZoomOut',
  'm23PdfZoomFit', 'm23PdfZoomIn', 'm23PdfClose'
];
const elements = Object.fromEntries(ids.map(id => [id, makeElement()]));
const links = [
  { dataset: { pdfViewer: 'toolbox' }, listeners: {}, addEventListener(type, callback) { this.listeners[type] = callback; } },
  { dataset: { pdfViewer: 'samenvatting' }, listeners: {}, addEventListener(type, callback) { this.listeners[type] = callback; } }
];
const document = {
  getElementById(id) { return elements[id]; },
  querySelectorAll(selector) { assert.equal(selector, '[data-pdf-viewer]'); return links; }
};
initViewer(document);

let prevented = false;
links[0].listeners.click({ preventDefault() { prevented = true; } });
assert.equal(prevented, true);
assert.equal(elements.m23PdfViewer.open, true);
assert.equal(elements.m23PdfPage.src, 'assets/module23/toolbox-01.png');
assert.equal(elements.m23PdfPageStatus.textContent, 'Pagina 1 van 7');
assert.equal(elements.m23PdfDownload.href, 'TOOLBOX%20SLIJPSCHIJF.pdf');
assert.equal(elements.m23PdfDownload.download, 'TOOLBOX SLIJPSCHIJF.pdf');
assert.equal(elements.m23PdfPrevious.disabled, true);
assert.equal(elements.m23PdfNext.disabled, false);

for (let page = 2; page <= 7; page++) elements.m23PdfNext.listeners.click();
assert.equal(elements.m23PdfPage.src, 'assets/module23/toolbox-07.png');
assert.equal(elements.m23PdfPageStatus.textContent, 'Pagina 7 van 7');
assert.equal(elements.m23PdfNext.disabled, true);
elements.m23PdfZoomIn.listeners.click();
assert.equal(elements.m23PdfPage.style.width, '125%');
assert.equal(elements.m23PdfZoomStatus.textContent, '125%');
elements.m23PdfZoomFit.listeners.click();
assert.equal(elements.m23PdfPage.style.width, '100%');
elements.m23PdfClose.listeners.click();
assert.equal(elements.m23PdfViewer.open, false);
assert.equal(elements.m23PdfPage.src, '');

links[1].listeners.click({ preventDefault() {} });
assert.equal(elements.m23PdfTitle.textContent, 'Visuele samenvatting · sleuven slijpen en uitkappen');
assert.equal(elements.m23PdfPage.src, 'assets/module23/samenvatting-01.png');
assert.equal(elements.m23PdfPageStatus.textContent, 'Pagina 1 van 1');
assert.equal(elements.m23PdfNext.disabled, true);
assert.equal(elements.m23PdfDownload.href, 'sleuven-samenvatting.pdf');

for (const file of [
  'assets/module23/toolbox-01.png', 'assets/module23/toolbox-02.png', 'assets/module23/toolbox-03.png',
  'assets/module23/toolbox-04.png', 'assets/module23/toolbox-05.png', 'assets/module23/toolbox-06.png',
  'assets/module23/toolbox-07.png', 'assets/module23/samenvatting-01.png'
]) assert.ok(fs.statSync(path.join(projectRoot, file)).size > 0, `missing page render: ${file}`);

console.log('Module 23 image-based PDF viewer: navigatie, zoom, download en sluiten werken.');
