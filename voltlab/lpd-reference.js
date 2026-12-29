/* TSmartLabs · curriculum references for module pages.
   Independent of app.js and the dashboard's personal LPD controls. */
(() => {
  'use strict';

  const dataset = window.TSM_LPD_REFERENCE_DATA;
  if (!dataset || !document.body) return;

  const file = decodeURIComponent(window.location.pathname.split('/').pop() || '').toLowerCase();
  const module = dataset.modules && dataset.modules[file];
  if (!module) return;

  const create = (tag, className, text) => {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (text !== undefined) el.textContent = text;
    return el;
  };

  const root = create('div');
  root.id = 'tsm-lpd-ref-root';

  const trigger = create('button', '', '');
  trigger.id = 'tsm-lpd-ref-open';
  trigger.type = 'button';
  trigger.setAttribute('aria-haspopup', 'dialog');
  trigger.setAttribute('aria-expanded', 'false');
  trigger.setAttribute('aria-controls', 'tsm-lpd-ref-dialog');
  trigger.setAttribute('aria-label', `Open leerplandoelen en wenken voor ${module.id}, ${module.title}`);
  trigger.title = 'Bekijk de koppeling met het leerplan Elektrische installaties (januari 2024)';
  const mark = create('span', 'tsm-lpd-ref-mark', 'LPD');
  const triggerText = create('span', 'tsm-lpd-ref-button-text', 'Leerplandoelen');
  const triggerArrow = create('span', 'tsm-lpd-ref-arrow', '›');
  trigger.append(mark, triggerText, triggerArrow);

  const dialog = create('dialog');
  dialog.id = 'tsm-lpd-ref-dialog';
  dialog.setAttribute('aria-labelledby', 'tsm-lpd-ref-title');
  dialog.setAttribute('aria-describedby', 'tsm-lpd-ref-subtitle');

  const shell = create('div', 'tsm-lpd-ref-shell');
  const header = create('header', 'tsm-lpd-ref-header');
  const headingGroup = create('div', 'tsm-lpd-ref-heading-group');
  const sourceTag = create('p', 'tsm-lpd-ref-brand', `${dataset.source.title} · ${dataset.source.description}`);
  const dialogTitle = create('h2', 'tsm-lpd-ref-title', 'Leerplandoelen & wenken');
  dialogTitle.id = 'tsm-lpd-ref-title';
  const dialogSubtitle = create(
    'p',
    'tsm-lpd-ref-subtitle',
    `Bron: ${dataset.source.code}. Deze curriculumverwijzingen staan los van je persoonlijke LPD-instelling op het dashboard.`
  );
  dialogSubtitle.id = 'tsm-lpd-ref-subtitle';
  headingGroup.append(sourceTag, dialogTitle, dialogSubtitle);

  const close = create('button', 'tsm-lpd-ref-close', '×');
  close.id = 'tsm-lpd-ref-close';
  close.type = 'button';
  close.setAttribute('aria-label', 'Sluit leerplanreferenties');
  header.append(headingGroup, close);

  const content = create('div', 'tsm-lpd-ref-scroll');
  const moduleLine = create('div', 'tsm-lpd-ref-moduleline');
  const moduleTitle = create('span', 'tsm-lpd-ref-module-title', `${module.id} · ${module.title}`);
  const refs = Array.isArray(module.references) ? module.references : [];
  const count = create('span', 'tsm-lpd-ref-count', `${refs.length} ${refs.length === 1 ? 'leerplandoel' : 'leerplandoelen'}`);
  moduleLine.append(moduleTitle, count);
  content.append(moduleLine);

  const noteLabels = {
    'Aandachtspunt': 'Aandachtspunt uit het leerplan',
    'Wenk': 'Wenk uit het leerplan',
    'Extra': 'Extra',
    'Samenhang': 'Samenhang met eerdere graad'
  };

  const compactPages = (pages) => {
    const nums = [...new Set((pages || []).map(Number))].sort((a, b) => a - b);
    if (!nums.length) return '';
    const ranges = [];
    let start = nums[0];
    let end = nums[0];
    for (const value of nums.slice(1)) {
      if (value === end + 1) end = value;
      else {
        ranges.push(start === end ? `${start}` : `${start}–${end}`);
        start = end = value;
      }
    }
    ranges.push(start === end ? `${start}` : `${start}–${end}`);
    return ranges.join(', ');
  };

  if (!refs.length) {
    content.append(create(
      'p',
      'tsm-lpd-ref-empty',
      'Voor deze module is in de gecontroleerde inhoud geen voldoende directe koppeling gevonden. Om geforceerde koppelingen te vermijden, staan hier geen leerplandoelen.'
    ));
  } else {
    refs.forEach((ref) => {
      const objective = dataset.objectives && dataset.objectives[String(ref.id)];
      if (!objective) return;

      const card = create('article', 'tsm-lpd-ref-card');
      const cardHead = create('div', 'tsm-lpd-ref-card-head');
      cardHead.append(create('span', 'tsm-lpd-ref-number', `LPD ${ref.id}`));
      if (objective.section) cardHead.append(create('span', 'tsm-lpd-ref-section', objective.section));
      cardHead.append(create(
        'span',
        `tsm-lpd-ref-relation${ref.relation === 'partial' ? ' is-partial' : ''}`,
        ref.relation === 'partial' ? 'Deelaspect' : 'Directe aansluiting'
      ));
      card.append(cardHead);

      card.append(create('p', 'tsm-lpd-ref-copy tsm-lpd-ref-objective', objective.objective));
      if (ref.rationale) {
        const rationale = create('div', 'tsm-lpd-ref-rationale');
        rationale.append(create('span', 'tsm-lpd-ref-label', 'Aansluiting op deze module'));
        rationale.append(create('p', 'tsm-lpd-ref-copy', ref.rationale));
        card.append(rationale);
      }

      (objective.notes || []).forEach((note) => {
        const label = noteLabels[note.type] || note.type;
        card.append(create('h3', 'tsm-lpd-ref-label', label));
        card.append(create('p', 'tsm-lpd-ref-copy tsm-lpd-ref-note', note.text));
      });

      const pageText = compactPages(objective.source_pages);
      card.append(create(
        'p',
        'tsm-lpd-ref-source',
        `${dataset.source.title}, ${dataset.source.edition} · PDF p. ${pageText}`
      ));
      content.append(card);
    });
  }

  if (Array.isArray(dataset.sourceNotes) && dataset.sourceNotes.length) {
    content.append(create('p', 'tsm-lpd-ref-source-note', dataset.sourceNotes.join(' ')));
  }

  shell.append(header, content);
  dialog.append(shell);
  root.append(trigger, dialog);

  // Prefer the shared sidebar, then an explicit inline placement, then the fixed fallback.
  const sidebar = document.querySelector('.sidebar');
  const placement = document.querySelector('[data-tsm-lpd-ref-placement]');
  if (sidebar) {
    root.classList.add('tsm-lpd-ref-sidebar');
    sidebar.classList.add('tsm-lpd-ref-managed');
    sidebar.append(root);
  } else if (placement) {
    root.classList.add('tsm-lpd-ref-inline');
    placement.append(root);
  } else {
    root.classList.add('tsm-lpd-ref-fallback');
    document.body.append(root);
  }

  const openDialog = () => {
    trigger.setAttribute('aria-expanded', 'true');
    if (typeof dialog.showModal === 'function') dialog.showModal();
    else dialog.setAttribute('open', '');
    close.focus();
  };

  const closeDialog = () => {
    if (typeof dialog.close === 'function' && dialog.open) dialog.close();
    else dialog.removeAttribute('open');
    trigger.setAttribute('aria-expanded', 'false');
    trigger.focus();
  };

  trigger.addEventListener('click', openDialog);
  close.addEventListener('click', closeDialog);
  dialog.addEventListener('close', () => trigger.setAttribute('aria-expanded', 'false'));
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) closeDialog();
  });
  dialog.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && typeof dialog.showModal !== 'function') closeDialog();
  });
})();
