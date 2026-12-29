'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const tracker = require('../learning-tracker.js');

const root = path.join(__dirname, '..');

function makeStorage(entries = {}) {
  const values = new Map(Object.entries(entries).map(([key, value]) => [
    key,
    typeof value === 'string' ? value : JSON.stringify(value)
  ]));
  const writes = [];
  return {
    values,
    writes,
    getItem(key) { return values.has(key) ? values.get(key) : null; },
    setItem(key, value) { writes.push(key); values.set(key, String(value)); }
  };
}

test('tracker-catalogus dekt alle 31 routes met unieke, stabiele les-ID’s', () => {
  const moduleIds = Array.from({length: 31}, (_, index) => `M${String(index + 1).padStart(2, '0')}`);
  assert.deepEqual(Object.keys(tracker.MODULE_CATALOG).sort(), moduleIds.sort());
  const lessonIds = new Set();
  const routes = new Set();
  for (const moduleId of moduleIds) {
    const catalog = tracker.getModuleCatalog(moduleId);
    assert.ok(catalog, `${moduleId} heeft een tracker-catalogus`);
    assert.ok(catalog.route.endsWith('.html'), `${moduleId} heeft een route`);
    assert.ok(catalog.lessons.length > 0, `${moduleId} heeft minimaal één lesonderdeel`);
    assert.equal(routes.has(catalog.route), false, `${catalog.route} is één-op-één gekoppeld`);
    routes.add(catalog.route);
    for (const lesson of catalog.lessons) {
      assert.match(lesson.id, new RegExp(`^${moduleId.toLowerCase()}-`));
      assert.ok(lesson.title.trim(), `${moduleId} · ${lesson.id} heeft een titel`);
      assert.equal(lessonIds.has(lesson.id), false, `${lesson.id} is uniek`);
      lessonIds.add(lesson.id);
    }
  }
  assert.equal(routes.size, 31);
});

test('bezoeken en zelfevaluaties van alle modules schrijven alleen naar de nieuwe trackerkey', () => {
  const legacy = {
    'tsm-symbolen-progress-v1': JSON.stringify({0: true, 3: false}),
    'tsm-m16-progress-comprehensive-v4': JSON.stringify(Array(9).fill(false)),
    'tsm-m27-lra-tra-v1': JSON.stringify({analyses: [{id: 'bestaande-analyse', title: 'Bewaard'}]}),
    'tsm-module-assignments-v1': JSON.stringify({M26: {done: [true, false], notes: ['bewaard']}}),
    'tsm-elektrisch-dossier-progress-v1': JSON.stringify({revision: 'bestaande-revisie', chapterSteps: {'0': [true, false, true]}}),
    'tsm-voltlab-v2-modules': JSON.stringify({done: {M02: true}, modules: {M02: {notes: 'bewaard'}}})
  };
  const storage = makeStorage(legacy);
  const before = new Map(Object.entries(legacy));
  for (let index = 1; index <= 31; index += 1) {
    const moduleId = `M${String(index).padStart(2, '0')}`;
    const firstLesson = tracker.getModuleCatalog(moduleId).lessons[0];
    assert.equal(tracker.recordLessonVisit(moduleId, firstLesson.id, storage), true, `${moduleId} registreert een bezoek`);
    assert.equal(tracker.setSelfEvaluation(moduleId, firstLesson.id, 'practice', storage), true, `${moduleId} kan optioneel zelfevalueren`);
    assert.equal(tracker.getSelfEvaluation(moduleId, firstLesson.id, storage), 'practice');
  }
  assert.equal(tracker.getOverview(storage).visitedLessonCount, 31);
  assert.equal(tracker.getOverview(storage).reviewItems.length, 31);
  assert.equal(tracker.getOverview(storage).lastPosition.moduleId, 'M31');
  for (const [key, value] of before) assert.equal(storage.values.get(key), value, `${key} blijft byte voor byte gelijk`);
  assert.ok(storage.writes.length > 0);
  assert.ok(storage.writes.every(key => key === tracker.STORAGE_KEY), 'geen voortgangs- of opdrachtkey wordt gewijzigd');
});

test('alle modulepagina’s laden de catalogus; afwijkende pagina’s gebruiken de gedeelde adapter', () => {
  for (const [moduleId, definition] of Object.entries(tracker.MODULE_CATALOG)) {
    const html = fs.readFileSync(path.join(root, definition.route), 'utf8');
    assert.match(html, /learning-tracker\.js\?v=learning-tracker-20261211-v5/, `${moduleId} laadt de huidige catalogus`);
    if (moduleId === 'M01' || moduleId === 'M16') {
      assert.doesNotMatch(html, /learning-module-adapter\.js/);
      continue;
    }
    const trackerIndex = html.indexOf('learning-tracker.js');
    const adapterIndex = html.indexOf('learning-module-adapter.js');
    assert.ok(adapterIndex > trackerIndex, `${moduleId}: tracker vóór de gedeelde lesadapter`);
    assert.match(html, /learning-module-adapter-20261211-v5/);
  }
});

test('gedeelde adapter behoudt eigen navigatie voor M23 en M27 en enkelvoudige appmodules M25/M30', () => {
  const adapter = fs.readFileSync(path.join(root, 'learning-module-adapter.js'), 'utf8');
  assert.match(adapter, /moduleId === 'M23'/);
  assert.match(adapter, /\.step-button\[data-step/);
  assert.match(adapter, /#tab-safety/);
  assert.match(adapter, /moduleId === 'M27'/);
  assert.match(adapter, /nav\.side-tools button\[data-command/);
  assert.match(adapter, /moduleId === 'M25' \|\| moduleId === 'M30'/);
  assert.match(adapter, /recordLessonVisit\(moduleId, lesson\.id\)/);
  assert.match(adapter, /setSelfEvaluation\(moduleId, lesson\.id, value\)/);
  assert.match(adapter, /tsm-task-view/);
});
