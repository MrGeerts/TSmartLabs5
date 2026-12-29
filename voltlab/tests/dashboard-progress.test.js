'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const test = require('node:test');
const vm = require('node:vm');
const path = require('node:path');
const TSMModuleSearch = require('../module-search.js');
const TSMProgressStore = require('../progress-store.js');
const TSMLearningTracker = require('../learning-tracker.js');

function bootDashboard({moduleProgress, dashboardDone, dashboardModules = {}, extraStorage = {}}) {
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

  const values = new Map();
  const writes = [];
  const storage = {
    getItem(key) { return values.has(key) ? values.get(key) : null; },
    setItem(key, value) { writes.push(key); values.set(key, String(value)); },
    removeItem(key) { writes.push(key); values.delete(key); }
  };
  const mainKey = 'tsm-voltlab-v2-modules';
  values.set(mainKey, JSON.stringify({modules: dashboardModules, done: dashboardDone || {}}));
  for (const [key, value] of Object.entries(extraStorage)) {
    values.set(key, typeof value === 'string' ? value : JSON.stringify(value));
  }
  values.set('tsm-m16-progress-comprehensive-v4', JSON.stringify(moduleProgress));
  const originalM16 = values.get('tsm-m16-progress-comprehensive-v4');

  const viewButtons = ['dashboard', 'modules', 'practice', 'progress', 'help'].map(view => ({
    dataset: {view},
    classList: {add() {}, remove() {}, toggle() {}}
  }));
  const document = {
    querySelector: getElement,
    querySelectorAll: selector => selector === '[data-view]' ? viewButtons : [],
    addEventListener() {}
  };
  const window = {
    TSMModuleSearch,
    TSMProgressStore,
    TSMLearningTracker,
    location: {href: '', search: ''}, 
    scrollTo() {}
  };
  const context = {window, document, localStorage: storage, console, alert() {}};
  const appPath = path.join(__dirname, '..', 'app.js');
  vm.runInNewContext(fs.readFileSync(appPath, 'utf8'), context, {filename: 'app.js'});

  const search = getElement('#search');
  search.value = 'motorschakelingen';
  search.listeners.input();
  return {
    elements,
    values,
    writes,
    originalM16,
    mainKey,
    window,
    openProgress() { viewButtons.find(button => button.dataset.view === 'progress').onclick(); },
    clickView(view) { viewButtons.find(button => button.dataset.view === view).onclick(); },
    clickProgressModule(moduleId) {
      const button = {dataset: {progressOpen: moduleId}};
      getElement('#lessonText').listeners.click({
        target: {closest(selector) { return selector === '[data-progress-open]' ? button : null; }}
      });
    },
    clickProgressBeginning(moduleId) {
      const button = {dataset: {progressBegin: moduleId}};
      getElement('#lessonText').listeners.click({
        target: {closest(selector) { return selector === '[data-progress-begin]' ? button : null; }}
      });
    },
    clickLearningAction(action, moduleId = 'M16', lessonId = '') {
      const button = {dataset: {learningAction: action, moduleId, lessonId}};
      getElement('#lessonText').listeners.click({
        target: {closest(selector) { return selector === '[data-learning-action]' ? button : null; }}
      });
    },
    m16Html: getElement('#cards').innerHTML,
    progressCount: getElement('#progressCount').textContent
  };
}

test('Oefeningen opent een eigen scherm en Dashboard sluit dat scherm weer', () => {
  const dashboard = bootDashboard({moduleProgress: Array(9).fill(false)});
  dashboard.clickView('practice');
  assert.equal(dashboard.elements.get('#content').hidden, true);
  assert.equal(dashboard.elements.get('#practicePage').hidden, false);
  assert.equal(dashboard.elements.get('#breadcrumb').textContent, 'OEFENINGEN');

  dashboard.clickView('dashboard');
  assert.equal(dashboard.elements.get('#content').hidden, false);
  assert.equal(dashboard.elements.get('#practicePage').hidden, true);
  assert.equal(dashboard.elements.get('#breadcrumb').textContent, 'DASHBOARD');
});

