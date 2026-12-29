'use strict';

const assert = require('node:assert/strict');
const test = require('node:test');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const tracker = require('../learning-tracker.js');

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

function getM16LessonId(index) {
  return tracker.getModuleCatalog('M16').lessons[index].id;
}

function makeElement() {
  const listeners = {};
  const attributes = {};
  const classes = new Set();
  return {
    innerHTML: '', textContent: '', value: '', disabled: false, checked: false,
    style: {}, dataset: {}, listeners, attributes,
    classList: {
      add(name) { classes.add(name); },
      remove(name) { classes.delete(name); },
      toggle(name, force) {
        if (force === undefined) force = !classes.has(name);
        if (force) classes.add(name); else classes.delete(name);
        return force;
      },
      contains(name) { return classes.has(name); }
    },
    addEventListener(type, callback) {
      (listeners[type] ||= []).push(callback);
    },
    setAttribute(name, value) { attributes[name] = String(value); },
    getAttribute(name) { return attributes[name] ?? null; },
    querySelectorAll() { return []; },
    querySelector() { return null; },
    scrollIntoView() {},
    focus() {},
    close() {},
    showModal() { this.open = true; }
  };
}

function bootM16(storage, search = '') {
  const elements = new Map();
  const ids = ['#lessonNav', '#lessonContent', '#sideCount', '#sideBar', '#rightCount', '#rightBar', '#prev', '#next', '#sidebar', '#menuBtn'];
  ids.forEach(id => elements.set(id, makeElement()));
  const lessonContent = elements.get('#lessonContent');
  let completeButton = null;
  let contentHtml = '';
  Object.defineProperty(lessonContent, 'innerHTML', {
    get() { return contentHtml; },
    set(value) {
      contentHtml = String(value);
      completeButton = contentHtml.includes('data-complete') ? makeElement() : null;
    }
  });
  lessonContent.querySelectorAll = selector => {
    if (selector === '.ms-quick-check') return [];
    if (selector === '[data-self-evaluation]') {
      return [...contentHtml.matchAll(/data-self-evaluation="([^"]+)"/g)].map(match => {
        const element = makeElement();
        element.dataset.selfEvaluation = match[1];
        return element;
      });
    }
    return [];
  };
  lessonContent.querySelector = selector => {
    if (selector === '[data-self-evaluation-status]' && contentHtml.includes('data-self-evaluation-status')) {
      return lessonContent.evaluationStatus ||= makeElement();
    }
    return null;
  };
  const document = {
    title: '',
    documentElement: makeElement(),
    querySelector(selector) {
      if (selector === '[data-complete]') return completeButton;
      return elements.get(selector) || null;
    },
    addEventListener() {},
    removeEventListener() {}
  };
  const window = {
    TSMLearningTracker: tracker,
    location: {href: 'motorschakelingen.html' + search, search},
    matchMedia() { return {matches: true}; },
    scrollTo() {},
    addEventListener() {},
    setInterval() { return 1; },
    clearInterval() {},
    setTimeout() { return 1; },
    clearTimeout() {}
  };
  const context = {
    window, document, localStorage: storage, URLSearchParams,
    requestAnimationFrame(callback) { callback(); },
    setTimeout, clearTimeout, console, alert() {}
  };
  vm.runInNewContext(
    fs.readFileSync(path.join(__dirname, '..', 'motorschakelingen.js'), 'utf8'),
    context,
    {filename: 'motorschakelingen.js'}
  );
  return {
    elements,
    window,
    document,
    clickLesson(index) {
      const button = {dataset: {i: String(index)}};
      for (const callback of elements.get('#lessonNav').listeners.click || []) {
        callback({target: {closest(selector) { return selector === 'button[data-i]' ? button : null; }}});
      }
    },
    clickEvaluation(value) {
      const button = {dataset: {selfEvaluation: value}};
      for (const callback of lessonContent.listeners.click || []) {
        callback({target: {closest(selector) { return selector === '[data-self-evaluation]' ? button : null; }}});
      }
    },
    clickComplete() {
      assert.ok(completeButton, 'de bestaande afrondingsknop hoort op elk M16-onderdeel te staan');
      for (const callback of completeButton.listeners.click || []) callback();
    }
  };
}

