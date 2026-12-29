'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');
const TSMProgressStore = require('../progress-store.js');

function makeStorage(entries = {}) {
  const values = new Map(Object.entries(entries).map(([key, value]) => [
    key,
    typeof value === 'string' ? value : JSON.stringify(value)
  ]));
  const operations = [];
  return {
    values,
    operations,
    getItem(key) {
      operations.push(['getItem', key]);
      return values.has(key) ? values.get(key) : null;
    },
    setItem(key, value) {
      operations.push(['setItem', key]);
      values.set(key, String(value));
    },
    removeItem(key) {
      operations.push(['removeItem', key]);
      values.delete(key);
    }
  };
}

function byId(progress) {
  return new Map(progress.map(item => [item.moduleId, item]));
}

test('de adapter levert een uniforme status voor alle 31 modules', () => {
  const storage = makeStorage();
  const progress = TSMProgressStore.readAll(storage);
  assert.equal(progress.length, 31);
  assert.deepEqual(progress.map(item => item.moduleId), TSMProgressStore.MODULE_IDS);
  assert.ok(progress.every(item => item.status === 'unknown'));
  assert.ok(progress.every(item => item.lastVisitedLessonId === null));
});

test('M16 gebruikt de actuele negen onderdelen en vereist ze alle negen', () => {
  const incomplete = Array(9).fill(true);
  incomplete[8] = false;
  const storage = makeStorage({
    'tsm-m16-progress-comprehensive-v4': incomplete,
    'tsm-voltlab-v2-modules': {done: {M16: true}}
  });
  const item = TSMProgressStore.readModuleProgress(storage, 'M16', {M16: true});
  assert.equal(item.status, 'in_progress');
  assert.equal(item.completedCount, 8);
  assert.equal(item.totalCount, 9);
  assert.equal(item.percent, 89);
  assert.equal(item.sourceKey, 'tsm-m16-progress-comprehensive-v4');
  assert.equal(item.fallbackUsed, false, 'moduledata gaat vóór een bestaande dashboardvlag');
  assert.deepEqual(item.completedLessonIndices, [0, 1, 2, 3, 4, 5, 6, 7]);
  assert.equal(item.lastVisitedLessonId, null);

  const completeStorage = makeStorage({
    'tsm-m16-progress-comprehensive-v4': Array(9).fill(true)
  });
  const complete = TSMProgressStore.readModuleProgress(completeStorage, 'M16');
  assert.equal(complete.status, 'completed');
  assert.equal(complete.completedCount, 9);
  assert.equal(complete.percent, 100);
});

test('M16 leest v3 terug zonder het ontbrekende negende onderdeel af te vinken', () => {
  const storage = makeStorage({
    'tsm-m16-progress-comprehensive-v3': Array(8).fill(true)
  });
  const item = TSMProgressStore.readModuleProgress(storage, 'M16');
  assert.equal(item.sourceKey, 'tsm-m16-progress-comprehensive-v3');
  assert.equal(item.completedCount, 8);
  assert.equal(item.totalCount, 9);
  assert.equal(item.percent, 89);
  assert.equal(item.status, 'in_progress');
  assert.deepEqual(item.completedLessonIndices, [0, 1, 2, 3, 4, 5, 6, 7]);
});

test('M16 past voor v2 en rebuilt-v1 dezelfde lesherordening toe als de module', () => {
  const oldOrder = Array(8).fill(false);
  oldOrder[2] = true;
  const v2 = TSMProgressStore.readModuleProgress(
    makeStorage({'tsm-m16-progress-comprehensive-v2': oldOrder}),
    'M16'
  );
  assert.equal(v2.sourceKey, 'tsm-m16-progress-comprehensive-v2');
  assert.deepEqual(v2.completedLessonIndices, [7]);
  assert.equal(v2.completedCount, 1);
  assert.equal(v2.totalCount, 9);

  const legacy = TSMProgressStore.readModuleProgress(
    makeStorage({'tsm-m16-progress-rebuilt-v1': oldOrder}),
    'M16'
  );
  assert.equal(legacy.sourceKey, 'tsm-m16-progress-rebuilt-v1');
  assert.deepEqual(legacy.completedLessonIndices, [7]);
  assert.equal(legacy.totalCount, 9);
});

