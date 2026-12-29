'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const test = require('node:test');

const root = path.join(__dirname, '..');
const indexHtml = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const appJs = fs.readFileSync(path.join(root, 'app.js'), 'utf8');
const practiceDataJs = fs.readFileSync(path.join(root, 'practice-data.js'), 'utf8');
const practiceJs = fs.readFileSync(path.join(root, 'practice.js'), 'utf8');

function loadPractice(withContainer = false, random = Math.random) {
  const container = {
    innerHTML: '',
    listeners: {},
    addEventListener(type, callback) { this.listeners[type] = callback; },
    querySelector() { return null; },
    querySelectorAll() { return []; }
  };
  const math = Object.create(Math);
  math.random = random;
  const context = {console, Math: math};
  context.window = context;
  context.document = {querySelector(selector) {
    return withContainer && selector === '#practiceRoot' ? container : null;
  }};
  vm.runInNewContext(practiceDataJs, context, {filename: 'practice-data.js'});
  vm.runInNewContext(practiceJs, context, {filename: 'practice.js'});
  return {context, container, bank: context.TSM_PRACTICE_BANK, engine: context.TSMPracticeEngine};
}

function click(container, selector, dataset) {
  const target = {
    closest(wanted) {
      return wanted === selector ? {dataset} : null;
    }
  };
  container.listeners.click({target});
}

