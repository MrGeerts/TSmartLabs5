'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const test = require('node:test');

const root = path.join(__dirname, '..');
const version = 'lpdref-20261211-v16';
const browserContext = {window: {}};
vm.runInNewContext(fs.readFileSync(path.join(root, 'lpd-reference-data.js'), 'utf8'), browserContext);
const dataset = browserContext.window.TSM_LPD_REFERENCE_DATA;

test('LPD-dataset bevat geen algemene bronnotitie meer die onder de doelen verschijnt', () => {
  assert.ok(dataset && dataset.objectives, 'de LPD-data blijft beschikbaar');
  assert.equal(Object.hasOwn(dataset, 'sourceNotes'), false);
});

test('alle pagina’s met de LPD-widget laden de vernieuwde dataset zonder oude cacheversie', () => {
  let references = 0;
  for (const entry of fs.readdirSync(root, {withFileTypes: true})) {
    if (!entry.isFile() || !entry.name.endsWith('.html')) continue;
    const html = fs.readFileSync(path.join(root, entry.name), 'utf8');
    if (!html.includes('lpd-reference-data.js')) continue;
    references += 1;
    assert.match(html, new RegExp(`lpd-reference-data\\.js\\?v=${version}`),
      `${entry.name} laadt de bijgewerkte LPD-data`);
  }
  assert.ok(references > 0, 'minstens één pagina gebruikt de LPD-widget');
});