test('een aanwezige M16-sleutel wint van oudere versies; ongeldige invoer wordt niet afgerond', () => {
  const storage = makeStorage({
    'tsm-m16-progress-comprehensive-v4': Array(9).fill(false),
    'tsm-m16-progress-comprehensive-v3': Array(8).fill(true)
  });
  const item = TSMProgressStore.readModuleProgress(storage, 'M16');
  assert.equal(item.sourceKey, 'tsm-m16-progress-comprehensive-v4');
  assert.equal(item.completedCount, 0);
  assert.equal(item.status, 'not_started');

  const malformed = TSMProgressStore.readModuleProgress(
    makeStorage({'tsm-m16-progress-comprehensive-v4': '{kapot'}),
    'M16',
    {M16: true}
  );
  assert.equal(malformed.sourceKey, 'tsm-m16-progress-comprehensive-v4');
  assert.equal(malformed.status, 'not_started');
  assert.equal(malformed.fallbackUsed, false);
});

test('M05 respecteert de bestaande resetlogica van oude v1/v2-voortgang', () => {
  const legacy = TSMProgressStore.readModuleProgress(
    makeStorage({'tsm-start-stop-progress-v2': Array(9).fill(true)}),
    'M05',
    {M05: true}
  );
  assert.equal(legacy.sourceKey, 'tsm-start-stop-progress-v2');
  assert.equal(legacy.completedCount, 0);
  assert.equal(legacy.totalCount, 9);
  assert.equal(legacy.status, 'not_started');
  assert.equal(legacy.fallbackUsed, false);
});

test('bestaande dashboardvlag wordt alleen gebruikt als modulevoortgang ontbreekt', () => {
  const emptyStorage = makeStorage();
  const completeFallback = TSMProgressStore.readModuleProgress(emptyStorage, 'M16', {M16: true});
  assert.equal(completeFallback.status, 'completed');
  assert.equal(completeFallback.sourceKey, 'tsm-voltlab-v2-modules');
  assert.equal(completeFallback.fallbackUsed, true);
  assert.equal(completeFallback.completedCount, null);

  const incompleteFallback = TSMProgressStore.readModuleProgress(emptyStorage, 'M17', {M17: false});
  assert.equal(incompleteFallback.status, 'not_completed');
  assert.equal(incompleteFallback.fallbackUsed, true);

  const dataWins = TSMProgressStore.readModuleProgress(
    makeStorage({'tsm-m16-progress-comprehensive-v4': Array(9).fill(false)}),
    'M16',
    {M16: true}
  );
  assert.equal(dataWins.status, 'not_started');
  assert.equal(dataWins.fallbackUsed, false);
});

test('M15- en M24-versiefallbacks behouden hun bestaande lesherordening', () => {
  const m15v2 = TSMProgressStore.readModuleProgress(
    makeStorage({'tsm-multimeter-progress-v2': {4: true, 5: true, 15: true}}),
    'M15'
  );
  assert.equal(m15v2.sourceKey, 'tsm-multimeter-progress-v2');
  assert.equal(m15v2.totalCount, 17);
  assert.deepEqual(m15v2.completedLessonIndices, [4, 6, 16]);

  const m15v1 = TSMProgressStore.readModuleProgress(
    makeStorage({'tsm-multimeter-progress-v1': {7: true, 10: true}}),
    'M15'
  );
  assert.equal(m15v1.sourceKey, 'tsm-multimeter-progress-v1');
  assert.deepEqual(m15v1.completedLessonIndices, [9, 16]);

  const m24v3 = TSMProgressStore.readModuleProgress(
    makeStorage({'tsm-plc-logo-progress-v3': {5: true, 6: true, 10: true}}),
    'M24'
  );
  assert.equal(m24v3.sourceKey, 'tsm-plc-logo-progress-v3');
  assert.equal(m24v3.totalCount, 12);
  assert.deepEqual(m24v3.completedLessonIndices, [5, 6, 7, 11]);
});