test('nieuwe leerling: eerste M16-onderdeel wordt automatisch bezocht, zonder afronding te verzinnen', () => {
  const storage = makeStorage();
  const before = [...storage.values.entries()];
  const page = bootM16(storage);
  const overview = tracker.getOverview(storage);
  const firstId = getM16LessonId(0);

  assert.match(page.elements.get('#lessonNav').innerHTML, /data-i="0" class="active"/);
  assert.match(page.elements.get('#lessonContent').innerHTML, /Hoe goed begrijp je dit onderdeel\?/);
  assert.match(page.elements.get('#lessonContent').innerHTML, /niet verplicht/i);
  assert.equal(overview.visitedLessonCount, 1);
  assert.equal(overview.lastPosition.moduleId, 'M16');
  assert.equal(overview.lastPosition.lessonId, firstId);
  assert.equal(overview.lastPosition.lessonTitle, 'Start & veiligheid');
  const tracked = JSON.parse(storage.values.get(tracker.STORAGE_KEY));
  assert.ok(tracked.modules.M16.openedAt > 0, 'het modulebezoek krijgt een eigen tijdstempel');
  assert.deepEqual(tracked.modules.M16.visitedLessonIds, [firstId]);
  assert.match(page.elements.get('#lessonNav').innerHTML, /aria-label="Start &amp; veiligheid · Bezocht"/);
  const navTitles = [...page.elements.get('#lessonNav').innerHTML.matchAll(/<span class="nav-number">[^<]*<\/span><span>(.*?)<\/span>/g)]
    .map(([, title]) => title.replace(/&amp;/g, '&'));
  assert.deepEqual(navTitles, tracker.getModuleCatalog('M16').lessons.map(lesson => lesson.title),
    'de stabiele-ID-catalogus volgt exact de bestaande M16-navigatievolgorde');
  assert.equal(storage.values.has('tsm-m16-progress-comprehensive-v4'), false,
    'bezoeken maken geen bestaand afrondingsrecord aan');
  assert.equal(storage.values.has(tracker.STORAGE_KEY), true, 'alleen de nieuwe trackerstructuur wordt aangemaakt');
  assert.deepEqual(before, [], 'een lege browser start zonder oude voortgangssleutels');
});

test('meerdere lesbezoeken blijven uniek en hervatten na verversen op het vijfde onderdeel', () => {
  const storage = makeStorage();
  const firstVisit = bootM16(storage);
  firstVisit.clickLesson(4);
  const chapterFiveId = getM16LessonId(4);
  let overview = tracker.getOverview(storage);
  assert.equal(overview.visitedLessonCount, 2);
  assert.equal(overview.lastPosition.lessonId, chapterFiveId);

  const refreshed = bootM16(storage);
  overview = tracker.getOverview(storage);
  assert.match(refreshed.elements.get('#lessonNav').innerHTML, /data-i="4" class="active"/);
  assert.match(refreshed.elements.get('#lessonContent').innerHTML, /DRAAIRICHTING OMKEREN/i);
  assert.equal(overview.visitedLessonCount, 2, 'het hervatten telt het reeds bezochte onderdeel niet dubbel');
  assert.equal(overview.lastPosition.lessonId, chapterFiveId);
});

test('een ongeldige of verouderde hoofdstuk-ID start veilig opnieuw bij het eerste onderdeel', () => {
  const firstId = getM16LessonId(0);
  const stale = JSON.stringify({
    schemaVersion: 1,
    lastPosition: {moduleId: 'M16', lessonId: 'm16-deleted-chapter', visitedAt: 1},
    modules: {M16: {
      lastVisitedLessonId: 'm16-deleted-chapter',
      lastPosition: {moduleId: 'M16', lessonId: 'm16-deleted-chapter', visitedAt: 1},
      visitedLessonIds: ['m16-deleted-chapter'],
      selfEvaluations: {'m16-deleted-chapter': {value: 'help'}}
    }}
  });
  const storage = makeStorage({[tracker.STORAGE_KEY]: stale});
  assert.equal(tracker.getModuleLastPosition('M16', storage), null);
  assert.equal(tracker.getOverview(storage).lastPosition, null);

  const page = bootM16(storage);
  assert.match(page.elements.get('#lessonNav').innerHTML, /data-i="0" class="active"/);
  assert.equal(tracker.getModuleLastPosition('M16', storage).lessonId, firstId);
  assert.equal(tracker.getOverview(storage).visitedLessonCount, 1, 'verwijderde IDs tellen niet als actuele lesbezoeken');
  assert.deepEqual(tracker.getOverview(storage).reviewItems, [], 'een zelfevaluatie voor een verwijderd hoofdstuk wordt niet getoond');
});

