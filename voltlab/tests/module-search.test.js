'use strict';
const assert = require('node:assert/strict');
const { normalizeSearchText, meaningfulTerms, hasSearchTerms, searchModules } = require('../module-search.js');

const modules = [
  {
    id: 'M11', title: 'Een veilige elektrische huisinstallatie', tag: 'VEILIG WONEN',
    desc: 'Onderzoek hoe aarding, differentieel en automaten samen beschermen.',
    list: ['Overstroom, lekstroom en aanraakgevaar onderscheiden'],
    content: 'Volg de beschermingsweg via aarding en aardlekschakelaar.'
  },
  {
    id: 'M19', title: 'Hernieuwbare energie', tag: 'ENERGIETECHNIEK',
    desc: 'Volg energiestromen van zon en wind via omvorming en opslag.',
    list: ['Beschrijf de rol van zonnepanelen, thuisbatterij, laadpaal en elektrische wagen'],
    content: 'PV-panelen zetten zonne-energie om.'
  },
  {
    id: 'M21', title: 'Kastgenerator: de verdeelkast', tag: 'KASTENBOUW',
    desc: 'Kies een verdeelkast en vul ze met differentiëlen en automaten.',
    list: ['De modulaire beveiliging in een kast herkennen'],
    content: 'Differentieelschakelaars en kamgeleiders.'
  },
  {
    id: 'M24', title: 'PLC · Siemens LOGO!', tag: 'INDUSTRIËLE AUTOMATISERING',
    desc: 'Oefen met besturing, bloklogica en timers.',
    list: ['EN, OF, TON en TOF toepassen'],
    content: 'Een programmeerbare besturing.'
  },
  {
    id: 'M29', title: 'De ideale transformator', tag: 'WISSELSTROOM & INDUCTIE',
    desc: 'Ontdek hoe windingen de spanning en stroom veranderen.',
    list: ['De primaire en secundaire winding herkennen'],
    content: 'Een transformator met magnetische kern.'
  },
  {
    id: 'M02', title: 'Leerlingnotities', tag: 'OEFENEN', desc: 'Zoek in deze aangepaste inhoud.',
    list: [], content: 'uniekvoorbeeldwoord wordt hier uitgelegd'
  }
];

assert.equal(normalizeSearchText('Geïsoleerde wissel-stroom'), 'geisoleerde wissel stroom');
assert.deepEqual(meaningfulTerms('Waar vind ik de zonnepanelen?'), ['zonnepanelen']);
assert.equal(hasSearchTerms('de module over'), false);
assert.equal(hasSearchTerms('differentieel'), true);

const solar = searchModules(modules, 'Waar vind ik de zonnepanelen?');
assert.equal(solar[0].module.id, 'M19', 'Dutch natural-language filler should be ignored');
assert.ok(solar.every(result => result.module.id === 'M19'), 'the focused solar query should stay precise');
assert.equal(searchModules(modules, 'PV')[0].module.id, 'M19', 'PV acronym should find solar energy');
assert.equal(searchModules(modules, 'battery')[0].module.id, 'M19', 'English everyday synonym should find thuisbatterij');
assert.equal(searchModules(modules, 'EV')[0].module.id, 'M19', 'EV should find the electric-car energy lesson');

const earthLeak = searchModules(modules, 'aardlek');
assert.equal(earthLeak[0].module.id, 'M11', 'directly relevant earth-leak lesson should rank first');
assert.ok(earthLeak.some(result => result.module.id === 'M21'), 'related distribution-board lessons should also be findable');
assert.ok(searchModules(modules, 'differentieelschakelaar').length > 0, 'Belgian Dutch synonym should match');

assert.equal(searchModules(modules, 'Siemens LOGO PLC')[0].module.id, 'M24');
assert.equal(searchModules(modules, 'module 29')[0].module.id, 'M29', 'module numbers should be searchable');
assert.equal(searchModules(modules, 'transformatr')[0].module.id, 'M29', 'a one-character spelling error should still find the lesson');
assert.equal(searchModules(modules, 'uniekvoorbeeldwoord')[0].module.id, 'M02', 'custom lesson content should be indexed');
assert.equal(searchModules(modules, 'onbestaandonderwerp').length, 0, 'unrelated words should not return false matches');
assert.deepEqual(searchModules(modules, 'de').map(result => result.module.id), modules.map(module => module.id));

console.log('Module search: alle tests geslaagd.');
