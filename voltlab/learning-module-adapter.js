'use strict';

(function attachLearningModuleAdapter(root) {
  if (!root || !root.document || !root.TSMLearningTracker) return;

  const tracker = root.TSMLearningTracker;
  const path = root.location && root.location.pathname ? root.location.pathname.split('/').pop() : '';
  const moduleId = Object.keys(tracker.MODULE_CATALOG || {}).find(id => {
    const catalog = tracker.MODULE_CATALOG[id];
    return catalog && catalog.route === path;
  });
  if (!moduleId || moduleId === 'M01' || moduleId === 'M16') return;

  const catalog = tracker.getModuleCatalog(moduleId);
  if (!catalog || !catalog.lessons.length) return;
  const document = root.document;
  const query = new URLSearchParams(root.location.search || '');
  let navButtons = [];
  let currentLessonId = null;
  let slot = null;
  let evaluationCard = null;
  let observer = null;

  function all(selector, context = document) {
    return Array.from(context.querySelectorAll(selector));
  }

  function addStyles() {
    if (document.getElementById('tsm-learning-adapter-styles')) return;
    const style = document.createElement('style');
    style.id = 'tsm-learning-adapter-styles';
    style.textContent = `
      .tsm-learning-adapter-slot{display:block;width:100%;min-width:0;margin:18px 0 8px;clear:both}
      .tsm-learning-self-check{box-sizing:border-box;width:100%;min-width:0;padding:16px;border:1px solid #dfe8d7;border-radius:12px;background:linear-gradient(135deg,#fbfcf8,#f3f7ed);color:#344236;box-shadow:0 6px 18px rgba(37,59,30,.07);font:inherit}
      .tsm-learning-self-check *{box-sizing:border-box}
      .tsm-learning-self-check__eyebrow{display:block;color:#78943c;font-size:10px;font-weight:800;letter-spacing:.09em;text-transform:uppercase}
      .tsm-learning-self-check h3{margin:5px 0 4px;color:#26372b;font:inherit;font-size:17px;font-weight:700;line-height:1.25;letter-spacing:-.02em}
      .tsm-learning-self-check p{margin:0;color:#718071;font-size:12px;line-height:1.5}
      .tsm-learning-self-check__choices{display:grid;grid-template-columns:repeat(auto-fit,minmax(145px,1fr));gap:8px;margin-top:13px}
      .tsm-learning-self-check__choice{display:flex;min-height:42px;align-items:center;justify-content:flex-start;gap:8px;padding:9px 10px;border:1px solid #dce5d5;border-radius:8px;background:#fff;color:#445245;font:inherit;font-size:12px;font-weight:700;line-height:1.35;text-align:left;cursor:pointer;transition:border-color .15s,background .15s,transform .15s}
      .tsm-learning-self-check__choice:hover{border-color:#a8bd7b;background:#fafff4;transform:translateY(-1px)}
      .tsm-learning-self-check__choice[aria-pressed="true"]{border-color:#89a84d;background:#eef5df;color:#3f5b1e;box-shadow:inset 0 0 0 1px #b4ca8a}
      .tsm-learning-self-check__choice:focus-visible{outline:3px solid #aac779;outline-offset:2px}
      .tsm-learning-self-check__status{min-height:18px;margin-top:9px!important;color:#63745e!important;font-size:11px!important}
      .tsm-learning-self-check__status[data-state="error"]{color:#9b4b36!important}
      @media(max-width:420px){.tsm-learning-self-check{padding:13px}.tsm-learning-self-check__choices{grid-template-columns:1fr}.tsm-learning-self-check h3{font-size:16px}}
    `;
    (document.head || document.documentElement).appendChild(style);
  }

  function resolveNavButtons() {
    if (moduleId === 'M23') {
      return [
        ...all('#steps .step-button[data-step]'),
        document.querySelector('#tab-safety'),
        document.querySelector('#tab-quiz')
      ].filter(Boolean);
    }
    if (moduleId === 'M27') {
      return ['welcome', 'home']
        .map(command => document.querySelector(`nav.side-tools button[data-command="${command}"]`))
        .filter(Boolean);
    }
    const nav = document.getElementById('lessonNav');
    if (nav) return all('button', nav).filter(button => button.id !== 'tsmAssignmentsNav' && !button.disabled);
    return catalog.lessons.length === 1 ? [null] : [];
  }

  function activeIndex() {
    if (moduleId !== 'M23' && moduleId !== 'M27') navButtons = resolveNavButtons();
    if (moduleId === 'M23') {
      const selectedTab = document.querySelector('.nav-tab[aria-selected="true"]');
      const view = selectedTab && selectedTab.dataset.view;
      if (view === 'safety') return 4;
      if (view === 'quiz') return 5;
      const activeStep = document.querySelector('.step-button.is-active, .step-button[aria-current="step"]');
      const step = activeStep ? Number(activeStep.dataset.step) : 0;
      return Number.isInteger(step) && step >= 0 && step < 4 ? step : 0;
    }
    if (moduleId === 'M27') {
      const workspace = document.querySelector('nav.side-tools button[data-command="saved"]');
      if (workspace && workspace.classList.contains('active')) return 1;
      const active = navButtons.findIndex(button => button && (button.classList.contains('active') || button.getAttribute('aria-current') === 'page'));
      return active >= 0 ? active : 0;
    }
    if (navButtons.length <= 1) return 0;
    const active = navButtons.findIndex(button => button && (
      button.classList.contains('active')
      || button.getAttribute('aria-current') === 'step'
      || button.getAttribute('aria-current') === 'location'
      || button.getAttribute('aria-selected') === 'true'
    ));
    return active >= 0 ? active : 0;
  }

  function lessonIndex(lessonId) {
    return catalog.lessons.findIndex(lesson => lesson.id === lessonId);
  }

  function navigateTo(index) {
    if (!Number.isInteger(index) || index < 0 || index >= catalog.lessons.length) return false;
    if (moduleId !== 'M23') navButtons = resolveNavButtons();
    if (moduleId === 'M23') {
      if (index < 4) {
        const step = document.querySelector(`.step-button[data-step="${index}"]`);
        if (step) step.click();
        return !!step;
      }
      const tab = document.querySelector(index === 4 ? '#tab-safety' : '#tab-quiz');
      if (tab) tab.click();
      return !!tab;
    }
    const button = navButtons[index];
    if (button) {
      button.click();
      return true;
    }
    return catalog.lessons.length === 1;
  }

  function requestedIndex() {
    const requested = query.get('start');
    if (requested !== null) {
      if (requested === 'begin' || (moduleId === 'M02' && requested === 'intro')) return 0;
      const valid = lessonIndex(requested);
      return valid >= 0 ? valid : 0;
    }
    // The PLC's existing direct link opens its block-builder preview; keep that explicit entry point.
    if (moduleId === 'M24' && query.get('les') === 'blokken') return 5;
    const saved = tracker.getModuleLastPosition(moduleId);
    if (saved) {
      const index = lessonIndex(saved.lessonId);
      if (index >= 0) return index;
    }
    if (catalog.defaultStart === 'intro') return 0;
    return 0;
  }

  function mountPoint() {
    if (moduleId === 'M23') {
      const index = activeIndex();
      return document.getElementById(index === 4 ? 'safety-panel' : index === 5 ? 'quiz-panel' : 'work-panel');
    }
    if (moduleId === 'M27') {
      const stage = document.getElementById('stage');
      return stage && stage.parentElement ? {parent: stage.parentElement, after: stage} : document.querySelector('main');
    }
    if (moduleId === 'M28') {
      const activeButton = navButtons[activeIndex()];
      const target = activeButton && activeButton.dataset ? activeButton.dataset.target : null;
      return (target && document.getElementById(target)) || document.querySelector('main');
    }
    if (moduleId === 'M25' || moduleId === 'M30') {
      const hero = document.querySelector('main .hero');
      return hero && hero.parentElement ? {parent: hero.parentElement, after: hero} : document.querySelector('main');
    }
    const content = document.getElementById('lessonContent');
    if (content && content.parentElement) return {parent: content.parentElement, after: content};
    return document.querySelector('main');
  }

  function placeWidget() {
    if (!slot || !evaluationCard) return;
    const target = mountPoint();
    if (!target) return;
    const parent = target.parent || target;
    const after = target.after || null;
    if (!parent || typeof parent.insertBefore !== 'function') return;
    if (after && after.parentElement === parent) {
      if (slot.parentElement !== parent || slot.previousElementSibling !== after) parent.insertBefore(slot, after.nextSibling);
    } else if (slot.parentElement !== parent || slot !== parent.lastElementChild) {
      parent.appendChild(slot);
    }
    if (slot.firstElementChild !== evaluationCard) slot.appendChild(evaluationCard);
    slot.hidden = document.body.classList.contains('tsm-task-view');
  }

  function updateEvaluation() {
    const lesson = catalog.lessons[activeIndex()];
    if (!lesson || !evaluationCard) return;
    const current = tracker.getSelfEvaluation(moduleId, lesson.id);
    const labels = Object.fromEntries(tracker.SELF_EVALUATIONS.map(item => [item.id, item.label]));
    all('[data-learning-adapter-evaluation]', evaluationCard).forEach(button => {
      button.setAttribute('aria-pressed', String(button.dataset.learningAdapterEvaluation === current));
    });
    const status = evaluationCard.querySelector('[data-learning-adapter-status]');
    if (status) {
      status.dataset.state = 'saved';
      status.textContent = current ? `Opgeslagen: ${labels[current]}. Je kunt dit later wijzigen.` : 'Nog geen zelfevaluatie gekozen.';
    }
  }

  function updateAddress(lessonId) {
    try {
      const url = new URL(root.location.href);
      url.searchParams.set('start', lessonId);
      root.history.replaceState(root.history.state, '', `${url.pathname}${url.search}${url.hash}`);
    } catch (_) {}
  }

  function syncFromPage() {
    const lesson = catalog.lessons[activeIndex()];
    if (!lesson) return;
    if (lesson.id !== currentLessonId) {
      currentLessonId = lesson.id;
      tracker.recordLessonVisit(moduleId, lesson.id);
      updateAddress(lesson.id);
    }
    placeWidget();
    updateEvaluation();
  }

  function buildWidget() {
    slot = document.createElement('div');
    slot.className = 'tsm-learning-adapter-slot';
    slot.dataset.learningAdapterSlot = moduleId;
    evaluationCard = document.createElement('section');
    evaluationCard.className = 'tsm-learning-self-check';
    evaluationCard.dataset.learningAdapterModule = moduleId;
    evaluationCard.setAttribute('aria-labelledby', `tsm-learning-evaluation-title-${moduleId.toLowerCase()}`);
    evaluationCard.innerHTML = `
      <span class="tsm-learning-self-check__eyebrow">Optionele zelfevaluatie · ${moduleId}</span>
      <h3 id="tsm-learning-evaluation-title-${moduleId.toLowerCase()}">Hoe goed begrijp je dit onderdeel?</h3>
      <p>Kies wat bij je past. Je kunt je keuze later wijzigen; dit staat los van afronding en opdrachten.</p>
      <div class="tsm-learning-self-check__choices" role="group" aria-label="Zelfevaluatie voor dit lesonderdeel">
        <button type="button" class="tsm-learning-self-check__choice" data-learning-adapter-evaluation="understood" aria-pressed="false">🟢 Ik begrijp het</button>
        <button type="button" class="tsm-learning-self-check__choice" data-learning-adapter-evaluation="practice" aria-pressed="false">🟠 Ik moet nog oefenen</button>
        <button type="button" class="tsm-learning-self-check__choice" data-learning-adapter-evaluation="help" aria-pressed="false">🔴 Ik heb extra uitleg nodig</button>
      </div>
      <p class="tsm-learning-self-check__status" data-learning-adapter-status role="status" aria-live="polite">Nog geen zelfevaluatie gekozen.</p>`;
    evaluationCard.addEventListener('click', event => {
      const button = event.target.closest('[data-learning-adapter-evaluation]');
      if (!button) return;
      const lesson = catalog.lessons[activeIndex()];
      if (!lesson) return;
      const value = button.dataset.learningAdapterEvaluation;
      const saved = tracker.setSelfEvaluation(moduleId, lesson.id, value);
      const status = evaluationCard.querySelector('[data-learning-adapter-status]');
      if (!saved) {
        if (status) { status.dataset.state = 'error'; status.textContent = 'Je keuze kon niet lokaal worden opgeslagen.'; }
        return;
      }
      updateEvaluation();
    });
  }

  function setUpObserver() {
    if (typeof root.MutationObserver !== 'function') return;
    observer = new root.MutationObserver(() => root.setTimeout(syncFromPage, 0));
    const observe = (element, options) => {
      if (element) observer.observe(element, options);
    };
    if (moduleId === 'M23') {
      observe(document.querySelector('nav[role="tablist"]') || document.querySelector('nav'), {subtree: true, attributes: true, attributeFilter: ['aria-selected', 'class']});
      observe(document.getElementById('steps'), {subtree: true, attributes: true, attributeFilter: ['aria-current', 'class']});
    } else if (moduleId === 'M27') {
      observe(document.querySelector('nav.side-tools'), {subtree: true, attributes: true, attributeFilter: ['class', 'aria-current']});
      observe(document.getElementById('stage'), {childList: true, subtree: false});
      observe(document.body, {attributes: true, attributeFilter: ['class']});
    } else {
      observe(document.getElementById('lessonNav'), {subtree: true, childList: true, attributes: true, attributeFilter: ['aria-current', 'aria-selected', 'class']});
      observe(document.body, {attributes: true, attributeFilter: ['class']});
    }
  }

  function start() {
    navButtons = resolveNavButtons();
    if (navButtons.length !== catalog.lessons.length) return;
    addStyles();
    buildWidget();
    setUpObserver();
    document.addEventListener('click', event => {
      if (event.target.closest('#tsmAssignmentsNav')) {
        root.setTimeout(placeWidget, 0);
        return;
      }
      const relevant = event.target.closest('#lessonNav button, nav.side-tools button, .step-button, .nav-tab, #next, #prev, #previous, #next-step, #prev-step, [data-go]');
      if (relevant) root.setTimeout(syncFromPage, 0);
    }, true);

    const targetIndex = requestedIndex();
    if (targetIndex >= 0 && targetIndex < catalog.lessons.length && targetIndex !== activeIndex()) {
      navigateTo(targetIndex);
      root.setTimeout(syncFromPage, 0);
    } else {
      syncFromPage();
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, {once: true});
  else start();
})(typeof window !== 'undefined' ? window : null);