test('dashboard geeft M16 weer volgens de actuele sleutel met negen onderdelen', () => {
  const incomplete = Array(9).fill(true);
  incomplete[8] = false;
  const dashboard = bootDashboard({
    moduleProgress: incomplete,
    dashboardDone: {M16: true}
  });

  assert.match(dashboard.m16Html, /data-module="M16"/);
  assert.doesNotMatch(dashboard.m16Html, /card-complete/);
  assert.match(dashboard.progressCount, /^0 van \d+ afgerond$/);
  assert.equal(dashboard.values.get(dashboard.mainKey)
    ? JSON.parse(dashboard.values.get(dashboard.mainKey)).done.M16
    : undefined, true, 'de adapter overschrijft de opgeslagen dashboardvlag niet');
  assert.equal(dashboard.values.get('tsm-m16-progress-comprehensive-v4'), dashboard.originalM16,
    'de bestaande M16-sleutel blijft byte voor byte ongewijzigd');
});

test('dashboard markeert M16 pas afgerond als alle negen onderdelen klaar zijn', () => {
  const dashboard = bootDashboard({
    moduleProgress: Array(9).fill(true),
    dashboardDone: {M16: false}
  });

  assert.match(dashboard.m16Html, /data-module="M16"/);
  assert.match(dashboard.m16Html, /card-complete/);
  assert.match(dashboard.m16Html, /Afgerond/);
  assert.match(dashboard.progressCount, /^1 van \d+ afgerond$/);
  assert.equal(JSON.parse(dashboard.values.get(dashboard.mainKey)).done.M16, false,
    'de afgeleide modulevoortgang wordt niet teruggeschreven naar stored.done');
  assert.equal(dashboard.values.get('tsm-m16-progress-comprehensive-v4'), dashboard.originalM16);
});

test('dashboardstart voert de oude destructieve M20-opruimactie niet meer uit', () => {
  const oldM20Progress = '{"current":3,"7":true}';
  const dashboard = bootDashboard({
    moduleProgress: Array(9).fill(false),
    dashboardDone: {M16: false, M20: true},
    dashboardModules: {M20: {title: 'Bewaarde M20-kaart', note: 'niet verwijderen'}},
    extraStorage: {
      'tsm-pneumatica-progress-v1': oldM20Progress,
      'tsm-ep20-progress-v1': {revision: 'm20-festo-exercises-08', 0: true}
    }
  });

  const main = JSON.parse(dashboard.values.get(dashboard.mainKey));
  assert.deepEqual(main.modules.M20, {title: 'Bewaarde M20-kaart', note: 'niet verwijderen'});
  assert.equal(main.done.M20, true);
  assert.equal(dashboard.values.get('tsm-pneumatica-progress-v1'), oldM20Progress);
  assert.notEqual(dashboard.values.get('tsm-ep20-progress-v1'), null);
  assert.equal(dashboard.values.get('tsm-m20-removal-cleanup-v1'), undefined);
});