test('M20 past de revisieregel in het geheugen toe en laat de opslag intact', () => {
  const raw = JSON.stringify({revision: 'old-revision', current: 2, 0: true, 1: true, 2: true, 3: true, 4: true, 5: true, 6: true, 7: true, 8: true});
  const storage = makeStorage({'tsm-ep20-progress-v1': raw});
  const item = TSMProgressStore.readModuleProgress(storage, 'M20');
  assert.equal(item.sourceKey, 'tsm-ep20-progress-v1');
  assert.equal(item.completedCount, 7, 'de oude revisie maakt de huidige stap 8 opnieuw onafgerond');
  assert.equal(item.totalCount, 8);
  assert.equal(item.status, 'in_progress');
  assert.equal(storage.values.get('tsm-ep20-progress-v1'), raw);
  assert.ok(storage.operations.every(([operation]) => operation === 'getItem'));
});

test('M19, M23 en M26 volgen de eigen betekenis van hun opgeslagen voortgang', () => {
  const m19 = TSMProgressStore.readModuleProgress(makeStorage({
    'tsm-hernieuwbaar-progress-v3': {
      chapterSteps: {
        0: [true, true, true],
        1: [true, true, false],
        2: [true, true, true]
      },
      2: true
    }
  }), 'M19');
  assert.equal(m19.completedCount, 8, 'de teller telt de drie afzonderlijke lesstappen per hoofdstuk');
  assert.equal(m19.totalCount, 18);
  assert.equal(m19.percent, 44);
  assert.equal(m19.status, 'in_progress');
  assert.deepEqual(m19.completedLessonIndices, [0, 1, 2, 3, 4, 6, 7, 8]);

  const m23 = TSMProgressStore.readModuleProgress(makeStorage({
    'praktijklab-sleuven-v1': {visited: [0, 1, 1], quiz: {done: true}}
  }), 'M23');
  assert.equal(m23.completedCount, 3);
  assert.equal(m23.totalCount, 5);
  assert.equal(m23.status, 'in_progress');

  const m26 = TSMProgressStore.readModuleProgress(makeStorage({
    'tsm-elektrisch-dossier-progress-v1': {
      revision: 'm26-huisinstallatie-project-20261211-v1',
      chapterSteps: {0: [true, true, true], 1: [true, true, false]}
    }
  }), 'M26');
  assert.equal(m26.completedCount, 5, 'de teller telt elke afgewerkte stap binnen de hoofdstukken');
  assert.equal(m26.totalCount, 18);
  assert.equal(m26.percent, 28);
  assert.deepEqual(m26.completedLessonIndices, [0, 1, 2, 3, 4]);
});

test('M27-formulierdata wordt niet als een afgeronde module verzonnen', () => {
  const item = TSMProgressStore.readModuleProgress(
    makeStorage({'tsm-m27-lra-tra-v1': {analyses: [{steps: []}]}}),
    'M27'
  );
  assert.equal(item.status, 'unknown');
  assert.equal(item.sourceKey, 'tsm-m27-lra-tra-v1');
  assert.equal(item.completedCount, null);
  assert.equal(item.totalCount, null);

  const fallback = TSMProgressStore.readModuleProgress(
    makeStorage({'tsm-m27-lra-tra-v1': {analyses: []}}),
    'M27',
    {M27: true}
  );
  assert.equal(fallback.status, 'completed');
  assert.equal(fallback.sourceKey, 'tsm-voltlab-v2-modules');
});