test('zelfevaluatie is aanpasbaar, los van afronding en verschijnt in de herhaallijst', () => {
  const storage = makeStorage({'tsm-m16-progress-comprehensive-v4': Array(9).fill(false)});
  const page = bootM16(storage);
  const firstId = getM16LessonId(0);
  const existingProgress = storage.values.get('tsm-m16-progress-comprehensive-v4');
  page.clickEvaluation('help');
  assert.equal(tracker.getSelfEvaluation('M16', firstId, storage), 'help');
  assert.equal(tracker.getOverview(storage).reviewItems.length, 1);
  assert.equal(tracker.getOverview(storage).reviewItems[0].evaluation, 'help');
  assert.equal(storage.values.get('tsm-m16-progress-comprehensive-v4'), existingProgress,
    'zelfevaluatie verandert het bestaande afrondingsrecord niet');

  const refreshed = bootM16(storage);
  assert.match(refreshed.elements.get('#lessonContent').innerHTML, /data-self-evaluation="help" aria-pressed="true"/);
  refreshed.clickEvaluation('understood');
  assert.equal(tracker.getSelfEvaluation('M16', firstId, storage), 'understood');
  assert.equal(tracker.getOverview(storage).reviewItems.length, 0,
    'een groene inschatting haalt het onderdeel uit de herhaallijst');
  refreshed.clickEvaluation('practice');
  assert.equal(tracker.getOverview(storage).reviewItems.length, 1,
    'de leerling kan de inschatting later opnieuw aanpassen');
});

test('bestaande afrondingsvinkjes en opdrachtgegevens blijven behouden bij automatische registratie', () => {
  const progressKey = 'tsm-m16-progress-comprehensive-v4';
  const assignmentKey = 'tsm-module-assignments-v1';
  const initialProgress = JSON.stringify([false, true, false, false, false, false, false, false, false]);
  const assignmentRaw = JSON.stringify({M16: {revision: 'm16-motorplaat-klemmen-foutzoeken-v2', done: [true, false, true], notes: ['bewaren']}});
  const storage = makeStorage({
    [progressKey]: initialProgress,
    [assignmentKey]: assignmentRaw
  });
  const page = bootM16(storage);
  assert.equal(storage.values.get(progressKey), initialProgress, 'alleen bezoeken schrijven niet naar de handmatige vinkjes');
  assert.equal(storage.values.get(assignmentKey), assignmentRaw);

  page.clickComplete();
  assert.match(page.elements.get('#lessonNav').innerHTML, /aria-label="Start &amp; veiligheid · Afgerond"/);
  assert.match(page.elements.get('#lessonNav').innerHTML, /nav-check--done/);
  const updated = JSON.parse(storage.values.get(progressKey));
  assert.equal(updated[0], true, 'de bestaande handmatige afrondingsknop blijft werken');
  assert.equal(updated[1], true, 'eerder afgeronde onderdelen blijven behouden');
  assert.equal(storage.values.get(assignmentKey), assignmentRaw, 'opdrachtdata en notities blijven ongewijzigd');
  assert.equal(tracker.getOverview(storage).visitedLessonCount, 1,
    'afronden voegt geen andere lesbezoeken of beheersingsstatus toe');
  assert.ok(storage.operations.every(([operation]) => operation !== 'removeItem'));
});

test('start=begin negeert een opgeslagen hervatpositie en opent de eerste les veilig', () => {
  const storage = makeStorage();
  tracker.recordLessonVisit('M16', getM16LessonId(4), storage);
  const page = bootM16(storage, '?start=begin');
  assert.match(page.elements.get('#lessonNav').innerHTML, /data-i="0" class="active"/);
  assert.equal(tracker.getModuleLastPosition('M16', storage).lessonId, getM16LessonId(0));
});