test('Mijn voortgang toont algemene totalen, betrouwbare lesmeters en opdrachten uit bestaande vinkjes', () => {
  const assignmentKey = TSMProgressStore.ASSIGNMENT_STORAGE_KEY;
  const assignmentRaw = JSON.stringify({
    M01: {
      revision: 'm01-paper-redraw-p1-7-and-p8-9-v2',
      done: [true, false],
      notes: ['M01-notitie behouden']
    },
    M02: {
      revision: 'm02-paper-60-v1',
      done: [true, false, true],
      notes: ['M02-notitie behouden']
    }
  });
  const dashboard = bootDashboard({
    moduleProgress: Array(9).fill(true),
    dashboardDone: {M16: true},
    extraStorage: {
      'tsm-symbolen-progress-v1': [true, false, false, false, false, false, false, false],
      'tsm-serie-parallel-progress-v1': Array(10).fill(false),
      [assignmentKey]: assignmentRaw
    }
  });
  dashboard.openProgress();
  const html = dashboard.elements.get('#lessonText').innerHTML;
  const getCard = id => {
    const match = html.match(new RegExp(`<article class="progress-module-card" data-progress-module-card="${id}">[\\s\\S]*?<\\/article>`));
    assert.ok(match, `voortgangsrij voor ${id} ontbreekt`);
    return match[0];
  };

  assert.match(html, /data-progress-stat="started">2</);
  assert.match(html, /data-progress-stat="completed">1</);
  assert.match(html, /data-progress-stat="sections">10</);
  assert.match(html, /data-progress-stat="available">31</);
  const totalAssignments = Object.values(TSMProgressStore.ASSIGNMENT_CATALOG)
    .reduce((sum, item) => sum + item.taskCount, 0);
  assert.match(html, new RegExp(`3 / ${totalAssignments} opdrachten afgewerkt`));

  const m01 = getCard('M01');
  assert.match(m01, /progress-status--in-progress/);
  assert.match(m01, /class="progress-percent">13%/);
  assert.match(m01, /1 \/ 8 lesonderdelen afgewerkt/);
  assert.match(m01, /1 \/ 2 opdrachten afgewerkt/);
  assert.match(m01, />Verder leren</);

  const m02 = getCard('M02');
  assert.match(m02, /progress-status--not-started/);
  assert.match(m02, /class="progress-percent">0%/);
  assert.match(m02, /0 \/ 10 lesonderdelen afgewerkt/);
  assert.match(m02, /2 \/ 3 opdrachten afgewerkt/);

  const m16 = getCard('M16');
  assert.match(m16, /progress-status--completed/);
  assert.match(m16, /class="progress-percent">100%/);
  assert.match(m16, /9 \/ 9 lesonderdelen afgewerkt/);
  assert.match(m16, />Opnieuw openen</);

  const m25 = getCard('M25');
  assert.match(m25, /progress-status--not-registered/);
  assert.match(m25, /aria-label="Lesvoortgang niet geregistreerd"/);
  assert.match(m25, /class="progress-percent">—/);
  assert.match(m25, /Lesonderdelen niet geregistreerd/);
  assert.doesNotMatch(m25, /\b(?:0|100)%/);
  assert.match(m25, /0 \/ 3 opdrachten afgewerkt/);

  const m27 = getCard('M27');
  assert.match(m27, /Lesonderdelen niet geregistreerd/);
  assert.match(m27, /Geen opdrachten geregistreerd/);
  assert.equal(dashboard.values.get(assignmentKey), assignmentRaw,
    'de opdrachtdata en notities blijven byte voor byte ongewijzigd');
  assert.ok(!dashboard.writes.includes(assignmentKey), 'het dashboard voert geen assignment-writes uit');
});

test('alle 31 modules volgen hun bestaande route en hebben een expliciete start-vanaf-beginactie', () => {
  const dashboard = bootDashboard({moduleProgress: Array(9).fill(false)});
  dashboard.openProgress();
  const expectedRoutes = {
    M01: 'symbolen.html', M02: 'serie-parallel.html?start=intro', M03: 'basisschakelingen.html',
    M04: 'niko-domotica.html', M05: 'start-stop.html', M06: 'delay.html', M07: 'wisselstroom.html',
    M08: 'industrieel-plan.html', M09: 'eplan-les.html', M10: 'bediening.html',
    M11: 'veilige-huisinstallatie.html', M12: 'magnetisme.html', M13: 'elektromagnetisme.html',
    M14: 'elektrodynamica.html', M15: 'multimeter.html', M16: 'motorschakelingen.html',
    M17: 'sensoren.html', M18: 'meterkast.html', M19: 'hernieuwbaar.html', M20: 'pneumatica.html',
    M21: 'kastgenerator.html', M22: 'vca.html', M23: 'kappen-slijpen.html', M24: 'plc.html',
    M25: 'simurelay.html', M26: 'elektrisch-dossier.html', M27: 'lra-tra.html',
    M28: 'oscilloscoop.html', M29: 'transformator.html', M30: 'eduvolt-designer.html',
    M31: 'elektromotoren.html'
  };
  assert.deepEqual(Object.keys(expectedRoutes).sort(), [...TSMProgressStore.MODULE_IDS].sort());
  for (const [moduleId, route] of Object.entries(expectedRoutes)) {
    const html = dashboard.elements.get('#lessonText').innerHTML;
    assert.match(html, new RegExp(`data-progress-open="${moduleId}"`));
    assert.match(html, new RegExp(`data-progress-begin="${moduleId}"`));
    dashboard.clickProgressModule(moduleId);
    assert.equal(dashboard.window.location.href, route, `${moduleId} gebruikt zijn bestaande route`);
    dashboard.clickProgressBeginning(moduleId);
    assert.equal(dashboard.window.location.href, `${route.split('?')[0]}?start=begin`,
      `${moduleId} kan vanaf het eerste onderdeel openen`);
  }
});

