/* TSmartLabs · zelfstandige kenniszelftests, volledig gescheiden van inleveropdrachten. */
(function (root, doc) {
  'use strict';

  const bank = root.TSM_PRACTICE_BANK || {};
  const moduleIds = Object.keys(bank).sort();
  let moduleData = null;
  let selectedModuleId = null;

  function parseNumericAnswer(raw) {
    let value = String(raw == null ? '' : raw).trim();
    if (!value) return NaN;
    value = value.replace(/\s+/g, '').replace(/(?:omw\/min|ohm|Ω|ms|hz|aw|a|v|w|n|t|%)$/i, '').replace(',', '.');
    if (!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(value)) return NaN;
    return Number(value);
  }

  function evaluateAnswer(question, raw) {
    if (!question || raw == null || String(raw).trim() === '') {
      return {answered: false, correct: false};
    }
    if (question.kind === 'choice') {
      const correct = String(raw) === question.answer;
      return {answered: true, correct, answerDisplay: question.answerDisplay};
    }
    const value = parseNumericAnswer(raw);
    if (!Number.isFinite(value)) {
      return {answered: true, correct: false, invalid: true, answerDisplay: question.answerDisplay};
    }
    const tolerance = Number.isFinite(question.tolerance) ? question.tolerance : 0.01;
    return {
      answered: true,
      correct: Math.abs(value - question.answer) <= tolerance,
      answerDisplay: question.answerDisplay
    };
  }

  function shuffle(items, random = Math.random) {
    const result = [...items];
    for (let index = result.length - 1; index > 0; index -= 1) {
      const other = Math.floor(random() * (index + 1));
      [result[index], result[other]] = [result[other], result[index]];
    }
    return result;
  }

  function score(questions, answers) {
    let answered = 0;
    let correct = 0;
    for (const question of questions) {
      const result = evaluateAnswer(question, answers[question.id]);
      if (result.answered) answered += 1;
      if (result.correct) correct += 1;
    }
    return {answered, correct, total: questions.length};
  }

  root.TSMPracticeEngine = Object.freeze({parseNumericAnswer, evaluateAnswer, shuffle, score});

  const container = doc && doc.querySelector ? doc.querySelector('#practiceRoot') : null;
  if (!container || !moduleIds.length) return;

  const esc = value => String(value == null ? '' : value).replace(/[&<>"']/g, character => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[character]);

  let session = null;
  let page = 'home';

  function optionFor(question, value) {
    return question.options.find(option => option.id === String(value));
  }

  function displayedAnswer(question, raw) {
    if (raw == null || String(raw).trim() === '') return 'Niet ingevuld';
    if (question.kind === 'choice') return optionFor(question, raw)?.label || 'Ongeldig antwoord';
    let value = String(raw).trim();
    if (!/(?:omw\/min|ohm|Ω|ms|hz|aw|a|v|w|n|t|%)$/i.test(value)) value += ` ${question.unit}`;
    return value;
  }

  function shuffleQuestions() {
    return TSMPracticeEngine.shuffle(moduleData.questions);
  }

  function renderHome() {
    page = 'home';
    selectedModuleId = null;
    moduleData = null;
    const questionTotal = moduleIds.reduce((sum, id) => sum + bank[id].questions.length, 0);
    const moduleCards = moduleIds.map(id => {
      const item = bank[id];
      const topics = [...new Set(item.questions.map(question => question.topic))];
      const searchTerms = [item.id, item.title, item.description, ...topics].join(' ').toLocaleLowerCase();
      return `<article class="practice-catalog-card" data-practice-card data-search="${esc(searchTerms)}">
        <div class="practice-module-top"><span class="practice-module-id">${esc(item.id)}</span><span class="practice-module-label">ZELFTEST</span></div>
        <h3>${esc(item.title)}</h3>
        <p>${esc(item.description)}</p>
        <div class="practice-topic-list" aria-label="Onderwerpen">${topics.slice(0, 3).map(topic => `<span>${esc(topic)}</span>`).join('')}</div>
        <div class="practice-module-meta"><span>${item.questions.length} vragen</span><span>Oefenen of kennistest</span></div>
        <button type="button" class="practice-catalog-open" data-practice-module="${esc(item.id)}" aria-label="Bekijk ${esc(item.id)} · ${esc(item.title)}">Bekijk oefenreeks <svg aria-hidden="true"><use href="#arrow"/></svg></button>
      </article>`;
    }).join('');
    container.innerHTML = `
      <section class="practice-intro" aria-labelledby="practiceTitle">
        <div class="practice-eyebrow"><span></span> OEFENOMGEVING · ZELFTEST</div>
        <h1 id="practiceTitle">Test je kennis<span>.</span></h1>
        <p>Kies een module en oefen zelfstandig met kennisvragen uit de lesinhoud. Je kunt directe feedback krijgen of eerst alle vragen beantwoorden en daarna je resultaat bekijken.</p>
      </section>
      <div class="practice-private-note" role="note">
        <span class="practice-note-icon" aria-hidden="true">✓</span>
        <p><strong>Voor jezelf.</strong> Antwoorden en resultaten zijn alleen tijdelijk zichtbaar in deze sessie. Ze worden niet bewaard, ingediend of beoordeeld en veranderen niets aan Taken &amp; opdrachten.</p>
      </div>
      <section class="practice-library" aria-labelledby="practiceLibraryTitle">
        <div class="practice-section-heading"><div><span class="practice-kicker">M01–M31 · ZELFSTANDIG OEFENEN</span><h2 id="practiceLibraryTitle">Kies een module</h2></div><span class="practice-library-count">${moduleIds.length} modules · ${questionTotal} vragen</span></div>
        <div class="practice-catalog-tools">
          <label class="practice-search-label" for="practiceModuleSearch">Zoek op module, les of onderwerp</label>
          <input id="practiceModuleSearch" class="practice-module-search" type="search" autocomplete="off" placeholder="Bijvoorbeeld: motor, PLC of spanning" aria-describedby="practiceModuleCount">
          <span class="practice-catalog-count" id="practiceModuleCount" role="status" aria-live="polite">${moduleIds.length} oefenreeksen · ${questionTotal} vragen</span>
        </div>
        <div class="practice-module-grid" id="practiceModuleGrid">${moduleCards}</div>
        <p class="practice-empty" id="practiceModuleEmpty" hidden>Geen oefenreeksen gevonden. Probeer een ander module- of onderwerpwoord.</p>
      </section>
      <section class="practice-how" aria-labelledby="practiceHowTitle">
        <div><span class="practice-kicker">ZELFSTANDIG LEREN</span><h2 id="practiceHowTitle">Zo werkt het</h2></div>
        <div class="practice-how-grid">
          <article><b>01</b><strong>Kies een modus</strong><p>Oefen met directe hulp of test jezelf zonder feedback tussendoor.</p></article>
          <article><b>02</b><strong>Denk zelf na</strong><p>Gebruik tips als steun. Bij berekeningen staat de eenheid bij het antwoordvak.</p></article>
          <article><b>03</b><strong>Leer van feedback</strong><p>Bekijk uitleg en probeer opnieuw. Resultaten blijven buiten Taken &amp; opdrachten.</p></article>
        </div>
      </section>`;
  }

  function renderModuleDetail() {
    if (!moduleData) {
      renderHome();
      return;
    }
    page = 'detail';
    const topics = [...new Set(moduleData.questions.map(question => question.topic))];
    container.innerHTML = `
      <div class="practice-session-top">
        <button type="button" class="practice-back-button" data-practice-action="home"><span aria-hidden="true">←</span> Alle modules</button>
        <span class="practice-session-mode">${esc(moduleData.id)} · ${moduleData.questions.length} VRAGEN</span>
      </div>
      <section class="practice-intro" aria-labelledby="practiceModuleTitle">
        <div class="practice-eyebrow"><span></span> ZELFSTANDIGE ZELFTEST · ${esc(moduleData.id)}</div>
        <h1 id="practiceModuleTitle">${esc(moduleData.title)}<span>.</span></h1>
        <p>${esc(moduleData.description)}</p>
      </section>
      <article class="practice-module-card practice-module-detail">
        <div class="practice-module-top"><span class="practice-module-id">${esc(moduleData.id)}</span><span class="practice-module-label">${topics.length} ONDERWERPEN · ${moduleData.questions.length} VRAGEN</span></div>
        <h3>Kies hoe je wilt oefenen</h3>
        <p>De vragen blijven in deze sessie. Er wordt geen score opgeslagen en de oefening telt niet als ingeleverde opdracht.</p>
        <div class="practice-topic-list" aria-label="Onderwerpen in deze reeks">${topics.map(topic => `<span>${esc(topic)}</span>`).join('')}</div>
        <div class="practice-mode-grid">
          <button type="button" class="practice-mode-card practice-mode-card--learn" data-practice-start="practice">
            <span class="practice-mode-icon" aria-hidden="true">↗</span><span class="practice-mode-title">Oefenen</span><span class="practice-mode-desc">Directe feedback, tips en uitleg per vraag.</span><span class="practice-mode-link">Start met oefenen <svg aria-hidden="true"><use href="#arrow"/></svg></span>
          </button>
          <button type="button" class="practice-mode-card practice-mode-card--test" data-practice-start="quiz">
            <span class="practice-mode-icon" aria-hidden="true">✓</span><span class="practice-mode-title">Kennistest</span><span class="practice-mode-desc">Beantwoord alles eerst; bekijk score en uitleg achteraf.</span><span class="practice-mode-link">Start de kennistest <svg aria-hidden="true"><use href="#arrow"/></svg></span>
          </button>
        </div>
      </article>
      <p class="practice-session-privacy">Los van Taken &amp; opdrachten: geen opdrachtvinkjes, inleverstatus, beoordeling of opslag van antwoorden/resultaten.</p>`;
  }

  function filterModuleCards(rawQuery) {
    const query = String(rawQuery || '').trim().toLocaleLowerCase();
    const cards = [...container.querySelectorAll('[data-practice-card]')];
    let visible = 0;
    for (const card of cards) {
      const matches = !query || (card.dataset.search || '').includes(query);
      card.hidden = !matches;
      if (matches) visible += 1;
    }
    const count = container.querySelector('#practiceModuleCount');
    if (count) count.textContent = query ? `${visible} van ${moduleIds.length} modules` : `${moduleIds.length} oefenreeksen · ${moduleIds.reduce((sum, id) => sum + bank[id].questions.length, 0)} vragen`;
    const empty = container.querySelector('#practiceModuleEmpty');
    if (empty) empty.hidden = visible > 0;
  }

  function currentQuestion() {
    return session.questions[session.index];
  }

  function renderAnswerControl(question) {
    const saved = session.answers[question.id] == null ? '' : String(session.answers[question.id]);
    if (question.kind === 'choice') {
      const optionOrder = session.optionOrders[question.id] || question.options;
      return `<fieldset class="practice-choice-list"><legend>Kies één antwoord</legend>${optionOrder.map(option => `
        <label class="practice-choice"><input type="radio" name="practiceAnswer" value="${esc(option.id)}" ${saved === option.id ? 'checked' : ''}>
          <span class="practice-choice-mark" aria-hidden="true"></span><span class="practice-choice-text">${esc(option.label)}</span>
        </label>`).join('')}</fieldset>`;
    }
    return `<div class="practice-number-control"><label for="practiceAnswer">Jouw antwoord <span>Voer alleen het getal in; je mag een komma of punt gebruiken.</span></label><div class="practice-number-wrap"><input id="practiceAnswer" name="practiceAnswer" type="text" inputmode="decimal" autocomplete="off" spellcheck="false" placeholder="Bijvoorbeeld 2,5" value="${esc(saved)}" aria-label="Jouw antwoord in ${esc(question.unit)}"><span>${esc(question.unit)}</span></div></div>`;
  }

  function renderPracticeFeedback(question, raw) {
    if (session.mode !== 'practice') return '';
    const checked = session.checked[question.id];
    const sameAnswer = checked && String(checked.raw) === String(raw == null ? '' : raw);
    let feedback = '';
    if (sameAnswer && checked.correct) {
      feedback = `<div class="practice-feedback practice-feedback--good" role="status"><strong>Juist!</strong><span>${esc(question.explanation)}</span></div>`;
    } else if (sameAnswer && !checked.answered) {
      feedback = '<div class="practice-feedback practice-feedback--try" role="status"><strong>Vul eerst een antwoord in.</strong><span>Kies een mogelijkheid of voer een getal in voordat je controleert.</span></div>';
    } else if (sameAnswer && checked.invalid) {
      feedback = '<div class="practice-feedback practice-feedback--try" role="status"><strong>Controleer je invoer.</strong><span>Vul een getal in, bijvoorbeeld 1,5. Je mag ook de getoonde eenheid toevoegen.</span></div>';
    } else if (sameAnswer && checked.answered) {
      feedback = '<div class="practice-feedback practice-feedback--try" role="status"><strong>Nog niet helemaal.</strong><span>Probeer opnieuw of gebruik een tip. Je kunt de volledige uitleg bekijken wanneer je die nodig hebt.</span></div>';
    }
    if (session.hintShown[question.id]) {
      feedback += `<div class="practice-hint"><b>TIP</b><span>${esc(question.hint)}</span></div>`;
    }
    if (session.explanationShown[question.id] && !(sameAnswer && checked && checked.correct)) {
      feedback += `<div class="practice-explanation"><b>Juiste antwoord: ${esc(question.answerDisplay)}</b><span>${esc(question.explanation)}</span></div>`;
    }
    return feedback ? `<div class="practice-feedback-stack" data-feedback>${feedback}</div>` : '<div class="practice-feedback-stack" data-feedback aria-live="polite"></div>';
  }

  function renderQuestion() {
    page = 'question';
    const question = currentQuestion();
    const questionNumber = session.index + 1;
    const total = session.questions.length;
    const progress = Math.round((questionNumber / total) * 100);
    const raw = session.answers[question.id] == null ? '' : session.answers[question.id];
    const solved = Object.keys(session.checked).filter(id => session.checked[id].correct).length;
    const modeLabel = session.mode === 'practice' ? 'OEFENEN · DIRECTE FEEDBACK' : 'KENNISTEST · SCORE ACHTERAF';
    const modeDescription = session.mode === 'practice'
      ? 'Controleer je antwoord, bekijk een tip en lees de uitleg.'
      : 'Je antwoorden worden nagekeken wanneer je de reeks afrondt.';
    const progressText = session.mode === 'practice' ? `Goed opgelost: ${solved} / ${total}` : `${Object.values(session.answers).filter(value => value != null && String(value).trim()).length} / ${total} beantwoord`;
    const previousDisabled = session.index === 0 ? 'disabled' : '';
    const isLast = questionNumber === total;
    const nextLabel = isLast ? (session.mode === 'quiz' ? 'Bekijk mijn resultaat' : 'Rond de reeks af') : 'Volgende vraag';

    container.innerHTML = `
      <div class="practice-session-top">
        <button type="button" class="practice-back-button" data-practice-action="home"><span aria-hidden="true">←</span> Oefenoverzicht</button>
        <span class="practice-session-mode">${modeLabel}</span>
      </div>
      <div class="practice-session-heading"><div><span class="practice-kicker">${esc(moduleData.id)} · ${esc(moduleData.title)}</span><h1>${session.mode === 'practice' ? 'Oefenen' : 'Kennistest'}<span>.</span></h1><p>${modeDescription}</p></div><div class="practice-session-counter"><strong>${String(questionNumber).padStart(2, '0')}</strong><span>/ ${total}</span></div></div>
      <div class="practice-progress-track" role="progressbar" aria-label="Voortgang door de vragen" aria-valuemin="1" aria-valuemax="${total}" aria-valuenow="${questionNumber}"><span style="width:${progress}%"></span></div>
      <div class="practice-session-meta"><span>${esc(question.topic)}</span><span>${esc(progressText)}</span></div>
      <article class="practice-question-card" aria-labelledby="practiceQuestionTitle">
        <div class="practice-question-title"><span>VRAAG ${String(questionNumber).padStart(2, '0')}</span><h2 id="practiceQuestionTitle">${esc(question.prompt)}</h2></div>
        ${renderAnswerControl(question)}
        ${renderPracticeFeedback(question, raw)}
        <div class="practice-question-actions">
          ${session.mode === 'practice' ? `<div class="practice-help-actions"><button type="button" class="practice-quiet-button" data-practice-action="hint">${session.hintShown[question.id] ? 'Verberg tip' : 'Toon tip'}</button><button type="button" class="practice-quiet-button" data-practice-action="explanation">${session.explanationShown[question.id] ? 'Uitleg getoond' : 'Bekijk uitleg'}</button><button type="button" class="practice-check-button" data-practice-action="check">Controleer antwoord</button></div>` : ''}
          <div class="practice-step-actions"><button type="button" class="practice-previous-button" data-practice-action="previous" ${previousDisabled}>Vorige</button><button type="button" class="practice-next-button" data-practice-action="next">${nextLabel}<svg aria-hidden="true"><use href="#arrow"/></svg></button></div>
        </div>
      </article>
      <p class="practice-session-privacy">Deze reeks is een zelftest. Antwoorden worden niet opgeslagen, ingediend of doorgestuurd.</p>`;
  }

  function resultMarkup(question, index) {
    const raw = session.answers[question.id];
    const evaluation = TSMPracticeEngine.evaluateAnswer(question, raw);
    const status = !evaluation.answered ? 'Niet beantwoord' : evaluation.correct ? 'Juist' : 'Nog eens bekijken';
    const statusClass = !evaluation.answered ? 'empty' : evaluation.correct ? 'good' : 'try';
    return `<article class="practice-review-card practice-review-card--${statusClass}">
      <div class="practice-review-top"><span>${String(index + 1).padStart(2, '0')} · ${esc(question.topic)}</span><b>${status}</b></div>
      <h3>${esc(question.prompt)}</h3>
      <p><span>Jouw antwoord</span><strong>${esc(displayedAnswer(question, raw))}</strong></p>
      <p><span>Juiste antwoord</span><strong>${esc(question.answerDisplay)}</strong></p>
      <div class="practice-review-explanation">${esc(question.explanation)}</div>
    </article>`;
  }

  function renderResult() {
    page = 'result';
    const result = TSMPracticeEngine.score(session.questions, session.answers);
    const percent = result.total ? Math.round(result.correct / result.total * 100) : 0;
    const heading = session.mode === 'quiz' ? 'Kennistest afgerond' : 'Oefenreeks afgerond';
    const message = percent >= 85
      ? 'Sterk resultaat. Bekijk de uitleg gerust nog eens om je redenering te controleren.'
      : percent >= 60
        ? 'Je hebt al een goede basis. De uitleg bij de vragen helpt je om de rest bij te schaven.'
        : 'Neem de uitleg rustig door en probeer de reeks daarna nog eens.';
    container.innerHTML = `
      <div class="practice-session-top"><button type="button" class="practice-back-button" data-practice-action="home"><span aria-hidden="true">←</span> Oefenoverzicht</button><span class="practice-session-mode">${heading.toUpperCase()}</span></div>
      <section class="practice-result-banner" aria-labelledby="practiceResultTitle"><div class="practice-result-score"><strong>${result.correct}</strong><span>/ ${result.total}</span></div><div><span class="practice-kicker">${result.answered} VAN ${result.total} BEANTWOORD</span><h1 id="practiceResultTitle">${heading}<span>.</span></h1><p>${message}</p></div></section>
      <div class="practice-result-actions"><button type="button" class="practice-next-button" data-practice-action="retry">Opnieuw proberen<svg aria-hidden="true"><use href="#arrow"/></svg></button><button type="button" class="practice-previous-button" data-practice-action="home">Terug naar oefenreeksen</button></div>
      <p class="practice-session-privacy">Dit resultaat is alleen voor jezelf in deze sessie. Het wordt niet bewaard, ingediend of beoordeeld.</p>
      <section class="practice-review" aria-labelledby="practiceReviewTitle"><div class="practice-section-heading"><div><span class="practice-kicker">FEEDBACK PER VRAAG</span><h2 id="practiceReviewTitle">Bekijk je antwoorden</h2></div></div><div class="practice-review-list">${session.questions.map(resultMarkup).join('')}</div></section>`;
  }

  function startSession(mode) {
    const questions = mode === 'quiz' ? shuffleQuestions() : [...moduleData.questions];
    const optionOrders = Object.create(null);
    for (const question of questions) {
      if (question.kind === 'choice') optionOrders[question.id] = TSMPracticeEngine.shuffle(question.options);
    }
    session = {
      mode,
      questions,
      optionOrders,
      index: 0,
      answers: Object.create(null),
      checked: Object.create(null),
      hintShown: Object.create(null),
      explanationShown: Object.create(null)
    };
    renderQuestion();
  }

  function getCurrentRawAnswer() {
    const question = currentQuestion();
    return session.answers[question.id];
  }

  function changeAnswer(target) {
    if (!session || page !== 'question') return;
    const question = currentQuestion();
    let raw;
    if (question.kind === 'choice') {
      if (target.type !== 'radio' || target.name !== 'practiceAnswer') return;
      raw = target.value;
    } else {
      if (target.id !== 'practiceAnswer') return;
      raw = target.value;
    }
    session.answers[question.id] = raw;
    const checked = session.checked[question.id];
    if (checked && String(checked.raw) !== String(raw)) {
      delete session.checked[question.id];
      delete session.explanationShown[question.id];
      const feedback = container.querySelector('[data-feedback]');
      if (feedback) feedback.innerHTML = '';
      const progressText = container.querySelector('.practice-session-meta span:last-child');
      if (progressText && session.mode === 'practice') {
        const solved = Object.keys(session.checked).filter(id => session.checked[id].correct).length;
        progressText.textContent = `Goed opgelost: ${solved} / ${session.questions.length}`;
      }
    }
  }

  function moveQuestion(delta) {
    if (!session) return;
    const nextIndex = session.index + delta;
    if (nextIndex < 0) return;
    if (nextIndex >= session.questions.length) {
      renderResult();
      return;
    }
    session.index = nextIndex;
    renderQuestion();
  }

  function handleAction(action) {
    if (action === 'home') {
      session = null;
      selectedModuleId = null;
      moduleData = null;
      renderHome();
      return;
    }
    if (action === 'retry' && session) {
      startSession(session.mode);
      return;
    }
    if (!session || page !== 'question') return;
    const question = currentQuestion();
    const raw = getCurrentRawAnswer();
    if (action === 'previous') {
      moveQuestion(-1);
    } else if (action === 'next') {
      moveQuestion(1);
    } else if (action === 'hint') {
      session.hintShown[question.id] = !session.hintShown[question.id];
      renderQuestion();
    } else if (action === 'explanation') {
      session.explanationShown[question.id] = !session.explanationShown[question.id];
      renderQuestion();
    } else if (action === 'check' && session.mode === 'practice') {
      const result = TSMPracticeEngine.evaluateAnswer(question, raw);
      session.checked[question.id] = {...result, raw: raw == null ? '' : String(raw)};
      if (result.correct) session.explanationShown[question.id] = true;
      renderQuestion();
      if (result.answered && !result.correct && !result.invalid) {
        const input = container.querySelector('#practiceAnswer');
        if (input) input.focus();
      }
    }
  }

  container.addEventListener('click', event => {
    const moduleButton = event.target.closest('[data-practice-module]');
    if (moduleButton) {
      const id = moduleButton.dataset.practiceModule;
      if (bank[id]) {
        selectedModuleId = id;
        moduleData = bank[id];
        renderModuleDetail();
      }
      return;
    }
    const startButton = event.target.closest('[data-practice-start]');
    if (startButton && moduleData) {
      startSession(startButton.dataset.practiceStart === 'quiz' ? 'quiz' : 'practice');
      return;
    }
    const actionButton = event.target.closest('[data-practice-action]');
    if (actionButton) handleAction(actionButton.dataset.practiceAction);
  });
  container.addEventListener('input', event => {
    if (page === 'home' && event.target.id === 'practiceModuleSearch') {
      filterModuleCards(event.target.value);
      return;
    }
    changeAnswer(event.target);
  });
  container.addEventListener('change', event => changeAnswer(event.target));
  container.addEventListener('keydown', event => {
    if (event.key !== 'Enter' || !session || page !== 'question' || session.mode !== 'practice') return;
    if (event.target.id === 'practiceAnswer') {
      event.preventDefault();
      handleAction('check');
    }
  });

  function open() {
    if (!container) return;
    if (session && page === 'question') renderQuestion();
    else if (session && page === 'result') renderResult();
    else if (selectedModuleId && bank[selectedModuleId]) {
      moduleData = bank[selectedModuleId];
      renderModuleDetail();
    } else renderHome();
  }

  root.TSMPracticeView = Object.freeze({open});
})(window, document);