test('Oefeningen is een zelfstandige dashboardweergave, los van inlever- en opdrachtvoortgang', () => {
  assert.match(indexHtml, /id="practicePage"[^>]*hidden/);
  assert.match(indexHtml, /id="practiceRoot"/);
  assert.match(indexHtml, /practice-data\.js\?v=practice-13q-all-modules-20261211-v1/);
  assert.match(indexHtml, /practice\.js\?v=practice-13q-all-modules-20261211-v2/);
  assert.match(appJs, /window\.TSMPracticeView\.open\(\)/);
  assert.doesNotMatch(appJs, /info\('Taken & opdrachten'/);
  assert.doesNotMatch(practiceJs, /module-assignments\.js|tsm-module-assignments-v1|data-assignment/);
  assert.doesNotMatch(practiceJs, /localStorage|sessionStorage/);
});

test('De vraagbank dekt M01–M31 met eigen, controleerbare vragen en feedback', () => {
  const {bank, engine} = loadPractice();
  const moduleIds = Object.keys(bank);
  assert.equal(moduleIds.length, 31);
  assert.deepEqual(moduleIds, Array.from({length: 31}, (_, index) => `M${String(index + 1).padStart(2, '0')}`));
  assert.equal(Object.values(bank).reduce((sum, module) => sum + module.questions.length, 0), 403);
  assert.equal(bank.M02.questions.length, 13, 'de goedgekeurde M02-pilot blijft behouden');

  const globalQuestionIds = [];
  for (const id of moduleIds) {
    const module = bank[id];
    assert.equal(module.id, id);
    assert.ok(module.title && module.description, `${id} heeft een titel en beschrijving`);
    assert.equal(module.questions.length, 13, `${id} heeft exact dertien vragen`);
    for (const question of module.questions) {
      globalQuestionIds.push(question.id);
      assert.ok(question.topic && question.prompt && question.hint && question.explanation, question.id);
      const rawCorrect = question.kind === 'choice' ? question.answer : String(question.answer);
      assert.equal(engine.evaluateAnswer(question, rawCorrect).correct, true, `${question.id} aanvaardt het correcte antwoord`);
      if (question.kind === 'choice') {
        assert.ok(question.options.some(option => option.id === question.answer), `${question.id} heeft een bestaande juiste optie`);
        const wrongOption = question.options.find(option => option.id !== question.answer);
        assert.equal(engine.evaluateAnswer(question, wrongOption.id).correct, false, `${question.id} wijst een fout antwoord af`);
      } else {
        assert.equal(question.kind, 'number');
        assert.ok(Number.isFinite(question.answer), `${question.id} heeft een numeriek antwoord`);
        assert.equal(engine.evaluateAnswer(question, String(question.answer + 1)).correct, false, `${question.id} wijst een fout getal af`);
      }
    }
  }
  assert.equal(new Set(globalQuestionIds).size, globalQuestionIds.length, 'vraag-ID’s zijn uniek over alle modules');
  assert.equal(engine.parseNumericAnswer('1,5 A'), 1.5);
  assert.equal(engine.parseNumericAnswer('48 Ω'), 48);
  assert.equal(engine.parseNumericAnswer('0,8 N'), 0.8);
  assert.equal(engine.parseNumericAnswer('0,2 T'), 0.2);
  assert.equal(engine.parseNumericAnswer('20 ms'), 20);
  assert.equal(engine.parseNumericAnswer('1500 omw/min'), 1500);
  assert.equal(engine.parseNumericAnswer('4%'), 4);
  assert.ok(Number.isNaN(engine.parseNumericAnswer('geen getal')));
});

test('De modulecatalogus toont alle modules en laat iedere reeks afzonderlijk openen', () => {
  const {context, container} = loadPractice(true);
  context.TSMPracticeView.open();
  assert.match(container.innerHTML, /31 modules · 403 vragen/);
  assert.match(container.innerHTML, /M01/);
  assert.match(container.innerHTML, /M31/);
  assert.equal((container.innerHTML.match(/data-practice-module=/g) || []).length, 31);

  click(container, '[data-practice-module]', {practiceModule: 'M31'});
  assert.match(container.innerHTML, /Elektromotoren: opbouw, soorten en werking/);
  assert.match(container.innerHTML, /Oefenen/);
  assert.match(container.innerHTML, /Kennistest/);
});

test('Meerkeuzeopties worden per sessie geschud en het juiste antwoord blijft correct', () => {
  const {context, container} = loadPractice(true, () => 0);
  context.TSMPracticeView.open();
  click(container, '[data-practice-module]', {practiceModule: 'M01'});
  click(container, '[data-practice-start]', {practiceStart: 'practice'});

  const question = context.TSM_PRACTICE_BANK.M01.questions[0];
  const displayedOrder = () => [...container.innerHTML.matchAll(/<input type="radio" name="practiceAnswer" value="([^"]+)"/g)].map(match => match[1]);
  const firstOrder = displayedOrder();
  assert.deepEqual(firstOrder, ['option-2', 'option-3', 'option-1']);
  assert.notEqual(firstOrder[0], question.answer, 'het juiste antwoord staat niet vast op de eerste plaats');

  container.listeners.change({target: {type: 'radio', name: 'practiceAnswer', value: question.answer}});
  click(container, '[data-practice-action]', {practiceAction: 'check'});
  assert.match(container.innerHTML, /Juist!/);
  assert.deepEqual(displayedOrder(), firstOrder, 'de volgorde blijft binnen dezelfde sessie stabiel');
});

test('Oefenmodus geeft onmiddellijke feedback en laat de M02-reeks vraag voor vraag doorlopen', () => {
  const {context, container} = loadPractice(true);
  context.TSMPracticeView.open();
  click(container, '[data-practice-module]', {practiceModule: 'M02'});
  click(container, '[data-practice-start]', {practiceStart: 'practice'});
  assert.match(container.innerHTML, /Welke grootheid is in een serieschakeling overal gelijk/);
  const firstQuestion = context.TSM_PRACTICE_BANK.M02.questions[0];
  container.listeners.change({target: {type: 'radio', name: 'practiceAnswer', value: firstQuestion.answer}});
  click(container, '[data-practice-action]', {practiceAction: 'check'});
  assert.match(container.innerHTML, /Juist!/);
  assert.match(container.innerHTML, /één stroompad/i);
  click(container, '[data-practice-action]', {practiceAction: 'next'});
  assert.match(container.innerHTML, /R₁ = 5 Ω en R₂ = 7 Ω/);
  container.listeners.input({target: {id: 'practiceAnswer', value: '12'}});
  click(container, '[data-practice-action]', {practiceAction: 'check'});
  assert.match(container.innerHTML, /Juist!/);
});

test('Kennistestresultaten worden ter plekke berekend en kunnen niet naar opdrachtvoortgang schrijven', () => {
  const {bank, engine} = loadPractice();
  const questions = bank.M02.questions;
  const answers = Object.create(null);
  answers[questions[0].id] = questions[0].answer;
  answers[questions[1].id] = '12';
  answers[questions[2].id] = 'wrong';
  const result = engine.score(questions.slice(0, 3), answers);
  assert.equal(result.answered, 3);
  assert.equal(result.correct, 2);
  assert.equal(result.total, 3);
});