test('voortgang uitlezen wijzigt geen enkele lokale sleutel en voert geen writes uit', () => {
  const storage = makeStorage({
    'tsm-voltlab-v2-modules': {modules: {}, done: {M16: true}},
    'tsm-m16-progress-comprehensive-v4': Array(8).fill(true).concat(false),
    'tsm-m16-progress-comprehensive-v3': Array(8).fill(true),
    'tsm-multimeter-progress-v2': {5: true},
    'tsm-plc-logo-progress-v3': {5: true},
    'praktijklab-sleuven-v1': {visited: [0, 1], quiz: {done: false}}
  });
  const before = [...storage.values.entries()];
  const progress = TSMProgressStore.readAll(storage, {M16: true});
  assert.equal(progress.length, 31);
  assert.deepEqual([...storage.values.entries()], before);
  assert.ok(storage.operations.every(([operation]) => operation === 'getItem'));
});


test('onbetrouwbare of ontbrekende lesregistratie levert geen bruikbare voortgangsteller op', () => {
  const missing = TSMProgressStore.readModuleProgress(makeStorage(), 'M01');
  assert.equal(missing.status, 'unknown');
  assert.equal(missing.progressReliable, false);
  assert.equal(missing.completedCount, null);
  assert.equal(missing.totalCount, null);

  const malformed = TSMProgressStore.readModuleProgress(
    makeStorage({'tsm-symbolen-progress-v1': '{kapot'}),
    'M01'
  );
  assert.equal(malformed.status, 'not_started');
  assert.equal(malformed.progressReliable, false);
  assert.equal(malformed.hasProgressData, true);

  const wrongM16Shape = TSMProgressStore.readModuleProgress(
    makeStorage({'tsm-m16-progress-comprehensive-v4': {0: true, 1: true}}),
    'M16'
  );
  assert.equal(wrongM16Shape.progressReliable, false, 'M16 moet de actuele arrayvorm van negen onderdelen hebben');

  const validEmptyMap = TSMProgressStore.readModuleProgress(
    makeStorage({'tsm-symbolen-progress-v1': {}}),
    'M01'
  );
  assert.equal(validEmptyMap.progressReliable, true);
  assert.equal(validEmptyMap.completedCount, 0);
  assert.equal(validEmptyMap.totalCount, 8);
});

test('opdrachtcatalogus totalen en revisies blijven gelijk aan module-assignments.js', () => {
  const exerciseWindow = {};
  vm.runInNewContext(
    fs.readFileSync(path.join(__dirname, '..', 'serie-parallel-paper-exercises.js'), 'utf8'),
    {window: exerciseWindow}
  );
  assert.equal(exerciseWindow.TSM_M02_PAPER_TASKS.length, 3);
  assert.deepEqual(Array.from(exerciseWindow.TSM_M02_PAPER_TASKS, task => task.exercises.length), [30, 30, 30]);

  const assignmentWindow = {TSM_M02_PAPER_TASKS: exerciseWindow.TSM_M02_PAPER_TASKS};
  const assignmentSource = fs.readFileSync(path.join(__dirname, '..', 'module-assignments.js'), 'utf8')
    .replace('  const page = (location.pathname.split', '  globalThis.__catalog = MODULES;\n  const page = (location.pathname.split');
  const assignmentContext = {
    window: assignmentWindow,
    location: {pathname: '/index.html'},
    localStorage: {getItem() { return null; }}
  };
  vm.runInNewContext(assignmentSource, assignmentContext);
  const sourceCatalog = Object.values(assignmentContext.__catalog || {});
  assert.equal(sourceCatalog.length, 28);
  for (const module of sourceCatalog) {
    const metadata = TSMProgressStore.ASSIGNMENT_CATALOG[module.id];
    assert.ok(metadata, `${module.id} hoort in de adaptercatalogus te staan`);
    assert.equal(metadata.taskCount, module.tasks.length, `${module.id} opdrachtentotaal`);
    assert.equal(metadata.revision, module.revision || null, `${module.id} revisie`);
  }
  assert.deepEqual(
    ['M27', 'M28', 'M29'].filter(id => !TSMProgressStore.ASSIGNMENT_CATALOG[id]),
    ['M27', 'M28', 'M29']
  );
});