test('dashboard hervat een opgeslagen les in M02; de expliciete beginactie overschrijft die positie', () => {
  const trackerKey = TSMLearningTracker.STORAGE_KEY;
  const lessonId = TSMLearningTracker.getModuleCatalog('M02').lessons[4].id;
  const trackerRaw = JSON.stringify({
    schemaVersion: 1,
    lastPosition: {moduleId: 'M02', lessonId, visitedAt: 1700000000000},
    modules: {M02: {
      lastVisitedLessonId: lessonId,
      lastVisitedAt: 1700000000000,
      lastPosition: {moduleId: 'M02', lessonId, visitedAt: 1700000000000},
      visitedLessonIds: [lessonId]
    }}
  });
  const dashboard = bootDashboard({moduleProgress: Array(9).fill(false), extraStorage: {[trackerKey]: trackerRaw}});
  dashboard.openProgress();
  dashboard.clickProgressModule('M02');
  assert.equal(dashboard.window.location.href, `serie-parallel.html?start=${lessonId}`);
  dashboard.clickProgressBeginning('M02');
  assert.equal(dashboard.window.location.href, 'serie-parallel.html?start=begin');
  assert.equal(dashboard.values.get(trackerKey), trackerRaw, 'het dashboard leest de tracker zonder writes');
  assert.ok(!dashboard.writes.includes(trackerKey));
});

test('Mijn voortgang krijgt een bruikbare eenkolomsindeling op smalle schermen', () => {
  const css = fs.readFileSync(path.join(__dirname, '..', 'style.css'), 'utf8');
  assert.match(css, /@media\(max-width:700px\)\{[^}]*dialog\.progress-dialog[^}]*\}[^}]*\.progress-summary\{grid-template-columns:repeat\(2,minmax\(0,1fr\)\)\}[^}]*\.progress-module-grid\{grid-template-columns:1fr\}/);
  assert.match(css, /@media\(max-width:380px\)\{dialog\.progress-dialog\{width:calc\(100vw - 12px\)/);
  assert.match(css, /@media\(max-width:700px\)\{[^}]*\.learning-last-position\{grid-template-columns:1fr\}/);
});

test('beschadigde lesdata wordt niet als nul procent gepresenteerd of opgeteld', () => {
  const dashboard = bootDashboard({
    moduleProgress: Array(9).fill(false),
    extraStorage: {'tsm-symbolen-progress-v1': '{kapot'}
  });
  dashboard.openProgress();
  const html = dashboard.elements.get('#lessonText').innerHTML;
  const card = html.match(/<article class="progress-module-card" data-progress-module-card="M01">[\s\S]*?<\/article>/)[0];
  assert.match(card, /progress-status--not-registered/);
  assert.match(card, /class="progress-percent">—/);
  assert.match(card, /Lesonderdelen niet geregistreerd/);
  assert.doesNotMatch(card, /\b(?:0|100)%/);
  assert.match(html, /data-progress-stat="sections">0</);
});

