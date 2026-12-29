/* Module 19 · compacte navigatie en voortgang voor de LPD 28-leerroute */
(() => {
  'use strict';

  const course = window.M19Course;
  const nav = document.getElementById('lessonNav');
  const content = document.getElementById('lessonContent');
  const stepTrack = document.getElementById('stepTrack');
  const previous = document.getElementById('previous');
  const next = document.getElementById('next');
  if (!course || !Array.isArray(course.chapters) || !course.chapters.length || !nav || !content || !stepTrack || !previous || !next) {
    console.error('Module 19 kon niet worden gestart: de lesinhoud of navigatie ontbreekt.');
    if (content) content.innerHTML = '<section class="panel"><h2>De les kon niet worden geladen.</h2><p>Vernieuw de pagina of vraag je leerkracht om hulp.</p></section>';
    return;
  }

  const chapters = course.chapters;
  const chapterTitles = chapters.map((chapter) => chapter.title);
  const steps = course.stepLabels;
  const storageKey = 'tsm-hernieuwbaar-progress-v3';
  const mainStorageKey = 'tsm-voltlab-v2-modules';
  const $ = (selector, root = document) => root.querySelector(selector);
  const esc = (value) => String(value).replace(/[&<>"']/g, (char) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[char]);

  let progress = {};
  try { progress = JSON.parse(localStorage.getItem(storageKey) || '{}') || {}; } catch (_) { progress = {}; }
  const chapterSteps = {};
  for (let index = 0; index < chapters.length; index += 1) {
    const stored = progress.chapterSteps && progress.chapterSteps[String(index)];
    const rightLength = Array.isArray(stored) && stored.length === steps.length;
    chapterSteps[String(index)] = rightLength
      ? stored.map(Boolean)
      : progress[String(index)] === true ? Array(steps.length).fill(true) : Array(steps.length).fill(false);
  }

  let currentChapter = 0;
  let currentStep = 0;
  let stepDone = chapterSteps['0'];
  let toastTimer = 0;

  function chapterIsDone(index) {
    return Boolean(chapterSteps[String(index)] && chapterSteps[String(index)].length === steps.length && chapterSteps[String(index)].every(Boolean));
  }

  function completedChapters() {
    return chapterTitles.filter((_, index) => chapterIsDone(index)).length;
  }

  function showToast(message) {
    const toast = $('#m19Toast');
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('show');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove('show'), 3400);
  }

  function saveProgress() {
    chapterSteps[String(currentChapter)] = [...stepDone];
    const saved = {
      revision: 'm19-simple-course-v3',
      currentChapter,
      currentStep,
      chapterSteps: Object.fromEntries(Object.entries(chapterSteps).map(([key, value]) => [key, [...value]]))
    };
    chapterTitles.forEach((_, index) => { saved[String(index)] = chapterIsDone(index); });
    progress = saved;
    try {
      localStorage.setItem(storageKey, JSON.stringify(saved));
      let main = {};
      try { main = JSON.parse(localStorage.getItem(mainStorageKey) || '{}') || {}; } catch (_) { main = {}; }
      main.done = main.done || {};
      main.done.M19 = chapterTitles.every((_, index) => chapterIsDone(index));
      localStorage.setItem(mainStorageKey, JSON.stringify(main));
      return true;
    } catch (_) {
      showToast('De voortgang kon niet op dit toestel bewaard worden.');
      return false;
    }
  }

  function scrollToTop() {
    const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({top: 0, behavior: reduceMotion ? 'auto' : 'smooth'});
  }

  function focusHeading() {
    const heading = $('#m19ActiveTitle', content);
    if (!heading) return;
    heading.focus({preventScroll: true});
  }

  function updateProgressUI() {
    const doneCount = completedChapters();
    const sideCount = $('#sideCount');
    const sideBar = $('#sideBar');
    if (sideCount) sideCount.textContent = `${doneCount} / ${chapters.length}`;
    if (sideBar) sideBar.style.width = `${Math.round(doneCount / chapters.length * 100)}%`;

    const eyebrow = $('#chapterEyebrow');
    const chapterProgressText = $('#chapterProgressText');
    const chapterProgressBar = $('#chapterProgressBar');
    if (eyebrow) eyebrow.textContent = `HOOFDSTUK ${String(currentChapter + 1).padStart(2, '0')} / ${String(chapters.length).padStart(2, '0')}`;
    const countDone = stepDone.filter(Boolean).length;
    if (chapterProgressText) chapterProgressText.textContent = `${countDone} van ${steps.length} stappen afgerond`;
    if (chapterProgressBar) chapterProgressBar.style.width = `${Math.round(countDone / steps.length * 100)}%`;

    stepTrack.innerHTML = steps.map((label, index) => {
      const active = index === currentStep;
      const done = Boolean(stepDone[index]);
      return `<button type="button" data-step="${index}" class="${active ? 'active ' : ''}${done ? 'done' : ''}" aria-label="Stap ${index + 1}: ${esc(label)}${done ? ', afgerond' : ''}"${active ? ' aria-current="step"' : ''}>
        <span aria-hidden="true"></span><span class="step-name">${esc(label)}</span>
      </button>`;
    }).join('');

    const index = $('#rightChapterIndex');
    const title = $('#rightChapterTitle');
    const description = $('#rightChapterDescription');
    const count = $('#rightCount');
    const bar = $('#rightBar');
    if (index) index.textContent = String(currentChapter + 1).padStart(2, '0');
    if (title) title.textContent = chapterTitles[currentChapter];
    if (description) description.textContent = chapters[currentChapter].description;
    if (count) count.textContent = `${Math.round(doneCount / chapters.length * 100)}%`;
    if (bar) bar.style.width = `${Math.round(doneCount / chapters.length * 100)}%`;
  }

  function renderNavigation() {
    nav.innerHTML = chapters.map((chapter, index) => {
      const done = chapterIsDone(index);
      const active = index === currentChapter;
      return `<button type="button" class="${active ? 'active ' : ''}${done ? 'done' : ''}" data-chapter="${index}"${active ? ' aria-current="step"' : ''} aria-label="Hoofdstuk ${index + 1}: ${esc(chapter.title)}${done ? ', afgerond' : ''}">
        <span class="number" aria-hidden="true">${String(index + 1).padStart(2, '0')}</span><span>${esc(chapter.title)}</span><span class="navcheck" aria-hidden="true">${done ? '✓' : ''}</span>
      </button>`;
    }).join('');
  }

  function render() {
    updateProgressUI();
    renderNavigation();
    document.title = `${chapterTitles[currentChapter]} · Hernieuwbare energie | TSmartLabs`;
    content.innerHTML = course.renderStep(currentChapter, currentStep);
    course.refreshStep(content);
    previous.textContent = currentStep === 0 ? '← Vorig hoofdstuk' : '← Vorige stap';
    previous.disabled = currentChapter === 0 && currentStep === 0;

    if (currentStep < steps.length - 1) {
      next.disabled = false;
      next.innerHTML = `${stepDone[currentStep] ? 'Volgende stap' : 'Stap afronden & verder'} <svg aria-hidden="true"><use href="#m19-arrow"/></svg>`;
    } else if (currentChapter < chapters.length - 1) {
      next.disabled = false;
      next.innerHTML = `${stepDone[currentStep] ? 'Volgend hoofdstuk' : 'Stap afronden & volgend hoofdstuk'} <svg aria-hidden="true"><use href="#m19-arrow"/></svg>`;
    } else {
      next.disabled = false;
      next.textContent = stepDone[currentStep] ? 'Leerroute afgerond ✓' : 'Laatste stap afronden';
    }
  }

  function navigateStep(index, shouldFocus = true) {
    if (index < 0 || index >= steps.length) return;
    currentStep = index;
    render();
    if (shouldFocus) {
      scrollToTop();
      focusHeading();
    }
  }

  function navigateChapter(index, stepIndex = 0, shouldFocus = true) {
    if (index < 0 || index >= chapters.length) return;
    currentChapter = index;
    currentStep = Math.max(0, Math.min(steps.length - 1, stepIndex));
    stepDone = chapterSteps[String(currentChapter)];
    render();
    if (shouldFocus) {
      scrollToTop();
      focusHeading();
    }
  }

  function nextStep() {
    if (!stepDone[currentStep]) {
      stepDone[currentStep] = true;
      chapterSteps[String(currentChapter)] = [...stepDone];
      saveProgress();
    }
    if (currentStep < steps.length - 1) {
      currentStep += 1;
      render();
      scrollToTop();
      focusHeading();
    } else if (currentChapter < chapters.length - 1) {
      navigateChapter(currentChapter + 1, 0);
    } else {
      render();
      showToast('Je hebt alle lesstappen doorlopen. Open Taken & opdrachten voor extra oefeningen.');
    }
  }

  function previousStep() {
    if (currentStep > 0) navigateStep(currentStep - 1);
    else if (currentChapter > 0) navigateChapter(currentChapter - 1, steps.length - 1);
  }

  previous.addEventListener('click', previousStep);
  next.addEventListener('click', nextStep);
  stepTrack.addEventListener('click', (event) => {
    const button = event.target.closest('[data-step]');
    if (button) navigateStep(Number(button.dataset.step));
  });
  nav.addEventListener('click', (event) => {
    const button = event.target.closest('[data-chapter]');
    if (!button) return;
    navigateChapter(Number(button.dataset.chapter), 0);
    const sidebar = $('#sidebar');
    const menuButton = $('#menuBtn');
    if (window.innerWidth <= 800 && sidebar) {
      sidebar.classList.remove('open');
      if (menuButton) menuButton.setAttribute('aria-expanded', 'false');
    }
  });
  content.addEventListener('click', (event) => { course.handleClick(event); });
  content.addEventListener('input', (event) => { course.handleInput(event); });

  const menuButton = $('#menuBtn');
  if (menuButton) {
    menuButton.addEventListener('click', () => {
      const sidebar = $('#sidebar');
      const open = sidebar.classList.toggle('open');
      menuButton.setAttribute('aria-expanded', String(open));
    });
  }
  document.addEventListener('click', (event) => {
    if (window.innerWidth <= 800 && !event.target.closest('#sidebar') && !event.target.closest('#menuBtn')) {
      const sidebar = $('#sidebar');
      if (sidebar) sidebar.classList.remove('open');
      if (menuButton) menuButton.setAttribute('aria-expanded', 'false');
    }
  });

  render();
})();