test('bestaande opdrachtvinkjes zijn alleen-lezen en ondersteunen leeg, gedeeltelijk en volledig', () => {
  const emptyStorage = makeStorage();
  const empty = byId(TSMProgressStore.readAssignments(emptyStorage));
  assert.equal(empty.size, 31);
  assert.equal(empty.get('M01').available, true);
  assert.equal(empty.get('M01').completedCount, 0);
  assert.equal(empty.get('M01').totalCount, 2);
  assert.equal(empty.get('M01').status, 'not_started');
  assert.equal(empty.get('M27').available, false);
  assert.equal(empty.get('M27').completedCount, null);
  assert.equal(empty.get('M28').available, false);
  assert.equal(empty.get('M29').available, false);

  const partialRaw = JSON.stringify({
    M01: {
      revision: 'm01-paper-redraw-p1-7-v1',
      done: [true, true],
      notes: ['bestaande notitie 1', 'bestaande notitie 2']
    },
    M02: {
      revision: 'm02-paper-60-v1',
      done: [true, false, true],
      notes: ['notitie serie-parallel']
    },
    M07: {
      revision: 'm07-opgave1-5-sinus-v3',
      done: [true, false, true, true, true],
      notes: ['bewaarde notitie M07']
    },
    M26: {
      revision: 'oud-project',
      done: [true, true, true, true, true],
      notes: ['oude projectnotitie']
    }
  });
  const partialStorage = makeStorage({[TSMProgressStore.ASSIGNMENT_STORAGE_KEY]: partialRaw});
  const partial = byId(TSMProgressStore.readAssignments(partialStorage));
  assert.equal(partial.get('M01').completedCount, 1, 'oude M01-vinkjes volgen de bestaande samenvoegingsregel');
  assert.deepEqual(partial.get('M01').completedTaskIndices, [0]);
  assert.equal(partial.get('M02').completedCount, 2);
  assert.equal(partial.get('M02').totalCount, 3);
  assert.equal(partial.get('M02').percent, 67);
  assert.equal(partial.get('M02').status, 'in_progress');
  assert.deepEqual(partial.get('M02').completedTaskIndices, [0, 2]);
  assert.equal(partial.get('M07').completedCount, 4, 'de vijf onveranderde oude M07-opdrachten blijven herkenbaar');
  assert.deepEqual(partial.get('M07').completedTaskIndices, [0, 2, 3, 4]);
  assert.equal(partial.get('M26').completedCount, 0, 'oude projectrevisie wordt niet als huidige opdrachtvoortgang geteld');
  assert.equal(partialStorage.values.get(TSMProgressStore.ASSIGNMENT_STORAGE_KEY), partialRaw,
    'vinkjes, revisies en notities blijven byte voor byte behouden');
  assert.ok(partialStorage.operations.every(([operation]) => operation === 'getItem'));

  const fullSaved = Object.fromEntries(Object.entries(TSMProgressStore.ASSIGNMENT_CATALOG).map(([id, item]) => [id, {
    ...(item.revision ? {revision: item.revision} : {}),
    done: Array(item.taskCount).fill(true),
    notes: ['laat bestaande notities staan']
  }]));
  const full = byId(TSMProgressStore.readAssignments(makeStorage({
    [TSMProgressStore.ASSIGNMENT_STORAGE_KEY]: fullSaved
  })));
  assert.equal(full.get('M01').completedCount, 2);
  assert.equal(full.get('M01').status, 'completed');
  assert.equal(full.get('M02').completedCount, 3);
  assert.equal(full.get('M02').status, 'completed');
  assert.equal(full.get('M27').status, 'not_registered');
});