test('M16-zelfevaluatie schaalt naar een leesbare mobiele eenkolomsweergave', () => {
  const css = fs.readFileSync(path.join(__dirname, '..', 'motorschakelingen.css'), 'utf8');
  assert.match(css, /@media\(max-width:700px\)\{\.m16-self-evaluation\{padding:15px\}\.m16-self-evaluation-options\{grid-template-columns:1fr\}/);
});

test('GitHub Pages-pagina’s laden de gedeelde tracker vóór het dashboard en M16', () => {
  const root = path.join(__dirname, '..');
  const dashboardHtml = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const m16Html = fs.readFileSync(path.join(root, 'motorschakelingen.html'), 'utf8');
  assert.ok(dashboardHtml.indexOf('learning-tracker.js') < dashboardHtml.indexOf('app.js'));
  assert.ok(m16Html.indexOf('learning-tracker.js') < m16Html.indexOf('motorschakelingen.js'));
  assert.match(dashboardHtml, /learning-tracker-20261211-v5/);
  assert.match(m16Html, /learning-tracker-20261211-v5/);
});

test('een geldige start-ID wint van de opgeslagen positie; een verouderde URL-ID valt terug op les één', () => {
  const storage = makeStorage();
  tracker.recordLessonVisit('M16', getM16LessonId(4), storage);

  const direct = bootM16(storage, `?start=${getM16LessonId(2)}`);
  assert.match(direct.elements.get('#lessonNav').innerHTML, /data-i="2" class="active"/);
  assert.equal(tracker.getModuleLastPosition('M16', storage).lessonId, getM16LessonId(2));

  const invalid = bootM16(storage, '?start=m16-removed-chapter');
  assert.match(invalid.elements.get('#lessonNav').innerHTML, /data-i="0" class="active"/);
  assert.equal(tracker.getModuleLastPosition('M16', storage).lessonId, getM16LessonId(0));
});

test('M01-pilot gebruikt acht stabiele IDs die exact de bestaande lesnavigatie volgen', () => {
  const root = path.join(__dirname, '..');
  const catalog = tracker.getModuleCatalog('M01');
  const source = fs.readFileSync(path.join(root, 'symbolen.js'), 'utf8');
  const html = fs.readFileSync(path.join(root, 'symbolen.html'), 'utf8');
  const chapterList = source.match(/const chapters=\[([^\]]+)\];/);
  assert.ok(chapterList, 'bestaande M01-hoofdstukken zijn vindbaar');
  const titles = [...chapterList[1].matchAll(/'([^']+)'/g)].map(([, title]) => title);
  assert.equal(catalog.lessons.length, 8);
  assert.deepEqual(catalog.lessons.map(lesson => lesson.title), titles);
  assert.ok(html.indexOf('learning-tracker.js') < html.indexOf('symbolen.js'));
  assert.match(html, /learning-tracker-20261211-v5/);
});

test('M01-bezoeken en zelfevaluatie blijven apart van bestaande vinkjes en dashboarddata', () => {
  const progressKey = 'tsm-symbolen-progress-v1';
  const dashboardKey = 'tsm-voltlab-v2-modules';
  const progressRaw = JSON.stringify({0: true, 3: false});
  const dashboardRaw = JSON.stringify({done: {M01: false}, modules: {M01: {title: 'bewaard'}}});
  const storage = makeStorage({[progressKey]: progressRaw, [dashboardKey]: dashboardRaw});
  const catalog = tracker.getModuleCatalog('M01');
  const firstId = catalog.lessons[0].id;
  const fifthId = catalog.lessons[4].id;

  tracker.recordLessonVisit('M01', firstId, storage);
  tracker.recordLessonVisit('M01', fifthId, storage);
  tracker.recordLessonVisit('M01', fifthId, storage);
  assert.equal(tracker.getOverview(storage).visitedLessonCount, 2);
  assert.equal(tracker.getOverview(storage).lastPosition.moduleId, 'M01');
  assert.equal(tracker.getOverview(storage).lastPosition.lessonId, fifthId);
  assert.equal(tracker.setSelfEvaluation('M01', fifthId, 'help', storage), true);
  assert.equal(tracker.getOverview(storage).reviewItems[0].lessonId, fifthId);
  assert.equal(tracker.setSelfEvaluation('M01', fifthId, 'understood', storage), true);
  assert.equal(tracker.getOverview(storage).reviewItems.length, 0);
  assert.equal(storage.values.get(progressKey), progressRaw);
  assert.equal(storage.values.get(dashboardKey), dashboardRaw);
});

test('M01-zelfevaluatie schaalt ook op smalle schermen naar één kolom', () => {
  const css = fs.readFileSync(path.join(__dirname, '..', 'symbolen.css'), 'utf8');
  assert.match(css, /@media\(max-width:700px\)\{\.m01-self-evaluation\{padding:15px\}\.m01-self-evaluation-options\{grid-template-columns:1fr\}/);
});

test('laatst bezochte positie is gedeeld, maar hervatposities blijven per pilotmodule gescheiden', () => {
  const storage = makeStorage();
  const m01First = tracker.getModuleCatalog('M01').lessons[0].id;
  const m16Fifth = getM16LessonId(4);
  tracker.recordLessonVisit('M01', m01First, storage);
  tracker.recordLessonVisit('M16', m16Fifth, storage);

  assert.equal(tracker.getOverview(storage).visitedLessonCount, 2);
  assert.equal(tracker.getOverview(storage).lastPosition.moduleId, 'M16');
  assert.equal(tracker.getOverview(storage).lastPosition.lessonId, m16Fifth);
  assert.equal(tracker.getModuleLastPosition('M01', storage).lessonId, m01First);
  assert.equal(tracker.getModuleLastPosition('M16', storage).lessonId, m16Fifth);
});
