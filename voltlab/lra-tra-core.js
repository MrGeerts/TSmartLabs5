(function (root) {
  'use strict';

  // Vaste beoordelingsfactoren, schaalwaarden, categoriegrenzen en kleuren uit de aangeleverde risicomethode.
  const MATRIX = Object.freeze({
    severity: Object.freeze([
      { value: 1, label: 'Klein', consequences: ['Gering letsel of gezondheidseffect', 'Gering, binnen hekwerk', 'Geringe schade < € 1.000', 'Bekend, geen onrust'] },
      { value: 3, label: 'Matig', consequences: ['Letsel met werkverlet', 'Kleine lozing, klacht, geen definitief effect', 'Korte verstoring > € 1.000', 'Lokale onrust'] },
      { value: 7, label: 'Behoorlijk', consequences: ['Ernstig letsel met werkverlet', 'Beperkte lozing buiten hekwerk', 'Deelse stillegging > € 10.000', 'Regionale onrust, media'] },
      { value: 15, label: 'Ernstig', consequences: ['Dodelijke afloop of blijvende invaliditeit', 'Ernstige milieuschade', 'Operationele verliezen < € 100.000', 'Nationale onrust'] },
      { value: 40, label: 'Zeer ernstig / catastrofaal', consequences: ['Meerdere doden', 'Blijvende ernstige milieuschade', 'Enorme schade > € 1 miljoen', 'Internationale onrust'] }
    ]),
    likelihood: Object.freeze([
      { value: 0.5, label: 'Onwaarschijnlijk', frequency: 'Van gehoord in onderwijs' },
      { value: 1, label: 'Waarschijnlijk', frequency: 'Van gehoord in schoolbestuur' },
      { value: 2, label: 'Geregeld', frequency: 'Meerdere keren per jaar' },
      { value: 3, label: 'Maandelijks', frequency: 'Eén tot enkele keren per maand' },
      { value: 10, label: 'Dagelijks', frequency: 'Eén tot enkele keren per dag' }
    ]),
    categories: Object.freeze([
      { label: 'Aanvaardbaar', range: '0 t.e.m. 3', guidance: 'Aanvaardbaar – op langere termijn regelen', color: '#00B050' },
      { label: 'Belangrijk', range: '3,5 t.e.m. 7', guidance: 'Belangrijk – actie op korte termijn', color: '#FFFF00' },
      { label: 'Hoog', range: '7,5 t.e.m. 15', guidance: 'Hoog – direct maatregelen nemen', color: '#FF0000' },
      { label: 'Zeer hoog', range: '> 16', guidance: 'Zeer hoog – onmiddellijk stoppen en maatregelen treffen', color: '#C00000' }
    ])
  });

  function numberOrNull(value) {
    if (value === '' || value === null || value === undefined) return null;
    const number = Number(value);
    return Number.isFinite(number) ? number : null;
  }

  function riskScore(severity, likelihood) {
    const e = numberOrNull(severity);
    const w = numberOrNull(likelihood);
    const validE = MATRIX.severity.some((factor) => factor.value === e);
    const validW = MATRIX.likelihood.some((factor) => factor.value === w);
    return validE && validW ? e * w : null;
  }

  function categoryIndex(score) {
    const value = numberOrNull(score);
    if (value === null || value < 0) return null;
    // Oorspronkelijke grenslogica behouden: <=3, <=7, <=15, daarboven.
    if (value <= 3) return 0;
    if (value <= 7) return 1;
    if (value <= 15) return 2;
    return 3;
  }

  function formatScore(score) {
    const value = numberOrNull(score);
    if (value === null) return '—';
    return Number.isInteger(value) ? String(value) : String(value).replace('.', ',');
  }

  function escapeText(value) {
    return String(value === undefined || value === null ? '' : value);
  }

  function createId() {
    try {
      if (root.crypto && typeof root.crypto.randomUUID === 'function') return root.crypto.randomUUID();
    } catch (_) {}
    return 'm27-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10);
  }

  function safeRecord(value) {
    return value && typeof value === 'object' && !Array.isArray(value) ? value : {};
  }

  function valueOrBlank(value) {
    return typeof value === 'string' ? value : value === undefined || value === null ? '' : String(value);
  }

  function docTitle(doc, index) {
    const name = valueOrBlank(doc && doc.name).trim();
    return name || 'Geïmporteerde TRA ' + (index + 1);
  }

  function fromLegacyDoc(doc, profile, index) {
    const source = safeRecord(doc);
    const rows = Array.isArray(source.rows) ? source.rows : [];
    const steps = [];
    const stepByName = new Map();
    const hazards = [];

    rows.forEach((row, rowIndex) => {
      const item = safeRecord(row);
      const task = valueOrBlank(item.task).trim();
      const key = task || '__zonder-werkstap-' + rowIndex;
      let step = stepByName.get(key);
      if (!step) {
        step = { id: createId(), title: task, description: '' };
        stepByName.set(key, step);
        steps.push(step);
      }
      const e = numberOrNull(item.e);
      const w = numberOrNull(item.w);
      hazards.push({
        id: createId(),
        stepId: step.id,
        hazard: valueOrBlank(item.risk),
        scenario: '',
        effect: valueOrBlank(item.effect),
        affected: '',
        initialE: MATRIX.severity.some((factor) => factor.value === e) ? e : null,
        initialW: MATRIX.likelihood.some((factor) => factor.value === w) ? w : null,
        measures: {
          source: '', technical: '', organization: '', ppe: '',
          other: valueOrBlank(item.action),
          notes: valueOrBlank(item.note)
        },
        residualE: null,
        residualW: null,
        residualExplanation: ''
      });
    });

    const originalProfile = safeRecord(profile);
    const date = valueOrBlank(source.date).trim();
    return {
      schema: 'tsmartlabs-m27-analysis',
      version: 1,
      id: createId(),
      type: 'tra',
      mode: 'independent',
      title: docTitle(source, index),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      meta: {
        studentName: valueOrBlank(source.author),
        className: valueOrBlank(source.classes || source.group),
        date: date || new Date().toISOString().slice(0, 10),
        campus: valueOrBlank(source.campus || originalProfile.campus),
        location: valueOrBlank(source.site || originalProfile.site),
        task: valueOrBlank(source.description),
        materials: valueOrBlank(source.products),
        tools: valueOrBlank(source.equipment)
      },
      data: {
        tra: {
          workSteps: steps,
          hazards,
          finalStatus: ''
        }
      },
      ui: { step: 0, hintLevels: {}, activeWorkStepId: steps[0] ? steps[0].id : '', activeHazardId: hazards[0] ? hazards[0].id : '' },
      // Bewaar niet-bewerkte velden van het bestaande dossier bij import.
      legacyDoc: source
    };
  }

  function fromLegacyBackup(payload) {
    const source = safeRecord(payload);
    if (!Array.isArray(source.docs) || !source.docs.length) {
      throw new Error('Dit JSON-bestand bevat geen oudere taakrisicoanalyse-dossiers.');
    }
    return source.docs.map((doc, index) => fromLegacyDoc(doc, source.profile, index));
  }

  function fromM27Payload(payload) {
    const source = safeRecord(payload);
    if (source.schema === 'tsmartlabs-m27-analysis' && source.analysis) return [source.analysis];
    if (source.schema === 'tsmartlabs-m27-backup' && Array.isArray(source.analyses)) return source.analyses;
    if (source.analysis && source.analysis.schema === 'tsmartlabs-m27-analysis') return [source.analysis];
    if (Array.isArray(source.analyses)) return source.analyses;
    return null;
  }

  function measuresToText(hazard) {
    const measures = safeRecord(hazard && hazard.measures);
    const lines = [];
    if (measures.source) lines.push('Aan de bron: ' + valueOrBlank(measures.source));
    if (measures.technical) lines.push('Technisch / collectief: ' + valueOrBlank(measures.technical));
    if (measures.organization) lines.push('Organisatorisch: ' + valueOrBlank(measures.organization));
    if (measures.ppe) lines.push('PBM: ' + valueOrBlank(measures.ppe));
    if (measures.other) lines.push(valueOrBlank(measures.other));
    if (measures.combined) lines.push(valueOrBlank(measures.combined));
    return lines.join('\n');
  }

  function residualNote(hazard) {
    const score = riskScore(hazard && hazard.residualE, hazard && hazard.residualW);
    if (score === null) return '';
    const category = MATRIX.categories[categoryIndex(score)];
    const explanation = valueOrBlank(hazard.residualExplanation).trim();
    return 'M27-restrisico: E ' + formatScore(hazard.residualE) + ' × W ' + formatScore(hazard.residualW) + ' = ' + formatScore(score) + ' (' + category.guidance + ').' + (explanation ? '\nToelichting leerling: ' + explanation : '');
  }

  function toLegacyDoc(analysis, options) {
    const a = safeRecord(analysis);
    const meta = safeRecord(a.meta);
    const data = safeRecord(a.data);
    const tra = safeRecord(data.tra);
    const workSteps = Array.isArray(tra.workSteps) ? tra.workSteps : [];
    const hazards = Array.isArray(tra.hazards) ? tra.hazards : [];
    const stepNames = new Map(workSteps.map((step) => [step.id, valueOrBlank(step.title)]));
    const original = safeRecord(a.legacyDoc);
    const rows = hazards.map((hazard) => {
      const h = safeRecord(hazard);
      const score = riskScore(h.initialE, h.initialW);
      const baseNote = valueOrBlank(safeRecord(h.measures).notes).trim();
      const extraNote = residualNote(h);
      const note = [baseNote, extraNote].filter(Boolean).join('\n\n');
      return {
        task: stepNames.get(h.stepId) || '',
        risk: [valueOrBlank(h.hazard).trim(), valueOrBlank(h.scenario).trim()].filter(Boolean).join(' — '),
        effect: valueOrBlank(h.effect),
        action: measuresToText(h),
        note,
        e: score === null ? '' : numberOrNull(h.initialE),
        w: score === null ? '' : numberOrNull(h.initialW)
      };
    });

    // De oudere rij-import gebruikt op dossierniveau tekst/boolean-velden en rows.
    const doc = {};
    Object.entries(original).forEach(([key, value]) => {
      if (key === 'rows') return;
      if (typeof value === 'string' || typeof value === 'boolean') doc[key] = value;
    });
    Object.assign(doc, {
      campus: valueOrBlank(meta.campus),
      site: valueOrBlank(meta.location),
      group: valueOrBlank(meta.className),
      author: valueOrBlank(meta.studentName),
      ta: valueOrBlank(original.ta),
      teachers: valueOrBlank(original.teachers),
      classes: valueOrBlank(meta.className),
      name: valueOrBlank(a.title) || 'TRA · concept',
      id: valueOrBlank(original.id) || createId(),
      date: valueOrBlank(meta.date),
      equipment: valueOrBlank(meta.tools),
      source: 'M27 · handmatig / begeleid',
      rows,
      checked: false,
      products: valueOrBlank(meta.materials),
      description: valueOrBlank(meta.task),
      pa: valueOrBlank(original.pa),
      cpbw: valueOrBlank(original.cpbw),
      revision: valueOrBlank(original.revision)
    });

    if (options && options.requireScores && rows.some((row) => row.e === '' || row.w === '')) {
      throw new Error('Kies eerst voor ieder TRA-gevaar de oorspronkelijke Ernst (E) en Waarschijnlijkheid (W).');
    }
    return doc;
  }

  function toLegacyBackup(analyses) {
    const list = Array.isArray(analyses) ? analyses : [analyses];
    const traList = list.filter((analysis) => analysis && analysis.type === 'tra');
    if (!traList.length) throw new Error('Er is geen TRA om naar het oudere rijformaat om te zetten.');
    return {
      profile: { campus: '', site: '', group: '', author: '', ta: '', teachers: '', classes: '' },
      docs: traList.map((analysis) => toLegacyDoc(analysis, { requireScores: true }))
    };
  }

  const API = Object.freeze({
    MATRIX,
    riskScore,
    categoryIndex,
    formatScore,
    fromLegacyDoc,
    fromLegacyBackup,
    fromM27Payload,
    toLegacyDoc,
    toLegacyBackup,
    measuresToText,
    residualNote
  });

  root.TSM_M27_CORE = API;
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
})(typeof window !== 'undefined' ? window : globalThis);
