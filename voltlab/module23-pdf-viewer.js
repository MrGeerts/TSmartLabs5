(function (root, factory) {
  const initViewer = factory();
  if (typeof module === 'object' && module.exports) module.exports = initViewer;
  if (root && root.document) initViewer(root.document);
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const documents = {
    toolbox: {
      title: 'Toolboxfiche · haakse slijpmachine',
      filename: 'TOOLBOX SLIJPSCHIJF.pdf',
      download: 'TOOLBOX%20SLIJPSCHIJF.pdf',
      pages: [
        'assets/module23/toolbox-01.png',
        'assets/module23/toolbox-02.png',
        'assets/module23/toolbox-03.png',
        'assets/module23/toolbox-04.png',
        'assets/module23/toolbox-05.png',
        'assets/module23/toolbox-06.png',
        'assets/module23/toolbox-07.png'
      ]
    },
    samenvatting: {
      title: 'Visuele samenvatting · sleuven slijpen en uitkappen',
      filename: 'sleuven-samenvatting.pdf',
      download: 'sleuven-samenvatting.pdf',
      pages: ['assets/module23/samenvatting-01.png']
    }
  };

  return function initModule23PdfViewer(doc) {
    const viewer = doc.getElementById('m23PdfViewer');
    if (!viewer || typeof viewer.showModal !== 'function') return null;

    const pageImage = doc.getElementById('m23PdfPage');
    const title = doc.getElementById('m23PdfTitle');
    const counter = doc.getElementById('m23PdfPageStatus');
    const zoomStatus = doc.getElementById('m23PdfZoomStatus');
    const footer = doc.getElementById('m23PdfFooter');
    const download = doc.getElementById('m23PdfDownload');
    const previous = doc.getElementById('m23PdfPrevious');
    const next = doc.getElementById('m23PdfNext');
    const zoomOut = doc.getElementById('m23PdfZoomOut');
    const zoomFit = doc.getElementById('m23PdfZoomFit');
    const zoomIn = doc.getElementById('m23PdfZoomIn');
    let current = null;
    let pageIndex = 0;
    let zoom = 100;

    function render() {
      if (!current) return;
      const pageCount = current.pages.length;
      pageImage.src = current.pages[pageIndex];
      pageImage.alt = `${current.title}, pagina ${pageIndex + 1} van ${pageCount}`;
      pageImage.style.width = `${zoom}%`;
      title.textContent = current.title;
      counter.textContent = `Pagina ${pageIndex + 1} van ${pageCount}`;
      zoomStatus.textContent = `${zoom}%`;
      previous.disabled = pageIndex === 0;
      next.disabled = pageIndex === pageCount - 1;
      zoomOut.disabled = zoom <= 50;
      zoomIn.disabled = zoom >= 225;
      download.href = current.download;
      download.download = current.filename;
      footer.textContent = `${current.title} · pagina ${pageIndex + 1} van ${pageCount}. De pagina’s worden als beeld getoond; download het origineel om tekst te selecteren of af te drukken.`;
    }

    function openDocument(key) {
      const documentData = documents[key];
      if (!documentData) return false;
      current = documentData;
      pageIndex = 0;
      zoom = 100;
      render();
      if (!viewer.open) viewer.showModal();
      return true;
    }

    doc.querySelectorAll('[data-pdf-viewer]').forEach(link => {
      link.addEventListener('click', event => {
        if (!documents[link.dataset.pdfViewer]) return;
        event.preventDefault();
        openDocument(link.dataset.pdfViewer);
      });
    });

    previous.addEventListener('click', () => {
      if (current && pageIndex > 0) {
        pageIndex--;
        render();
      }
    });
    next.addEventListener('click', () => {
      if (current && pageIndex < current.pages.length - 1) {
        pageIndex++;
        render();
      }
    });
    zoomOut.addEventListener('click', () => {
      if (current) {
        zoom = Math.max(50, zoom - 25);
        render();
      }
    });
    zoomFit.addEventListener('click', () => {
      if (current) {
        zoom = 100;
        render();
      }
    });
    zoomIn.addEventListener('click', () => {
      if (current) {
        zoom = Math.min(225, zoom + 25);
        render();
      }
    });
    doc.getElementById('m23PdfClose').addEventListener('click', () => viewer.close());
    viewer.addEventListener('click', event => {
      if (event.target === viewer) viewer.close();
    });
    viewer.addEventListener('close', () => {
      pageImage.removeAttribute('src');
      pageImage.alt = 'PDF-pagina';
      current = null;
    });
    viewer.addEventListener('keydown', event => {
      if (!current) return;
      if (event.key === 'ArrowLeft' && pageIndex > 0) {
        event.preventDefault();
        pageIndex--;
        render();
      } else if (event.key === 'ArrowRight' && pageIndex < current.pages.length - 1) {
        event.preventDefault();
        pageIndex++;
        render();
      }
    });

    return { openDocument };
  };
});
