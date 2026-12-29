(() => {
  const nav = document.getElementById('lessonNav');
  const previous = document.getElementById('prev') || document.getElementById('previous');
  const next = document.getElementById('next');
  const substeps = document.getElementById('stepTrack');
  if (!nav || !previous || !next || previous.parentElement !== next.parentElement) return;

  const bar = next.parentElement;
  bar.classList.add('tsm-module-navigation');
  bar.setAttribute('role', 'navigation');
  bar.setAttribute('aria-label', 'Navigatie tussen onderdelen en stappen');

  const existingCount = Array.from(bar.children).find((element) =>
    element.id === 'chapterCount' || element.classList.contains('tsm-module-step-count')
  );
  const count = existingCount || document.createElement('span');
  count.classList.add('tsm-module-step-count');
  count.setAttribute('aria-live', 'polite');
  count.setAttribute('aria-atomic', 'true');
  if (!existingCount) bar.insertBefore(count, next);
  else if (count.nextElementSibling !== next) bar.insertBefore(count, next);

  previous.type = 'button';
  next.type = 'button';

  function activeIndex(items) {
    let index = items.findIndex((item) =>
      item.classList.contains('active') || item.getAttribute('aria-current') === 'step'
    );
    if (index < 0) index = 0;
    return index;
  }

  function update() {
    // The shared assignment panel is an extra destination, not a lesson chapter.
    // Its own controller owns the previous/next buttons while the panel is open.
    if (document.body.classList.contains('tsm-task-view')) return;
    const chapters = Array.from(nav.querySelectorAll('button')).filter((item) =>
      item.id !== 'tsmAssignmentsNav' && !item.hidden && item.getAttribute('aria-hidden') !== 'true'
    );
    if (!chapters.length) return;

    const chapterIndex = activeIndex(chapters);
    const chapterTotal = chapters.length;
    const chapterIsFirst = chapterIndex === 0;
    const chapterIsLast = chapterIndex === chapterTotal - 1;

    if (substeps) {
      const steps = Array.from(substeps.querySelectorAll('button')).filter((item) =>
        !item.hidden && item.getAttribute('aria-hidden') !== 'true'
      );
      if (steps.length) {
        const stepIndex = activeIndex(steps);
        const stepTotal = steps.length;
        const stepIsFirst = stepIndex === 0;
        const stepIsLast = stepIndex === stepTotal - 1;
        const isModuleFirst = chapterIsFirst && stepIsFirst;
        const isModuleLast = chapterIsLast && stepIsLast;

        count.textContent = `Hoofdstuk ${chapterIndex + 1} van ${chapterTotal} · stap ${stepIndex + 1} van ${stepTotal}`;
        count.setAttribute('aria-label', count.textContent);
        previous.textContent = stepIsFirst ? '← Vorig hoofdstuk' : '← Vorige stap';
        previous.disabled = isModuleFirst;
        previous.setAttribute('aria-label', isModuleFirst ? 'Er is geen vorig onderdeel' : stepIsFirst ? `Naar hoofdstuk ${chapterIndex} van ${chapterTotal}` : `Naar stap ${stepIndex} van ${stepTotal}`);

        if (isModuleLast) {
          const assignmentNav = nav.querySelector('#tsmAssignmentsNav');
          const finalStepDone = Boolean(steps[stepIndex] && steps[stepIndex].classList.contains('done'));
          if (assignmentNav && finalStepDone) {
            next.disabled = false;
            next.textContent = 'Taken & opdrachten →';
            next.setAttribute('aria-label', 'Open Taken en opdrachten');
          } else {
            next.textContent = next.disabled ? 'Module afgerond ✓' : 'Module afronden →';
            next.setAttribute('aria-label', next.disabled ? 'Module afgerond' : 'Laatste stap afronden');
          }
        } else if (stepIsLast) {
          next.textContent = 'Volgend hoofdstuk →';
          next.setAttribute('aria-label', `Naar hoofdstuk ${chapterIndex + 2} van ${chapterTotal}`);
        } else {
          next.textContent = 'Volgende stap →';
          next.setAttribute('aria-label', `Naar stap ${stepIndex + 2} van ${stepTotal}`);
        }
        return;
      }
    }

    count.textContent = `Onderdeel ${chapterIndex + 1} van ${chapterTotal}`;
    count.setAttribute('aria-label', count.textContent);
    previous.textContent = '← Vorig onderdeel';
    previous.disabled = chapterIsFirst;
    previous.setAttribute('aria-label', chapterIsFirst ? 'Er is geen vorig onderdeel' : `Naar onderdeel ${chapterIndex} van ${chapterTotal}`);

    if (chapterIsLast) {
      next.textContent = next.disabled ? 'Laatste onderdeel' : 'Terug naar dashboard →';
      next.setAttribute('aria-label', next.disabled ? 'Laatste onderdeel' : 'Terug naar het dashboard');
    } else {
      next.textContent = 'Volgend onderdeel →';
      next.setAttribute('aria-label', `Naar onderdeel ${chapterIndex + 2} van ${chapterTotal}`);
    }
  }

  update();
  const observer = new MutationObserver(update);
  observer.observe(nav, { childList: true, subtree: true, attributes: true });
  if (substeps) observer.observe(substeps, { childList: true, subtree: true, attributes: true });

  document.addEventListener('click', (event) => {
    if (event.target.closest('#next, #prev, #previous, #lessonNav button, #stepTrack button')) {
      window.setTimeout(update, 0);
    }
  });
})();
