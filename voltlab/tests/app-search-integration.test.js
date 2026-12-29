'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const TSMModuleSearch = require('../module-search.js');
const TSMLearningTracker = require('../learning-tracker.js');

const elements = new Map();
function getElement(selector) {
  if (!elements.has(selector)) {
    elements.set(selector, {
      innerHTML: '', textContent: '', hidden: false, value: '', checked: false,
      open: false, scrollTop: 0, dataset: {}, listeners: {}, classList: {
        add() {}, remove() {}, toggle() {}
      },
      addEventListener(type, callback) { this.listeners[type] = callback; },
      showModal() { this.open = true; }, close() { this.open = false; },
      scrollIntoView() { this.wasScrolledIntoView = true; },
      focus() { this.wasFocused = true; }, select() {}, blur() { this.wasBlurred = true; }
    });
  }
  return elements.get(selector);
}

const storage = new Map();
const localStorage = {
  getItem(key) { return storage.has(key) ? storage.get(key) : null; },
  setItem(key, value) { storage.set(key, String(value)); },
  removeItem(key) { storage.delete(key); }
};
const document = {
  querySelector: getElement,
  querySelectorAll: () => [],
  addEventListener() {}
};
const window = {
  TSMModuleSearch,
  TSMLearningTracker,
  TSM_LPD_REFERENCE_DATA: { modules: {} },
  location: { href: '' },
  scrollTo() {}
};
const context = { window, document, localStorage, console, alert() {} };
vm.runInNewContext(fs.readFileSync(new URL('../app.js', `file://${__filename}`), 'utf8'), context, { filename: 'app.js' });

const search = getElement('#search');
const cards = getElement('#cards');
const cardIds = () => [...cards.innerHTML.matchAll(/data-module="(M\d+)"/g)].map(match => match[1]);

search.value = 'PV';
search.listeners.input();
assert.equal(cardIds()[0], 'M19', 'PV should rank the renewable-energy module first');
assert.match(getElement('#searchStatus').textContent, /gevonden voor “PV”/);
assert.match(cards.innerHTML, /Beste match/);

for (const [term, expectedId] of [
  ['multimeter', 'M15'], ['meterkast', 'M18'], ['VCA', 'M22'], ['sleuf', 'M23'],
  ['PLC', 'M24'], ['Simurelay', 'M25'], ['LMRA', 'M27'], ['oscilloscoop', 'M28'],
  ['transformator', 'M29'], ['elektromotoren', 'M31'], ['domotica', 'M04']
]) {
  search.value = term;
  search.listeners.input();
  assert.equal(cardIds()[0], expectedId, `${term} should rank ${expectedId} first`);
}

search.value = 'aardlek';
search.listeners.input();
assert.equal(cardIds()[0], 'M11', 'aardlek should rank the safe-home-installation module first');
assert.ok(cardIds().includes('M21'), 'related distribution-board results should remain available');

const firstResult = cardIds()[0];
cards.listeners.click({ target: { closest: () => ({ dataset: { module: firstResult } }) } });
assert.equal(window.location.href, 'veilige-huisinstallatie.html', 'result card should keep the existing openModule route');

search.value = 'nietsbestaat';
search.listeners.input();
assert.deepEqual(cardIds(), []);
assert.equal(getElement('#empty').hidden, false);
assert.match(getElement('#empty').textContent, /Probeer een korter woord/);

console.log('Dashboard search integration: alle tests geslaagd.');