test('dashboard toont laatst bezocht, herhaallijst en beide M16-startkeuzes', () => {
  const trackerKey = TSMLearningTracker.STORAGE_KEY;
  const trackerRaw = JSON.stringify({
    schemaVersion: 1,
    lastPosition: {
      moduleId: 'M16', moduleTitle: 'Motorschakelingen', lessonId: 'm16-draairichting-omkeren',
      lessonTitle: 'Draairichting omkeren', visitedAt: 1700000000000
    },
    modules: {
      M16: {
        moduleTitle: 'Motorschakelingen', openedAt: 1699999990000,
        lastVisitedLessonId: 'm16-draairichting-omkeren',
        lastPosition: {
          moduleId: 'M16', lessonId: 'm16-draairichting-omkeren', visitedAt: 1700000000000
        },
        visitedLessonIds: ['m16-start-veiligheid', 'm16-draairichting-omkeren'],
        selfEvaluations: {
          'm16-motor-componenten': {value: 'help', updatedAt: 1700000000001},
          'm16-typeplaat-ster-driehoek': {value: 'practice', updatedAt: 1700000000002},
          'm16-start-veiligheid': {value: 'understood', updatedAt: 1700000000003}
        }
      }
    }
  });
  const dashboard = bootDashboard({
    moduleProgress: Array(9).fill(false),
    extraStorage: {[trackerKey]: trackerRaw}
  });
  dashboard.openProgress();
  const html = dashboard.elements.get('#lessonText').innerHTML;
  assert.match(html, /data-learning-visited-count>2</);
  assert.match(html, /data-learning-last-module>Motorschakelingen</);
  assert.match(html, /data-learning-last-lesson>Draairichting omkeren</);
  assert.match(html, /data-learning-review-count>2 onderdelen</);
  assert.match(html, /Automatische bezoeken en optionele zelfevaluaties worden lokaal bijgehouden/);
  assert.match(html, /Bezoeken, afronding, zelfevaluatie en opdrachten blijven aparte gegevenssoorten/);
  assert.match(html, /Motor &amp; componenten/);
  assert.match(html, /Ik heb extra uitleg nodig/);
  assert.match(html, /Typeplaat &amp; ster-driehoek/);
  assert.doesNotMatch(html, /data-learning-action="review" data-module-id="M16" data-lesson-id="m16-start-veiligheid"/,
    'een groene zelfevaluatie staat niet in de herhaallijst');

  dashboard.clickLearningAction('resume', 'M16', 'm16-draairichting-omkeren');
  assert.equal(dashboard.window.location.href, 'motorschakelingen.html?start=m16-draairichting-omkeren');
  dashboard.clickLearningAction('begin', 'M16');
  assert.equal(dashboard.window.location.href, 'motorschakelingen.html?start=begin');
  dashboard.clickLearningAction('review', 'M16', 'm16-motor-componenten');
  assert.equal(dashboard.window.location.href, 'motorschakelingen.html?start=m16-motor-componenten');
  assert.equal(dashboard.values.get(trackerKey), trackerRaw, 'het dashboardoverzicht leest de tracker alleen uit');
  assert.ok(!dashboard.writes.includes(trackerKey));
});

test('dashboard herneemt en opent M01-pilotonderdelen via de stabiele ID’s', () => {
  const trackerKey = TSMLearningTracker.STORAGE_KEY;
  const lessonId = 'm01-tekenbord';
  const raw = JSON.stringify({
    schemaVersion: 1,
    lastPosition: {
      moduleId: 'M01', moduleTitle: 'Symbolen correct tekenen',
      lessonId, lessonTitle: 'Tekenbord', visitedAt: 1700000000010
    },
    modules: {
      M01: {
        moduleTitle: 'Symbolen correct tekenen',
        lastVisitedLessonId: lessonId,
        lastVisitedAt: 1700000000010,
        lastPosition: {moduleId: 'M01', lessonId, visitedAt: 1700000000010},
        visitedLessonIds: ['m01-welkom-leerdoelen', lessonId],
        selfEvaluations: {'m01-symbolenbibliotheek': {value: 'help', updatedAt: 1700000000011}}
      }
    }
  });
  const dashboard = bootDashboard({
    moduleProgress: Array(9).fill(false),
    extraStorage: {[trackerKey]: raw}
  });
  dashboard.openProgress();
  const html = dashboard.elements.get('#lessonText').innerHTML;
  assert.match(html, /data-learning-last-module>Symbolen correct tekenen</);
  assert.match(html, /data-learning-last-lesson>Tekenbord</);
  assert.match(html, /data-learning-action="begin" data-module-id="M01"/);
  assert.match(html, /data-learning-action="review" data-module-id="M01" data-lesson-id="m01-symbolenbibliotheek"/);

  dashboard.clickLearningAction('resume', 'M01', lessonId);
  assert.equal(dashboard.window.location.href, 'symbolen.html?start=m01-tekenbord');
  dashboard.clickLearningAction('review', 'M01', 'm01-symbolenbibliotheek');
  assert.equal(dashboard.window.location.href, 'symbolen.html?start=m01-symbolenbibliotheek');
  dashboard.clickLearningAction('begin', 'M01');
  assert.equal(dashboard.window.location.href, 'symbolen.html?start=begin');
  assert.equal(dashboard.values.get(trackerKey), raw, 'het dashboard leest M01-pilotdata alleen uit');
  assert.ok(!dashboard.writes.includes(trackerKey));
});
