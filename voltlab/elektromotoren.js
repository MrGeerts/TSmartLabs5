/* TSmartLabs · Module 31 · Elektromotoren: opbouw, soorten en werking */
'use strict';
(() => {
  const EM_CHAPTERS = [
    'Motor, energie en magnetisme',
    'Opbouw · de virtuele motorwerkplaats',
    'Klassieke DC-motor · borstels en collector',
    'Een- en driefasige AC-motoren',
    'Inductiemotor · slip en belasting',
    'Kooiankermotor · rotor en koppel',
    'Synchrone motor · vergelijken',
    'BLDC · elektronische commutatie',
    'Motoren vergelijken',
    'Herkennen · typeplaat en berekenen'
  ];
  const EM_PROGRESS_KEY = 'tsm-elektromotoren-progress-v1';
  const EM_N = EM_CHAPTERS.length;
  let emDone = {};
  try { emDone = JSON.parse(localStorage.getItem(EM_PROGRESS_KEY) || '{}') || {}; } catch (error) { emDone = {}; }
  let emPage = 0;
  let emAtlasMounted = false;
  const emState = {
    workshopMode: 'explode', workshopStep: 0, motorPart: 'stator',
    workshopSpeed: 24, workshopRunning: true, workshopExplode: 68, workshopCut: 55,
    workshopXray: false, workshopLabels: true, workshopYaw: 24, workshopPitch: 17, workshopZoom: 1,
    dcAngle: 90, dcOn: true, dcReverse: false,
    phaseAngle: 0, phaseMode: 'three',
    slipLoad: 72, slipFreq: 50, slipPoles: 4,
    cageSlip: 4, cageFreq: 50, cagePart: 'cage-bars',
    syncFreq: 50, syncPoles: 4, syncSlip: 5.3,
    bldcStep: 0, bldcReverse: false,
    compareFilter: 'all', compareMotor: 'ind3'
  };
  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));
  const esc = value => String(value).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  const fmt = (value, digits = 1) => Number(value).toLocaleString('nl-BE', {maximumFractionDigits:digits, minimumFractionDigits:0});
  const rad = degrees => degrees * Math.PI / 180;
  const round = (value, digits = 1) => Math.round(value * (10 ** digits)) / (10 ** digits);
  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

  function svgText(x, y, text, cls = 'em-label', anchor = 'middle', size = '') {
    const isColor = /^#[0-9a-f]{3,8}$/i.test(cls);
    const className = isColor ? 'em-label' : cls;
    const colorStyle = isColor ? ` style="fill:${cls}"` : '';
    return `<text x="${x}" y="${y}" class="${className}" text-anchor="${anchor}"${size ? ` font-size="${size}"` : ''}${colorStyle}>${esc(text)}</text>`;
  }
  function svgArrow(x1, y1, x2, y2, color = '#7de0bd', width = 3, head = 9) {
    const dx = x2 - x1, dy = y2 - y1, length = Math.hypot(dx, dy) || 1;
    const ux = dx / length, uy = dy / length, bx = x2 - ux * head, by = y2 - uy * head;
    const px = -uy * head * .48, py = ux * head * .48;
    return `<path d="M${round(x1,1)} ${round(y1,1)}L${round(bx,1)} ${round(by,1)}" stroke="${color}" stroke-width="${width}" stroke-linecap="round" fill="none"/><path d="M${round(x2,1)} ${round(y2,1)}L${round(bx+px,1)} ${round(by+py,1)}L${round(bx-px,1)} ${round(by-py,1)}Z" fill="${color}" stroke="none"/>`;
  }
  function svgWrap(viewBox, label, inner, extra = '') {
    return `<svg class="em-svg ${extra}" viewBox="${viewBox}" role="img" aria-label="${esc(label)}" xmlns="http://www.w3.org/2000/svg">${inner}</svg>`;
  }
  function standard(index, situation, prediction, body) {
    return `<article class="em-chapter">
      <section class="em-panel">
        <div class="em-chapter-head"><span class="em-chapter-kicker">HOOFDSTUK ${String(index + 1).padStart(2,'0')} / ${EM_N}</span><span class="em-chip">ZELFSTANDIG LEERPAD</span></div>
        <h2>${EM_CHAPTERS[index]}</h2>
        <p class="em-lead">${EM_LEADS[index]}</p>
        <div class="em-situation"><span class="em-mark" aria-hidden="true">↗</span><div><strong>Praktijksituatie</strong><p>${situation}</p></div></div>
        <div class="em-predict"><strong>Voorspel eerst · wat verwacht jij?</strong><p>${prediction}</p></div>
      </section>
      ${body}
      ${finishMarkup(index)}
    </article>`;
  }
  function finishMarkup(index) {
    return `<label class="finish em-finish"><input type="checkbox" id="finishChapter" ${emDone[index] ? 'checked' : ''}> <span>Ik heb dit hoofdstuk doorgenomen en de zelftest geprobeerd</span></label>`;
  }
  function callout(title, content, warning = false) {
    return `<div class="em-callout${warning ? ' em-callout--warn' : ''}"><span aria-hidden="true">${warning ? '!' : 'i'}</span><div><strong>${title}</strong><br>${content}</div></div>`;
  }
  function formula(label, main, note = '') {
    return `<div class="em-formula"><span class="em-formula-label">${label}</span><div class="em-formula-main">${main}</div>${note ? `<p class="em-formula-note">${note}</p>` : ''}</div>`;
  }
  function example(label, title, text) {
    return `<div class="em-example"><small>${label}</small><strong>${title}</strong><p>${text}</p></div>`;
  }
  function quiz(question, answers, correct, why) {
    const answerLabel = answers.find(item => item.id === correct)?.text || '';
    return `<div class="em-quiz" data-question data-correct="${esc(correct)}" data-answer-label="${esc(answerLabel)}" data-why="${esc(why)}">
      <h4>${question}</h4><div class="em-choice-list" role="group" aria-label="Antwoorden">
        ${answers.map(item => `<button type="button" data-answer-choice="${esc(item.id)}" aria-pressed="false">${item.text}</button>`).join('')}
      </div><div class="em-quiz-actions"><button type="button" class="em-action" data-check-answer>Controleer</button><p class="em-feedback" data-feedback aria-live="polite"></p></div>
    </div>`;
  }
  function numberQuestion(question, expected, tolerance, unit, explanation, hint) {
    return `<div class="em-quiz" data-number-question data-expected="${expected}" data-tolerance="${tolerance}" data-unit="${esc(unit)}" data-explanation="${esc(explanation)}" data-hint="${esc(hint)}">
      <h4>${question}</h4><div class="em-controls"><label>Jouw antwoord (${esc(unit)})<input type="number" step="any" inputmode="decimal" data-number-answer aria-label="Jouw antwoord in ${esc(unit)}"></label><button type="button" class="em-action" data-check-number>Controleer</button></div><p class="em-feedback" data-number-feedback aria-live="polite"></p>
    </div>`;
  }
  function rangeControl(label, key, min, max, step, value, suffix = '') {
    return `<label>${label}<span class="em-value" data-value-for="${key}">${fmt(value,1)}${suffix}</span><input type="range" min="${min}" max="${max}" step="${step}" value="${value}" data-em-range="${key}" aria-label="${label}"></label>`;
  }
  function optionButtons(items, action, active) {
    return `<div class="em-segment" role="group">${items.map(item => `<button type="button" data-em-action="${action}" data-em-value="${item.value}" aria-pressed="${String(active === item.value)}">${item.label}</button>`).join('')}</div>`;
  }
  function emSelect(label, key, options, current) {
    return `<label>${label}<select data-em-select="${key}" aria-label="${label}">${options.map(value => `<option value="${value}" ${String(value) === String(current) ? 'selected' : ''}>${value}</option>`).join('')}</select></label>`;
  }

  const EM_LEADS = [
    'Een elektromotor zet elektrische energie om in mechanische beweging. De motor doet dat door stroom en magnetische velden zo te laten samenwerken dat er draaimoment ontstaat.',
    'Een doorsnee industriële motor is geen magische zwarte doos. In deze werkplaats onderzoek je de onderdelen van één herkenbaar voorbeeld: een driefasige asynchrone motor met kooirotor.',
    'In een klassieke borstel-DC-motor moet de stroom in de ankerwinding op het juiste moment omkeren. Bekijk hoe de collector dat mechanisch doet.',
    'Wisselstroom kan in een stator een veranderend veld maken. Met drie fasen die 120° verschoven zijn ontstaat een draaiveld; één fase alleen maakt in een ideaal model een pulserend veld.',
    'Een inductiemotor ontwikkelt koppel doordat het statorveld ten opzichte van de rotor beweegt. De rotor volgt bijna, maar niet helemaal: dat snelheidsverschil heet slip.',
    'Bij een kooiankermotor bestaan de rotorgeleiders uit staven die aan beide uiteinden door ringen zijn kortgesloten. Het statorveld wekt de rotorstromen op.',
    'Een synchrone rotor draait in normaal bedrijf mee met het draaiveld op de synchrone snelheid. Vergelijk dat met de slip van een inductiemotor.',
    'Een BLDC-motor krijgt een gelijkspanningsbus, maar een elektronische omvormer schakelt de statorfasen tijdens bedrijf om. Dat maakt een veranderend, roterend veld.',
    '“AC of DC?” vertelt maar één deel van het verhaal. Vergelijk voeding, motorconstructie, werkingsprincipe en commutatie als afzonderlijke kenmerken.',
    'Een typeplaat helpt je een motor te herkennen en snelheden te controleren. De waarden bepalen ook welke schakeling en beveiliging verder onderzocht moeten worden.'
  ];

  function energySvg() {
    let s = `<rect x="0" y="0" width="760" height="320" rx="12" fill="#0c1812"/>`;
    s += `<path d="M255 161H315M480 161H535" stroke="#526e59" stroke-width="3"/>`;
    s += svgArrow(270,161,312,161,'#ffbd68',3,10) + svgArrow(494,161,532,161,'#7de0bd',3,10);
    s += `<rect x="28" y="86" width="192" height="145" rx="14" fill="#14281d" stroke="#638366" stroke-width="2"/>`;
    s += `<circle cx="80" cy="145" r="27" fill="#102219" stroke="#ffbd68" stroke-width="3"/><path d="M80 128v17l12 9" stroke="#ffbd68" stroke-width="3" fill="none"/>`;
    s += svgText(80,195,'VOEDING','#ffcf85','middle') + svgText(80,213,'AC of DC','#c5d7c8','middle');
    s += svgText(157,139,'Elektrische','#e7f1e8','middle') + svgText(157,160,'energie','#e7f1e8','middle') + svgText(157,189,'U, I, P','#9bb29f','middle');
    s += `<rect x="315" y="63" width="165" height="195" rx="18" fill="#14281d" stroke="#638366" stroke-width="2"/>`;
    s += `<circle cx="397" cy="157" r="52" fill="#102219" stroke="#83958a" stroke-width="10"/><circle cx="397" cy="157" r="30" fill="#1e3728" stroke="#d99455" stroke-width="5"/>`;
    s += `<path d="M366 113Q397 92 428 113M366 201Q397 221 428 201" stroke="#7de0bd" stroke-width="3" fill="none"/>`;
    s += svgText(397,75,'STATOR','#a9d67a','middle') + svgText(397,166,'ROTOR','#fff1db','middle') + svgText(397,246,'magnetisch veld · koppel','#bdd1c0','middle');
    s += `<rect x="535" y="86" width="195" height="145" rx="14" fill="#14281d" stroke="#638366" stroke-width="2"/>`;
    s += `<circle cx="600" cy="157" r="37" fill="#102219" stroke="#7de0bd" stroke-width="3"/><path d="M600 157l0-27M600 157l23 13M600 157l-23 13" stroke="#dceadc" stroke-width="3" stroke-linecap="round"/>`;
    s += svgText(670,143,'MECHANISCHE','#e7f1e8','middle') + svgText(670,164,'UITGANG','#e7f1e8','middle') + svgText(670,192,'T · n · Pₘ','#9bb29f','middle');
    s += `<path d="M339 282H456" stroke="#f0a36c" stroke-width="2" stroke-dasharray="5 5"/>` + svgText(397,303,'warmte · geluid · wrijving','#e5b487','middle');
    return svgWrap('0 0 760 320','Energieketen van voeding via stator en rotor naar mechanische beweging, met verliezen als warmte, geluid en wrijving.',s);
  }

  const EM_PARTS = {
    frame: ['Motorhuis / frame', 'De geribde behuizing draagt de motor en beschermt de actieve delen. De ribben vergroten het koeloppervlak; de voeten voeren krachten naar de machinefundering. Op de voorzijde staat een schematische identificatieplaat.'],
    stator: ['Statorpakket', 'De stilstaande, gelamelleerde ijzeren kern draagt de statorwikkelingen en geleidt de magnetische flux. De sleuven aan de binnenzijde houden de windingen op hun plaats.'],
    windings: ['Statorwikkelingen', 'De koperkleurige spoelen liggen in de statorsleuven. Met de juiste voeding wekken ze het magnetische veld op.'],
    rotor: ['Rotorpakket', 'Het gelamelleerde draaibare ijzerpakket zit op de as. De luchtspleet tussen rotor en stator blijft klein zodat de magnetische koppeling sterk is.'],
    cage: ['Kooianker', 'Rotorstaven zijn aan beide uiteinden verbonden met kortsluitringen. In die gesloten kooi worden rotorstromen geïnduceerd; borstels of een collector zijn niet nodig.'],
    shaft: ['As', 'De as loopt gecentreerd door rotor en lagers. Aan de gesloten schildzijde steekt ze met één spie naar buiten; aan de andere zijde loopt ze zonder spie tot in de ventilatorhub en steekt ze niet voorbij de ventilator.'],
    key: ['Spie', 'Er is één spie zichtbaar aan het uitstekende aseinde bij het gesloten lagerschild, tegenover de ventilator. Aan de ventilatorzijde heeft de as geen tweede spie.'],
    bearings: ['Lagers', 'De twee lagergroepen ondersteunen de as, houden de rotor gecentreerd en laten die met beperkte wrijving draaien.'],
    endshield: ['Lagerschilden', 'De twee schilden sluiten de motor aan de uiteinden af en dragen doorgaans de lagerzittingen.'],
    fan: ['Ventilatorwaaier', 'De schoepen voeren koellucht langs de motor. De waaier draait mee met de rotor en as.'],
    fanCover: ['Ventilatorkap', 'De gesloten blauwe kap omsluit de waaier. Kleine perforaties in de ronde buitenzijde laten lucht door; de cilindermantel blijft dicht.'],
    terminal: ['Klemmenkast', 'Deze modelkast toont zes aansluitklemmen met drie bruglatjes in driehoekschakeling: U1–W2, V1–U2 en W1–V2. Echte motoren kunnen anders zijn aangesloten; volg altijd het schema op de typeplaat.'],
    fasteners: ['Bevestigingsbouten', 'Losse bouten en schroeven bevestigen de lagerschilden, klemmenkast en motorvoeten. In de explosieweergave zijn ze afzonderlijk te herkennen.']
  };
  const EM_PART_IDS = Object.keys(EM_PARTS);
  function partGroup(id, contents, selected) {
    return `<g class="${selected === id ? 'em-active' : ''}" data-em-part="${id}" tabindex="0" role="button" aria-label="${esc(EM_PARTS[id][0])}">${contents}</g>`;
  }
  function workshopSvg(mode, step, selected) {
    const cut = mode === 'cross';
    const exploded = mode === 'explode';
    const assembled = mode === 'build';
    const visible = n => !assembled || step >= n;
    let s = `<rect width="820" height="380" rx="12" fill="#0c1812"/>`;
    s += `<path d="M64 192H758" stroke="#2d4434" stroke-width="1" stroke-dasharray="5 6"/>`;
    if (cut) {
      if (visible(0)) s += partGroup('frame', `<rect x="166" y="93" width="308" height="190" rx="28" fill="#44524b" stroke="#98a69e" stroke-width="2"/><path d="M190 96v-12m34 12V76m34 17V76m34 17V76m34 17V76m34 17V76m34 17V76m34 17V76m32 17V84M190 283v12m34-12v20m34-20v20m34-20v20m34-20v20m34-20v20m34-20v20m34-20v20m32-20v12" stroke="#87978d" stroke-width="3"/>`,selected);
      if (visible(0)) s += partGroup('stator', `<path d="M183 113H456V263H183Z M209 143H430V233H209Z" fill="#7d8983" fill-rule="evenodd" stroke="#b3bdb6" stroke-width="1.6"/><path d="M192 120V256M200 120V256M208 146V230M220 146V230M232 146V230M244 146V230M256 146V230M268 146V230M280 146V230M292 146V230M304 146V230M316 146V230M328 146V230M340 146V230M352 146V230M364 146V230M376 146V230M388 146V230M400 146V230M412 146V230M424 146V230M436 120V256M444 120V256" stroke="#d5dfd8" stroke-opacity=".23"/>`,selected);
      if (visible(1)) s += partGroup('windings', `<path d="M218 143Q235 118 250 143V158H218ZM389 143Q404 118 420 143V158H389ZM218 218H250V233Q235 258 218 233ZM389 218H420V233Q404 258 389 233Z" fill="#c87843" stroke="#f0b37b" stroke-width="2"/><path d="M224 145v10m6-11v13m6-13v13m6-13v13m6-13v13m148-13v13m6-13v13m6-13v13m6-13v13m6-13v13M224 220v10m6-12v14m6-14v14m6-14v14m6-14v14m148-14v14m6-14v14m6-14v14m6-14v14m6-14v14" stroke="#ffca8d" stroke-width="1.4"/>`,selected);
      if (visible(2)) s += partGroup('rotor', `<rect x="211" y="166" width="218" height="42" rx="20" fill="#65716b" stroke="#bbc5be" stroke-width="1.8"/><path d="M222 169v36m12-38v40m12-40v40m12-40v40m12-40v40m12-40v40m12-40v40m12-40v40m12-40v40m12-40v40m12-40v40m12-40v40m12-40v40m12-40v40m12-40v40" stroke="#dce4de" stroke-opacity=".33" stroke-width="2"/><circle cx="425" cy="187" r="20" fill="#bc7542" stroke="#f0b67b" stroke-width="2"/>`,selected);
      if (visible(2)) s += partGroup('shaft', `<rect x="104" y="180" width="498" height="14" rx="7" fill="#aab5ae" stroke="#e0e6e2"/><path d="M106 183H602" stroke="#f1f4f2" stroke-opacity=".55" stroke-width="2"/>`,selected);
      if (visible(3)) s += partGroup('bearings', `<rect x="164" y="165" width="24" height="44" rx="8" fill="#303a35" stroke="#a6b1aa" stroke-width="2"/><rect x="452" y="165" width="24" height="44" rx="8" fill="#303a35" stroke="#a6b1aa" stroke-width="2"/><circle cx="176" cy="187" r="10" fill="#c2cbc5"/><circle cx="464" cy="187" r="10" fill="#c2cbc5"/>`,selected);
      if (visible(3)) s += partGroup('endshield', `<path d="M166 103Q143 108 142 134V243Q143 269 166 278L181 258V122Z" fill="#69766f" stroke="#a8b4ac" stroke-width="2"/><path d="M474 103Q497 108 498 134V243Q497 269 474 278L459 258V122Z" fill="#69766f" stroke="#a8b4ac" stroke-width="2"/>`,selected);
      if (visible(4)) s += partGroup('fan', `<path d="M503 132Q545 142 543 158L513 180Q548 188 543 205Q538 223 503 229M502 133L502 228" fill="none" stroke="#8e9a93" stroke-width="7" stroke-linecap="round"/><circle cx="503" cy="187" r="12" fill="#7d8983" stroke="#c8d0cb" stroke-width="2"/><path d="M496 136H548V239H496" fill="none" stroke="#526158" stroke-width="3"/>`,selected);
      if (visible(1)) s += partGroup('terminal', `<rect x="265" y="51" width="108" height="43" rx="7" fill="#56655b" stroke="#a6b6a7" stroke-width="2"/><rect x="277" y="60" width="15" height="13" rx="2" fill="#cc8b53"/><rect x="301" y="60" width="15" height="13" rx="2" fill="#cc8b53"/><rect x="325" y="60" width="15" height="13" rx="2" fill="#cc8b53"/><path d="M281 74v8m24-8v8m24-8v8" stroke="#d8e1d8" stroke-width="2"/>`,selected);
    } else {
      const statorX = exploded ? 328 : 254;
      const rotorX = exploded ? 118 : 257;
      const shaftX = exploded ? 64 : 151;
      const endLeftX = exploded ? 88 : 222;
      const endRightX = exploded ? 568 : 461;
      if (visible(0)) s += partGroup('frame', `<rect x="${statorX}" y="99" width="218" height="169" rx="27" fill="#44524b" stroke="#98a69e" stroke-width="2"/><path d="M${statorX+20} 101v-12m34 12V79m34 20V79m34 20V79m34 20V79m34 20V88" stroke="#87978d" stroke-width="3"/>`,selected);
      if (visible(0)) s += partGroup('stator', `<path d="M${statorX+14} 116H${statorX+204}V251H${statorX+14}Z M${statorX+43} 145H${statorX+175}V222H${statorX+43}Z" fill="#7d8983" fill-rule="evenodd" stroke="#b3bdb6" stroke-width="1.6"/><path d="M${statorX+24} 120v127m10-127v127m12-92v71m12-71v71m12-71v71m12-71v71m12-71v71m12-71v71m12-71v71m12-71v71m12-71v71m12-71v71m12-71v71m12-127v127" stroke="#d5dfd8" stroke-opacity=".25"/>`,selected);
      if (visible(1)) s += partGroup('windings', `<path d="M${statorX+44} 145Q${statorX+60} 118 ${statorX+76} 145V160H${statorX+44}ZM${statorX+145} 145Q${statorX+162} 118 ${statorX+178} 145V160H${statorX+145}ZM${statorX+44} 207H${statorX+76}V222Q${statorX+60} 249 ${statorX+44} 222ZM${statorX+145} 207H${statorX+178}V222Q${statorX+162} 249 ${statorX+145} 222Z" fill="#c87843" stroke="#f0b37b" stroke-width="2"/>`,selected);
      if (visible(1)) s += partGroup('terminal', `<rect x="${statorX+65}" y="48" width="92" height="48" rx="7" fill="#56655b" stroke="#a6b6a7" stroke-width="2"/><rect x="${statorX+77}" y="58" width="14" height="12" rx="2" fill="#cc8b53"/><rect x="${statorX+101}" y="58" width="14" height="12" rx="2" fill="#cc8b53"/><rect x="${statorX+125}" y="58" width="14" height="12" rx="2" fill="#cc8b53"/>`,selected);
      if (visible(2)) s += partGroup('rotor', `<rect x="${rotorX}" y="162" width="188" height="48" rx="23" fill="#65716b" stroke="#bbc5be" stroke-width="1.8"/><path d="M${rotorX+14} 165v42m12-44v46m12-46v46m12-46v46m12-46v46m12-46v46m12-46v46m12-46v46m12-46v46m12-46v46m12-46v46m12-46v46m12-46v46m12-46v46" stroke="#dce4de" stroke-opacity=".34" stroke-width="2"/><circle cx="${rotorX+183}" cy="186" r="22" fill="#bc7542" stroke="#f0b67b" stroke-width="2"/>`,selected);
      if (visible(2)) s += partGroup('shaft', `<rect x="${shaftX}" y="179" width="${exploded ? 640 : 418}" height="14" rx="7" fill="#aab5ae" stroke="#e0e6e2"/><path d="M${shaftX+4} 182H${exploded ? shaftX+636 : shaftX+414}" stroke="#f1f4f2" stroke-opacity=".55" stroke-width="2"/>`,selected);
      if (visible(3)) s += partGroup('bearings', `<rect x="${endLeftX+4}" y="164" width="24" height="44" rx="8" fill="#303a35" stroke="#a6b1aa" stroke-width="2"/><rect x="${endRightX-28}" y="164" width="24" height="44" rx="8" fill="#303a35" stroke="#a6b1aa" stroke-width="2"/><circle cx="${endLeftX+16}" cy="186" r="10" fill="#c2cbc5"/><circle cx="${endRightX-16}" cy="186" r="10" fill="#c2cbc5"/>`,selected);
      if (visible(3)) s += partGroup('endshield', `<path d="M${endLeftX} 113Q${endLeftX-23} 120 ${endLeftX-23} 145V226Q${endLeftX-23} 252 ${endLeftX} 259L${endLeftX+18} 239V132Z" fill="#69766f" stroke="#a8b4ac" stroke-width="2"/><path d="M${endRightX} 113Q${endRightX+23} 120 ${endRightX+23} 145V226Q${endRightX+23} 252 ${endRightX} 259L${endRightX-18} 239V132Z" fill="#69766f" stroke="#a8b4ac" stroke-width="2"/>`,selected);
      if (visible(4)) s += partGroup('fan', `<path d="M${exploded ? 650 : 498} 130Q${exploded ? 691 : 540} 139 ${exploded ? 686 : 536} 158L${exploded ? 660 : 511} 180Q${exploded ? 691 : 540} 188 ${exploded ? 686 : 536} 205Q${exploded ? 681 : 531} 224 ${exploded ? 650 : 498} 230" fill="none" stroke="#8e9a93" stroke-width="7" stroke-linecap="round"/><circle cx="${exploded ? 650 : 498}" cy="186" r="12" fill="#7d8983" stroke="#c8d0cb" stroke-width="2"/>`,selected);
    }
    const labels = exploded ? [
      ['frame',65,68,360,99,'1'],['stator',96,310,370,247,'2'],['windings',285,47,420,129,'3'],
      ['rotor',590,73,265,164,'4'],['shaft',680,191,620,187,'5'],['bearings',683,262,552,204,'6'],
      ['endshield',73,245,96,247,'7'],['fan',585,315,650,226,'8'],['terminal',739,68,458,71,'9']
    ] : [
      ['frame',65,68,124,99,'1'],['stator',96,310,210,247,'2'],['windings',285,47,330,129,'3'],
      ['rotor',590,73,410,164,'4'],['shaft',680,191,620,187,'5'],['bearings',683,262,463,204,'6'],
      ['endshield',73,245,160,247,'7'],['fan',585,315,526,226,'8'],['terminal',739,68,365,71,'9']
    ];
    labels.forEach(([id,lx,ly,tx,ty,num]) => {
      const shown = !assembled || visible(id === 'frame' || id === 'stator' ? 0 : id === 'windings' || id === 'terminal' ? 1 : id === 'rotor' || id === 'shaft' ? 2 : id === 'bearings' || id === 'endshield' ? 3 : 4);
      if (!shown) return;
      const active = selected === id;
      s += `<path d="M${lx} ${ly}L${tx} ${ty}" class="em-label-line${active ? ' is-active' : ''}" stroke="${active ? '#ffcf81' : '#9db9a4'}" stroke-width="${active ? '2.3' : '1.7'}" stroke-linecap="round" fill="none"/><circle cx="${tx}" cy="${ty}" r="3.2" fill="${active ? '#ffcf81' : '#a9d67a'}" stroke="#0c1812" stroke-width="1.3"/><circle cx="${lx}" cy="${ly}" r="12" fill="${active ? '#ffb347' : '#183328'}" stroke="${active ? '#ffe1a8' : '#a4bda5'}" stroke-width="1.6"/>` + svgText(lx,ly+4.5,num,'em-big','middle');
    });
    s += svgText(24,25,cut ? 'STANDAARD 3-FASE KOOIANKERMOTOR · SCHEMATISCHE LANGSDOORSNEDE' : exploded ? 'EXPLOSIETEKENING · ONDERDELEN LANGS DE AS UIT ELKAAR' : assembled ? `VIRTUELE WERKPLAATS · MONTAGESTAP ${step+1} / 5` : 'SAMENSTELLING · SELECTEER ONDERDELEN', 'em-small','start');
    if (exploded) s += svgText(410,344,'Schematisch uit elkaar getrokken; geen montage- of maatvoeringstekening.','em-small');
    if (assembled) s += svgText(410,344,step >= 4 ? 'Montagevolgorde afgerond · onderdelen zijn hier schematisch weergegeven.' : 'Selecteer een volgende montagestap en bekijk welke delen erbij komen.','em-small');
    return svgWrap('0 0 820 380',`${cut ? 'Doorsnede' : exploded ? 'Explosietekening' : 'Virtuele montage'} van een driefasige asynchrone kooiankermotor. Onderdelen zijn schematisch en klikbaar.`,s);
  }

  function dcSvg(angle, powered, reverse) {
    const theta = rad(angle), cx = 350, cy = 173, radius = 78;
    const points = [
      [cx + radius * Math.cos(theta), cy - radius * Math.sin(theta)],
      [cx - radius * Math.cos(theta), cy + radius * Math.sin(theta)]
    ];
    const neutral = Math.abs(Math.sin(theta)) < .075;
    let s = `<rect width="760" height="360" rx="12" fill="#0c1812"/>`;
    s += `<rect x="235" y="29" width="230" height="45" rx="8" class="em-pole-s" stroke="#88a8c8"/><text x="350" y="57" class="em-big" text-anchor="middle">Z · zuidpool</text>`;
    s += `<rect x="235" y="274" width="230" height="45" rx="8" class="em-pole-n" stroke="#e68d79"/><text x="350" y="302" class="em-big" text-anchor="middle">N · noordpool</text>`;
    for (let x = 256; x <= 444; x += 32) s += svgArrow(x,254,x,86,'#7de0bd',1.6,7);
    s += `<circle cx="${cx}" cy="${cy}" r="${radius+16}" fill="none" stroke="#67776e" stroke-width="9"/><circle cx="${cx}" cy="${cy}" r="${radius-12}" fill="#14281d" stroke="#9daaa2" stroke-width="2"/>`;
    s += `<path d="M${points[0][0]} ${points[0][1]}A${radius} ${radius} 0 0 1 ${points[1][0]} ${points[1][1]}" fill="none" stroke="#d78b4f" stroke-width="5"/><path d="M${points[1][0]} ${points[1][1]}A${radius} ${radius} 0 0 1 ${points[0][0]} ${points[0][1]}" fill="none" stroke="#f2bb7d" stroke-width="5"/>`;
    const topSide = Math.sin(theta) >= 0 ? 0 : 1;
    const signs = [powered ? ((topSide === 0 ? -1 : 1) * (reverse ? -1 : 1)) : 0, powered ? ((topSide === 0 ? 1 : -1) * (reverse ? -1 : 1)) : 0];
    points.forEach((p, i) => {
      const iz = signs[i];
      const label = !powered ? '—' : iz > 0 ? '•' : '×';
      s += `<circle cx="${round(p[0],1)}" cy="${round(p[1],1)}" r="17" fill="#101e16" stroke="${powered ? '#ffbd68' : '#76877b'}" stroke-width="2.5"/>`;
      s += svgText(round(p[0],1),round(p[1]+6,1),label,powered ? 'em-big' : 'em-small','middle','22');
      if (powered) {
        const fx = -iz;
        s += svgArrow(p[0],p[1],p[0]+fx*37,p[1], '#f17ebc',3,9);
      }
    });
    s += `<circle cx="${cx}" cy="${cy}" r="18" fill="#9aa69e" stroke="#e0e6e2" stroke-width="2"/>`;
    const rotation = reverse ? 'tegenwijzerszin' : 'wijzerszin';
    if (powered && !neutral) s += reverse ? (`<path d="M480 208A50 50 0 0 0 480 138" fill="none" stroke="#ffbd68" stroke-width="4" stroke-linecap="round"/>`+svgArrow(480,143,473,133,'#ffbd68',3,10)) : (`<path d="M480 138A50 50 0 0 1 480 208" fill="none" stroke="#ffbd68" stroke-width="4" stroke-linecap="round"/>`+svgArrow(480,203,474,213,'#ffbd68',3,10));
    s += svgText(536,50,'MAGNETISCH VELD B','#7de0bd','middle');
    s += svgText(536,76,'N → Z  (omhoog)','#c6d9ca','middle');
    s += svgText(536,120,'I in de ankerzijden','#ffcf85','middle');
    s += svgText(536,145,'• naar je toe · × van je af','#c6d9ca','middle');
    s += svgText(536,167,'Roze pijlen: kracht F','#ed9ac4','middle');
    s += svgText(536,190,'KOPPELRICHTING','#ed9ac4','middle');
    s += svgText(536,217,powered ? (neutral ? 'neutrale stand' : rotation) : 'geen stroom · geen motorkoppel',powered ? 'em-big' : 'em-small','middle');
    s += `<rect x="520" y="233" width="202" height="95" rx="8" fill="#13271d" stroke="#49614e"/>`;
    s += svgText(621,249,'COLLECTOR · SCHEMATISCH','em-small');
    s += `<path d="M621 263A22 22 0 0 0 621 307" fill="none" stroke="#c97945" stroke-width="10"/><path d="M621 263A22 22 0 0 1 621 307" fill="none" stroke="#f0b679" stroke-width="10"/><path d="M621 263V307" stroke="#13271d" stroke-width="3"/><circle cx="621" cy="285" r="8" fill="#aeb9b2" stroke="#e1e8e2"/>`;
    s += `<rect x="586" y="277" width="17" height="16" rx="3" fill="#d5dcd7" stroke="#718078"/><rect x="639" y="277" width="17" height="16" rx="3" fill="#d5dcd7" stroke="#718078"/>`;
    s += svgText(594,273,'+','em-small')+svgText(647,273,'−','em-small')+svgText(621,322,'Borstels vast · segmenten draaien','em-small');
    s += `<rect x="32" y="335" width="696" height="1" fill="#49614e"/>`;
    s += svgText(380,351,neutral && powered ? 'Bij de neutrale stand keert de stroom in de ideale tekening om; echte commutatie verloopt over een korte contactzone.' : 'De twee borstels raken vaste aansluitpunten op de draaiende, gesegmenteerde collector.','em-small');
    return svgWrap('0 0 760 360',`Borstel-DC-motor in doorsnede. Rotorhoek ${angle} graden. Voeding ${powered ? 'aan' : 'uit'}. De collector keert de ankerstroom nabij de neutrale stand om.`,s);
  }

  function phaseSvg(angle, mode) {
    const a = Number(angle);
    const axes = [0,120,240];
    const currents = mode === 'three'
      ? [Math.cos(rad(a)), Math.cos(rad(a-120)), Math.cos(rad(a-240))]
      : [Math.cos(rad(a)), 0, 0];
    let bx = 0, by = 0;
    currents.forEach((current, index) => {
      bx += current * Math.cos(rad(axes[index]));
      by += current * Math.sin(rad(axes[index]));
    });
    const mag = Math.hypot(bx,by);
    const cx = 204, cy = 166, radius = 111;
    const scale = mode === 'three' ? 82 / 1.5 : 76;
    const vx = mag < .001 ? 0 : bx / (mode === 'three' ? 1.5 : 1) * scale;
    const vy = mag < .001 ? 0 : by / (mode === 'three' ? 1.5 : 1) * scale;
    let s = `<rect width="760" height="330" rx="12" fill="#0c1812"/><circle cx="${cx}" cy="${cy}" r="${radius}" fill="#13271d" stroke="#61776a" stroke-width="16"/><circle cx="${cx}" cy="${cy}" r="${radius-18}" fill="#0c1812" stroke="#394f40" stroke-width="2"/>`;
    axes.forEach((axis, index) => {
      const x1 = cx + Math.cos(rad(axis))*75, y1 = cy - Math.sin(rad(axis))*75;
      const x2 = cx - Math.cos(rad(axis))*75, y2 = cy + Math.sin(rad(axis))*75;
      const active = mode === 'three' || index === 0;
      s += `<path d="M${round(x1,1)} ${round(y1,1)}L${round(x2,1)} ${round(y2,1)}" stroke="${active ? ['#ffbd68','#8cbbff','#e9a4d6'][index] : '#43574a'}" stroke-width="8" stroke-linecap="round"/>`;
      const px = cx + Math.cos(rad(axis))*radius, py = cy - Math.sin(rad(axis))*radius;
      s += svgText(round(px,1),round(py+4,1),['A','B','C'][index],active ? 'em-big' : 'em-small');
    });
    s += `<circle cx="${cx}" cy="${cy}" r="10" fill="#d9e5db"/>`;
    if (mag > .001) s += svgArrow(cx,cy,cx+vx,cy-vy,'#7de0bd',5,14);
    s += svgText(cx,cy+radius+30,mode === 'three' ? 'VECTORSOM B · GEBALANCEERD DRAAIVELD' : 'VECTORSOM B · ÉÉN FASE, PULSEREND', 'em-small');
    s += svgText(500,35,'MOMENTELE FASENSTROMEN','#a9d67a','middle');
    const rowY = [88,145,202];
    ['A','B','C'].forEach((name,index) => {
      const current = currents[index];
      const y = rowY[index];
      s += svgText(418,y+4,`i${name}`,['#ffbd68','#8cbbff','#e9a4d6'][index],'start');
      s += `<rect x="445" y="${y-9}" width="202" height="18" rx="9" fill="#203629"/>`;
      const bar = Math.abs(current)*91;
      s += `<rect x="${current >= 0 ? 546 : 546-bar}" y="${y-7}" width="${round(bar,1)}" height="14" rx="7" fill="${['#ffbd68','#8cbbff','#e9a4d6'][index]}"/>`;
      s += svgText(668,y+4,fmt(current,2),'em-label','end');
    });
    s += svgText(535,252,mode === 'three' ? 'iA, iB en iC: 120° faseverschil' : 'iA verandert sinusvormig van teken', 'em-small');
    s += svgText(535,271,`Elektrische hoek θ = ${fmt(a,0)}°`,'em-small');
    return svgWrap('0 0 760 330',`${mode === 'three' ? 'Driefasige' : 'Eenfasige'} stator. Hoek ${fmt(a,0)} graden. ${mode === 'three' ? 'De veldvector draait en blijft in dit ideale model ongeveer constant van grootte.' : 'De veldvector pulseert langs één as en keert van richting om.'}`,s);
  }

  function inductionSvg(load, frequency, poles, ns, slip, nr) {
    let s = `<rect width="760" height="350" rx="12" fill="#0c1812"/><circle cx="170" cy="147" r="95" fill="#14291e" stroke="#5f7867" stroke-width="19"/><circle cx="170" cy="147" r="62" fill="#0c1812" stroke="#84948a" stroke-width="2"/><circle cx="170" cy="147" r="35" fill="#58665d" stroke="#b8c4bc" stroke-width="2"/>`;
    for (let i=0;i<8;i++) {
      const a = i*Math.PI/4;
      const x = 170+77*Math.cos(a), y=147+77*Math.sin(a);
      s += `<rect x="${round(x-8,1)}" y="${round(y-8,1)}" width="16" height="16" rx="4" fill="#c37b48" stroke="#edb47e" transform="rotate(${i*45} ${round(x,1)} ${round(y,1)})"/>`;
    }
    s += svgArrow(170,147,170,62,'#7de0bd',4,12) + svgText(170,43,'Bₛ · DRAAIVELD','#9df0ce','middle');
    s += svgText(170,272,'KOOIANKERROTOR · GEEN BORSTELS','em-small');
    s += svgText(386,49,'SYNCHRONE VELDSNELHEID','#9df0ce','middle');
    s += `<rect x="312" y="69" width="395" height="29" rx="8" fill="#22382a"/><rect x="312" y="69" width="${Math.max(10,round(395*ns/Math.max(ns,1),1))}" height="29" rx="8" fill="#5dbd94"/>`;
    s += svgText(323,89,`nₛ = ${fmt(ns,0)} min⁻¹`,'em-big','start');
    s += svgText(386,133,'ROTOR · IETS LAGER BIJ BELASTING','#ffcf85','middle');
    s += `<rect x="312" y="151" width="395" height="29" rx="8" fill="#22382a"/><rect x="312" y="151" width="${Math.max(10,round(395*nr/Math.max(ns,1),1))}" height="29" rx="8" fill="#e9a15f"/>`;
    s += svgText(323,171,`nᵣ = ${fmt(nr,0)} min⁻¹`,'em-big','start');
    s += `<path d="M${round(312+395*nr/ns,1)} 198V216M${round(707,1)} 198V216M${round(312+395*nr/ns,1)} 210H707" stroke="#f17ebc" stroke-width="2"/>`;
    s += svgText(510,237,`relatieve snelheid → slip ${fmt(slip,2)} %`,'em-small');
    s += `<rect x="312" y="263" width="395" height="45" rx="8" fill="#14281d" stroke="#365640"/>`;
    s += svgText(509,282,`Belastinginstelling: ${fmt(load,0)} % · f = ${fmt(frequency,0)} Hz · P = ${poles} polen`,'em-label');
    s += svgText(509,300,'Schematisch rekenmodel; geen motordatasheet.','em-small');
    return svgWrap('0 0 760 350',`Inductiemotor. Statorveld n s ${fmt(ns,0)} omwentelingen per minuut, rotor n r ${fmt(nr,0)} omwentelingen per minuut, slip ${fmt(slip,2)} procent.`,s);
  }

  const CAGE_PARTS = {
    'cage-stator': ['Stator en draaiveld', 'De driefasige statorwikkelingen maken het draaiveld. Dat veld beweegt relatief ten opzichte van de rotor.'],
    'cage-bars': ['Rotorstaven', 'In de staven wordt spanning geïnduceerd. Omdat ze deel zijn van een gesloten kooi loopt er rotorstroom. De staven liggen in de lengterichting van de as.'],
    'cage-rings': ['Kortsluitringen', 'De ringen verbinden de rotorstaven aan beide uiteinden elektrisch met elkaar en sluiten de kooi. Ze zijn geen commutator.'],
    'cage-core': ['Gelamelleerde rotorijzerkern', 'De kern geleidt de magnetische flux. Lamineringen beperken wervelstromen in het ijzer.']
  };
  function cageSvg(slip, frequency, selected) {
    const cx=191,cy=158; let s=`<rect width="760" height="350" rx="12" fill="#0c1812"/><circle cx="${cx}" cy="${cy}" r="106" fill="#14291e" stroke="#61786a" stroke-width="19"/><circle cx="${cx}" cy="${cy}" r="72" fill="#0c1812" stroke="#98a69d" stroke-width="3"/>`;
    const is = Math.min(1,slip/6);
    for(let i=0;i<20;i++){
      const a=i*Math.PI*2/20, x=cx+67*Math.cos(a), y=cy+67*Math.sin(a);
      const current=Math.sin(a*2+Math.PI/3)*is;
      const fill=Math.abs(current)<.12?'#79877f':current>0?'#d77455':'#568ac1';
      s += `<circle cx="${round(x,1)}" cy="${round(y,1)}" r="5.5" fill="${fill}" stroke="#dbe4dd" stroke-width=".8"/>`;
      if(i%5===0 && Math.abs(current)>.12) s += svgText(round(x,1),round(y+3,1),current>0?'•':'×','em-big','middle','10');
    }
    s += `<circle cx="${cx}" cy="${cy}" r="44" fill="#58655e" stroke="#a6b2aa" stroke-width="2"/><circle cx="${cx}" cy="${cy}" r="9" fill="#c9d2cc"/>`;
    if(slip>0.05){const torqueWidth=2+Math.min(2,slip/4);s+=`<path d="M145 93A78 78 0 0 1 236 118" fill="none" stroke="#f17ebc" stroke-width="${torqueWidth}" stroke-linecap="round" opacity="${Math.min(.95,.45+slip/12)}"/>`+svgArrow(236,118,244,126,'#f17ebc',torqueWidth,9)+svgText(254,105,'T','#f17ebc');}
    s += svgArrow(cx,cy,cx,66,'#7de0bd',4,12);
    s += svgText(cx,35,'STATORVELD','#9df0ce','middle');
    s += svgText(cx,284,slip>0.05?'Roze boog: inductiekoppel':'T = 0 bij s = 0','em-small');
    s += svgText(cx,302,'⊙ naar je toe · ⊗ van je af · patroon schematisch','em-small');
    s += svgText(514,35,'LANGSDOORSNEDE VAN DE KOOI','#a9d67a','middle');
    s += `<rect x="350" y="76" width="329" height="144" rx="16" fill="#59665e" stroke="#aeb9b2" stroke-width="2"/>`;
    for(let i=0;i<9;i++){
      const y=91+i*14;
      s += `<path d="M365 ${y}H662" stroke="${Math.abs(Math.sin(i*.8))<.2 || slip===0 ? '#8f9c94' : i%2 ? '#d87555' : '#5890c8'}" stroke-width="5" stroke-linecap="round"/>`;
    }
    s += `<path d="M365 89V207M662 89V207" stroke="#e2a45e" stroke-width="9" stroke-linecap="round"/>`;
    s += svgText(363,66,'RING A','#ffd18c','middle') + svgText(662,66,'RING B','#ffd18c','middle');
    s += svgText(510,251,'Staven lopen evenwijdig met de as;','#c8d9cb','middle');
    s += svgText(510,269,'de twee ringen sluiten de kooi. Geen borstels.','#c8d9cb','middle');
    s += svgText(510,308,`slip ${fmt(slip,1)} %  ·  fᵣ ≈ ${fmt(frequency*slip/100,2)} Hz`,'em-big');
    s += svgText(510,327,'bij slip = 0 is er in het ideaal geen rotorinductie.','em-small');
    const overlays = [
      ['cage-stator',65,107,116,94,'1'],['cage-bars',716,118,621,112,'2'],
      ['cage-rings',717,232,662,205,'3'],['cage-core',78,228,139,208,'4']
    ];
    overlays.forEach(([id,lx,ly,tx,ty,n])=>{
      const active=selected===id;
      s += `<path d="M${lx} ${ly}L${tx} ${ty}" class="em-label-line${active?' is-active':''}" stroke="${active?'#ffcf81':'#9db9a4'}" stroke-width="${active?'2.3':'1.7'}" stroke-linecap="round" fill="none"/><circle cx="${tx}" cy="${ty}" r="3.2" fill="${active?'#ffcf81':'#a9d67a'}" stroke="#0c1812" stroke-width="1.3"/><circle cx="${lx}" cy="${ly}" r="11" fill="${active?'#ffb347':'#183328'}" stroke="${active?'#ffe1a8':'#a4bda5'}" stroke-width="1.6"/>`+svgText(lx,ly+4.5,n,'em-big','middle');
    });
    return svgWrap('0 0 760 350',`Kooirotor: staven zijn met kortsluitringen verbonden. Bij slip ${fmt(slip,1)} procent zijn rotorstromen schematisch weergegeven.`,s);
  }

  function syncSvg(frequency,poles,slip,ns,nr) {
    let s=`<rect width="760" height="340" rx="12" fill="#0c1812"/>`;
    const centers=[190,570];
    centers.forEach((cx,index)=>{
      const isSync=index===0; const cy=121;
      s += `<circle cx="${cx}" cy="${cy}" r="72" fill="#14291e" stroke="#61786a" stroke-width="16"/><circle cx="${cx}" cy="${cy}" r="46" fill="#0c1812" stroke="#526b5a" stroke-width="2"/>`;
      if(isSync){
        s += `<path d="M${cx-18} ${cy-29}H${cx+18}V${cy+4}A18 18 0 0 1 ${cx-18} ${cy+4}Z" fill="#cb6252" stroke="#f09a83" stroke-width="1.5"/><path d="M${cx-18} ${cy+4}A18 18 0 0 1 ${cx+18} ${cy+4}V${cy+29}H${cx-18}Z" fill="#527fa9" stroke="#9ac5ef" stroke-width="1.5"/>`;
        s += svgText(cx,cy-7,'N','em-big')+svgText(cx,cy+20,'S','em-big');
      } else {
        s += `<circle cx="${cx}" cy="${cy}" r="34" fill="#647168" stroke="#c2ccc5" stroke-width="2"/>`;
        for(let i=0;i<12;i++){const a=i*Math.PI/6,x=cx+31*Math.cos(a),y=cy+31*Math.sin(a);s+=`<circle cx="${round(x,1)}" cy="${round(y,1)}" r="3.6" fill="#d58b55" stroke="#ffd094" stroke-width=".7"/>`;}
        s += `<circle cx="${cx}" cy="${cy}" r="10" fill="#aab5ae"/>`;
      }
      s += svgArrow(cx,cy,cx,cy-58,'#7de0bd',3,10);
      s += svgText(cx,217,isSync?'PM- of bekrachtigde rotor':'Kooirotor · geïnduceerde stroom','em-small');
      s += svgText(cx,244,isSync?'ROTORVELD VERGRENDELT':'ROTOR LOOPT ACHTER','em-small');
    });
    s += svgText(190,35,'SYNCHROON','#a9d67a');
    s += svgText(570,35,'ASYNCHROON','#a9d67a');
    s += `<rect x="55" y="275" width="650" height="20" rx="8" fill="#20372a"/>`;
    s += `<rect x="55" y="275" width="${round(650*ns/Math.max(ns,1),1)}" height="20" rx="8" fill="#59bb91"/>`;
    s += svgText(60,270,`Draaiveld nₛ = ${fmt(ns,0)} min⁻¹`,'em-small','start');
    s += `<rect x="55" y="309" width="650" height="18" rx="8" fill="#20372a"/><rect x="55" y="309" width="${round(650*nr/Math.max(ns,1),1)}" height="18" rx="8" fill="#e6a061"/>`;
    s += svgText(60,306,`Synchronous rotor nᵣ = ${fmt(ns,0)} min⁻¹  ·  inductierotor nᵣ ≈ ${fmt(nr,0)} min⁻¹`,'em-small','start');
    s += svgText(380,257,`f = ${fmt(frequency,0)} Hz · P = ${poles} polen · slip inductiemotor = ${fmt(slip,1)} %`,'em-label');
    return svgWrap('0 0 760 340',`Vergelijking synchrone en asynchrone motor. Synchrone snelheid ${fmt(ns,0)} omwentelingen per minuut, inductierotor ${fmt(nr,0)} omwentelingen per minuut.`,s);
  }

  const BLDC_STEPS = [
    {hall:'001',plus:'U',minus:'V',off:'W'}, {hall:'101',plus:'U',minus:'W',off:'V'},
    {hall:'100',plus:'V',minus:'W',off:'U'}, {hall:'110',plus:'V',minus:'U',off:'W'},
    {hall:'010',plus:'W',minus:'U',off:'V'}, {hall:'011',plus:'W',minus:'V',off:'U'}
  ];
  const PHASE_AXIS = {U:0,V:120,W:240};
  function bldcSvg(step, reverse) {
    const order = reverse ? (6-step)%6 : step%6;
    const item = BLDC_STEPS[order], plusA=rad(PHASE_AXIS[item.plus]), minusA=rad(PHASE_AXIS[item.minus]);
    const fx=Math.cos(plusA)-Math.cos(minusA), fy=Math.sin(plusA)-Math.sin(minusA);
    const fieldAngle=Math.atan2(fy,fx)*180/Math.PI;
    const rotorAngle=fieldAngle+(reverse?18:-18);
    const cx=230,cy=160,R=92;
    let s=`<rect width="760" height="350" rx="12" fill="#0c1812"/><circle cx="${cx}" cy="${cy}" r="${R+24}" fill="#14291e" stroke="#5e7767" stroke-width="19"/><circle cx="${cx}" cy="${cy}" r="${R-2}" fill="#0c1812" stroke="#677a6e" stroke-width="2"/>`;
    ['U','V','W'].forEach(name=>{
      const a=rad(PHASE_AXIS[name]),x=cx+R*Math.cos(a),y=cy-R*Math.sin(a),active=name===item.plus||name===item.minus;
      const color=name===item.plus?'#ffbd68':name===item.minus?'#84b9f0':'#58675d';
      s += `<g><circle cx="${round(x,1)}" cy="${round(y,1)}" r="27" fill="#182f23" stroke="${color}" stroke-width="${active?7:4}"/><path d="M${round(x-12,1)} ${round(y,1)}Q${round(x,1)} ${round(y+(name==='U'?15:-15),1)} ${round(x+12,1)} ${round(y,1)}" fill="none" stroke="${color}" stroke-width="4"/></g>`;
      s += svgText(round(x,1),round(y+4,1),`${name}${name===item.plus?'+':name===item.minus?'−':'0'}`,active?'em-big':'em-small');
    });
    s += `<circle cx="${cx}" cy="${cy}" r="47" fill="#5b6760" stroke="#b2bdb5" stroke-width="2"/>`;
    const nx=cx+33*Math.cos(rad(rotorAngle)), ny=cy-33*Math.sin(rad(rotorAngle));
    const sx=cx-33*Math.cos(rad(rotorAngle)), sy=cy+33*Math.sin(rad(rotorAngle));
    s += `<path d="M${round(nx,1)} ${round(ny,1)}A33 33 0 0 1 ${round(sx,1)} ${round(sy,1)}" stroke="#d66a57" stroke-width="18" fill="none"/><path d="M${round(sx,1)} ${round(sy,1)}A33 33 0 0 1 ${round(nx,1)} ${round(ny,1)}" stroke="#5288b8" stroke-width="18" fill="none"/>`;
    s += svgText(round(nx,1),round(ny+4,1),'N','em-big')+svgText(round(sx,1),round(sy+4,1),'S','em-big');
    s += svgArrow(cx,cy,cx+70*Math.cos(rad(fieldAngle)),cy-70*Math.sin(rad(fieldAngle)),'#7de0bd',4,12);
    s += svgText(cx,cy+R+58,'STATORVELD Bₛ','#9df0ce');
    s += svgText(534,44,'ELEKTRONISCHE COMMUTATIE','#a9d67a');
    s += `<rect x="421" y="64" width="260" height="91" rx="10" fill="#14291e" stroke="#5a7864"/>`;
    s += svgText(551,91,`SECTOR ${order+1} / 6`,'em-small')+svgText(551,117,`${item.plus}+  ·  ${item.minus}−  ·  ${item.off} zwevend`,'em-big');
    s += svgText(551,143,`Hall-sensors: ${item.hall}`,'em-label');
    s += `<rect x="421" y="176" width="260" height="96" rx="10" fill="#14291e" stroke="#5a7864"/>`;
    s += svgText(551,202,'SCHAKELVOLGORDE (VOORBEELD)','#a9d67a');
    BLDC_STEPS.forEach((entry,i)=>{
      const x=445+i*38;
      s += `<rect x="${x}" y="218" width="32" height="33" rx="6" fill="${i===order?'#ffb347':'#20392a'}" stroke="${i===order?'#ffcf81':'#49664e'}"/>`;
      s += svgText(x+16,239,String(i+1),i===order?'em-big':'em-small');
    });
    s += svgText(551,300,reverse?'Richting: omgekeerde sectorvolgorde':'Richting: voorwaartse sectorvolgorde','em-small');
    s += svgText(380,331,'Rotor met permanente magneten · statorstroom wordt door de omvormer geschakeld.','em-small');
    return svgWrap('0 0 760 350',`BLDC-motor, sector ${order+1}. Hall-signaal ${item.hall}. Fase ${item.plus} positief, fase ${item.minus} negatief, fase ${item.off} niet bekrachtigd.`,s);
  }

  const EM_MOTORS = [
    {id:'dc',name:'Borstel-DC-motor',supply:'DC',construction:'Ankerwikkeling; borstels en gesegmenteerde collector; veld via permanente magneet of veldwikkeling.',principle:'Lorentzkracht op stroomvoerende ankergeleiders in het statorveld.',commutation:'Mechanisch: borstels raken collectorsegmenten; ankerstroom wordt op de juiste rotorpositie omgekeerd.',speed:'Variabel met belasting en regelwijze; geen vaste nₛ-formule zoals een netfrequentiemotor.',use:'Kleine aandrijvingen, oudere of specifieke DC-systemen.'},
    {id:'universal',name:'Universeelmotor',supply:'AC of DC',construction:'Serieschakeling van veldwikkeling en anker; borstels en collector.',principle:'Elektromagnetische kracht. Bij AC keren veld en ankerstroom samen om, zodat het koppel gemiddeld dezelfde draairichting houdt.',commutation:'Mechanisch: borstels en collector.',speed:'Kan zeer hoog toerental halen; de belasting en constructie zijn bepalend.',use:'Handgereedschap en kleine huishoudtoestellen (model/type verschilt).'},
    {id:'ind1',name:'Eenfasige inductiemotor',supply:'Eenfasige AC',construction:'Stator met hoofdwikkeling; vaak hulpwikkeling en condensator of een ander startmiddel; vaak kooirotor.',principle:'Inductie in rotor en slip. Een enkele fase maakt in het ideale stilstaande model geen startend draaiveld.',commutation:'Geen collector; rotorstromen zijn inductief opgewekt.',speed:'Asynchroon; belastingsafhankelijk en lager dan de bijbehorende nₛ.',use:'Ventilatoren, kleine pompen en toestellen; startuitvoering hangt van het motortype af.'},
    {id:'ind3',name:'Driefasige kooiankermotor',supply:'Driefasige AC',construction:'Statorwikkelingen en gelamelleerde kooirotor met staven en kortsluitringen.',principle:'Draaiveld induceert rotorstromen; hun interactie met het veld levert koppel. Slip is nodig.',commutation:'Geen borstels of collector; rotorstromen zijn inductief opgewekt.',speed:'Asynchroon: nᵣ < nₛ bij motorgebruik en belasting.',use:'Pompen, ventilatoren, transportbanden en veel industriële aandrijvingen.'},
    {id:'sync',name:'Synchrone motor',supply:'Meestal AC; vaak een omvormer in moderne aandrijvingen.',construction:'Statorwikkelingen; rotorveld door permanente magneten of een bekrachtigde rotorwikkeling.',principle:'Rotorveld vergrendelt met het statordraaiveld; steady-state snelheid is nₛ.',commutation:'Afhankelijk van type en aandrijving; geen klassieke borstelcollector bij een PMSM.',speed:'Synchroon met nₛ in normaal bedrijf; kan stappen verliezen bij te grote belasting.',use:'Vaste-snelheidsaandrijvingen, servo’s en efficiënte inverteraandrijvingen.'},
    {id:'bldc',name:'BLDC-motor',supply:'DC-bus met elektronische omvormer die de fasen schakelt.',construction:'Permanente-magneetrotor; statorwikkelingen; meestal positie-informatie via Hall-sensoren of sensorless regeling.',principle:'De elektronica maakt een roterend statorveld dat koppel levert op de permanente-magneetrotor.',commutation:'Elektronisch: halfgeleiders schakelen fase-stromen; Hall-uitgangen zijn logische positiesignalen, geen motorstroom.',speed:'Door de omvormer geregeld; snelheid hangt af van veldsnelheid en belasting.',use:'Ventilatoren, pompen, e-bikes, modelbouw en andere inverteraandrijvingen.'}
  ];
  const EM_FILTERS = [
    {value:'all',label:'Alles'}, {value:'supply',label:'Voeding'}, {value:'construction',label:'Constructie'},
    {value:'principle',label:'Werkingsprincipe'}, {value:'commutation',label:'Commutatie'}
  ];
  function comparatorMarkup() {
    const focusMap={all:null,supply:'supply',construction:'construction',principle:'principle',commutation:'commutation'};
    const focus=focusMap[emState.compareFilter];
    const rows=EM_MOTORS.map(m=>`<tr class="${emState.compareMotor===m.id?'is-selected':''}" data-em-motor="${m.id}" tabindex="0" role="button" aria-label="Toon details: ${esc(m.name)}">
      <td><strong>${m.name}</strong></td><td class="${focus==='supply'?'is-focus':''}">${m.supply}</td><td class="${focus==='construction'?'is-focus':''}">${m.construction}</td><td class="${focus==='principle'?'is-focus':''}">${m.principle}</td><td class="${focus==='commutation'?'is-focus':''}">${m.commutation}</td>
    </tr>`).join('');
    const chosen=EM_MOTORS.find(m=>m.id===emState.compareMotor)||EM_MOTORS[3];
    return `<div class="em-table-wrap"><table class="em-table em-compare-table"><thead><tr><th>Motortype</th><th>Voeding</th><th>Constructie</th><th>Werkingsprincipe</th><th>Commutatie</th></tr></thead><tbody>${rows}</tbody></table></div>
      <div class="em-grid-2 em-compare-detail"><article class="em-card em-card--teal"><span class="em-eyebrow">GESELECTEERD · ${chosen.name}</span><h3>Toerental en typisch gebruik</h3><p><strong>Snelheid:</strong> ${chosen.speed}</p><p><strong>Voorbeeld:</strong> ${chosen.use}</p></article><article class="em-card"><span class="em-eyebrow">LEES DE RIJ PER KOLOM</span><h3>Hou de eigenschappen uit elkaar</h3><p>Een DC-bus zegt iets over de voeding; permanente magneten beschrijven hier de rotorconstructie; elektronische commutatie beschrijft hoe de statorfasen worden geschakeld. Het zijn verschillende vragen.</p></article></div>`;
  }

  function nameplateSvg() {
    let s=`<rect width="760" height="330" rx="12" fill="#0c1812"/><rect x="124" y="29" width="512" height="274" rx="12" fill="#9ba59d" stroke="#dbe1dd" stroke-width="3"/><rect x="136" y="41" width="488" height="250" rx="7" fill="#17251c" stroke="#75847a" stroke-width="2"/>`;
    s += svgText(380,68,'IEC · DRIJFMASIGE ASYNCHRONE MOTOR','#dce8dd');
    s += svgText(160,103,'TYPE','#a9d67a','start')+svgText(600,103,'M31 · VOORBEELD','#b6c8b8','end');
    s += `<path d="M151 116H609M151 157H609M151 198H609M151 239H609" stroke="#3c5744"/>`;
    s += svgText(159,139,'3~  ·  50 Hz','#e4eee4','start');
    s += svgText(385,139,'230 Δ / 400 Y V','#ffd08c');
    s += svgText(159,180,'P₂ 0,75 kW','#e4eee4','start');
    s += svgText(385,180,'3,1 Δ / 1,8 Y A','#ffd08c');
    s += svgText(159,221,'nₙ 1420 min⁻¹','#e4eee4','start');
    s += svgText(385,221,'cos φ 0,78','#ffd08c');
    s += svgText(159,264,'IP55','#e4eee4','start');
    s += svgText(385,264,'50 Hz · 4 polen bij dit voorbeeld','#a9d67a');
    s += svgText(380,322,'FICTIEF LESVOORBEELD · CONTROLEER ALTIJD DE ECHTE TYPEPLAAT','em-small');
    return svgWrap('0 0 760 340','Fictief typeplaatvoorbeeld van een driefasige asynchrone motor: 230 delta of 400 ster volt, 50 hertz, 0,75 kilowatt, toerental 1420 per minuut, arbeidsfactor 0,78 en IP55.',s);
  }
  const EM_TYPE_FIELDS = {
    voltage:'230 Δ / 400 Y V betekent voor dit voorbeeld: 230 V lijnspanning bij Δ of 400 V lijnspanning bij Y; de wikkelingsspanning is dan ongeveer 230 V. Controleer net, typeplaat, motor en schema samen. Dit label alleen is geen complete starterkeuze of aansluitschema.',
    frequency:'50 Hz is de nominale voedingsfrequentie waarop dit typeplaatvoorbeeld is opgegeven. Frequentie beïnvloedt de synchrone snelheid samen met het aantal polen.',
    power:'P₂ = 0,75 kW is het nominale mechanische asvermogen in dit voorbeeld. Het opgenomen elektrisch vermogen is door verliezen groter.',
    current:'3,1 A bij 230 V Δ en 1,8 A bij 400 V Y zijn illustratieve nominale lijnstromen die bij de twee plaatwaarden horen. Neem nooit waarden van een voorbeeld over voor een echte motor.',
    speed:'nₙ = 1420 min⁻¹ is het opgegeven nominale rotortoerental. Het ligt bij 50 Hz en vier polen onder nₛ = 1500 min⁻¹: de motor heeft slip.',
    cosphi:'cos φ = 0,78 is de arbeidsfactor. Hij is geen rendement; voor een echte berekening van actief elektrisch vermogen zijn ook spanning en stroom nodig.',
    ip:'IP55 is de IP-beschermingsgraad volgens de toestelmarkering. Lees de fabrikantdocumentatie voor de precieze omgevingstoepassing; IP is geen algemene veiligheidsverklaring.'
  };
  function typeFieldInfo() {
    const key = emState.typeField || 'speed';
    const label = ({voltage:'Spanning en verbinding',frequency:'Frequentie',power:'Nominaal vermogen',current:'Nominale stroom',speed:'Toerental',cosphi:'Arbeidsfactor',ip:'IP-code'})[key];
    return `<b>${label}</b>${EM_TYPE_FIELDS[key]}`;
  }

  function printCourseMarkup() {
    const chapters = [
      {title:EM_CHAPTERS[0],html:`<p>Een motor zet elektrische energie om in mechanische energie. In de motor werken stroom en magnetisch veld samen; op de rotor ontstaat draaimoment. Stroom door statorwikkelingen wekt een magnetisch veld op; stroomvoerende rotorwikkelingen in dat veld ondervinden elektromagnetische krachten. Een deel van de energie wordt warmte, geluid en wrijving. Een motor is geen generator: bij een generator is de energieomzetting in hoofdzaak omgekeerd.</p><h3>Drie aparte vragen bij motorherkenning</h3><ul><li><b>Voeding:</b> gelijkstroom, eenfasige wisselstroom, driefasige wisselstroom of een DC-bus met omvormer.</li><li><b>Constructie:</b> borstels/collector, kooirotor, rotorwikkeling of permanente magneten.</li><li><b>Werkingsprincipe:</b> kracht op stroomvoerende geleiders, inductie met slip of synchronisme met het draaiveld.</li></ul><div class="em-print-formula">P<sub>mechanisch</sub> = T · ω &nbsp; (T in N·m, ω in rad/s)</div><div class="em-print-example"><b>Voorbeeld:</b> een ventilatormotor neemt elektrische energie op; het elektromagnetische koppel draait de waaier. De ventilator verbruikt mechanisch vermogen.</div><div class="em-print-question"><b>Oefening</b>Beschrijf de energieketen van een pomp en noem twee energieverliezen.<div class="em-print-answer-lines"></div></div>`},
      {title:EM_CHAPTERS[1],html:`<p>We gebruiken één veelvoorkomend voorbeeld: een driefasige asynchrone motor met kooirotor. Niet elke elektromotor heeft deze onderdelen.</p><table class="em-print-table"><thead><tr><th>Onderdeel</th><th>Functie</th></tr></thead><tbody><tr><td>Frame en lagerschilden</td><td>Dragen/beschermen de motor; de lagerschilden ondersteunen de as.</td></tr><tr><td>Statorpakket en wikkelingen</td><td>Stilstaande gelamelleerde kern met windingen die het statorveld opwekken.</td></tr><tr><td>Rotor en as</td><td>Draaibaar deel; draagt het koppel naar de aangedreven machine over.</td></tr><tr><td>Lagers</td><td>Ondersteunen en centreren de draaiende as.</td></tr><tr><td>Ventilator en kap</td><td>Koelen de motor en schermen de ventilator af.</td></tr><tr><td>Klemmenkast</td><td>Bevat de elektrische aansluitklemmen; de aansluiting volgt plaat en schema.</td></tr></tbody></table><p>Bij dit kooirotortype zijn er geen koolborstels of collector. De rotor is niet een permanente-magneetrotor.</p><div class="em-print-question"><b>Oefening</b>Welke delen zijn stilstaand en welke draaien? Leg uit waarom een kooiankermotor geen koolborstels nodig heeft.<div class="em-print-answer-lines"></div></div>`},
      {title:EM_CHAPTERS[2],html:`<p>Een klassieke DC-motor met borstels heeft ankerwikkelingen, statorveld, een gesegmenteerde collector en koolborstels. De collectorsegmenten draaien mee met het anker; de borstels zijn stilstaand en geven stroom door.</p><p>Als een ankerwinding de neutrale stand passeert, verwisselt de collector de aansluiting van die winding. Daardoor keert de ankerstroom op het juiste moment om en blijft het elektromagnetische koppel in dezelfde draairichting werken. In werkelijkheid gebeurt de stroomomkering tijdens een korte contactzone; de schematische simulatie idealiseert dit.</p><div class="em-print-formula">F = B · I · l · sin θ &nbsp; (op één geleider in een uniform veld)</div><div class="em-print-example"><b>Voorbeeld:</b> als de collector ontbrak of niet commuteerde, zou de koppelrichting bij het passeren van de neutrale stand niet correct behouden blijven; de motor zou niet gelijkmatig doorlopen.</div><div class="em-print-question"><b>Oefening</b>Leg met de woorden collectorsegment, koolborstel en ankerstroom uit hoe de commutatie werkt.<div class="em-print-answer-lines"></div></div>`},
      {title:EM_CHAPTERS[3],html:`<p>Een eenfasige stator maakt in het ideale stilstaande model een pulserend veld langs één as. Een gewone eenfasige inductiemotor heeft daarom een geschikt startmiddel nodig, zoals een hulpwikkeling met condensator; de uitvoering hangt van het motortype af.</p><p>In een symmetrische driefasige stator zijn de drie fasestromen 120° in fase verschoven en de wikkelassen 120° elektrisch geplaatst. De vectorsom is een draaiveld. De tekening is een ideaal model.</p><div class="em-print-formula">nₛ = 120 f / P &nbsp; (f in Hz, P = totaal aantal polen, nₛ in min⁻¹)</div><p>Voor f = 50 Hz en P = 4: nₛ = 120 × 50 / 4 = 1500 min⁻¹.</p><div class="em-print-question"><b>Oefening</b>Bij 50 Hz: bereken nₛ voor 2, 6 en 8 polen.<div class="em-print-answer-lines"></div></div>`},
      {title:EM_CHAPTERS[4],html:`<p>Het statordraaiveld beweegt ten opzichte van de rotor en induceert daarin spanning en stroom. De interactie van die rotorstromen met het veld levert koppel. Een inductiemotor heeft dus slip nodig om in normaal motorbedrijf rotorstromen op te wekken.</p><div class="em-print-formula">s = (nₛ − nᵣ) / nₛ &nbsp; ; &nbsp; s% = s × 100%</div><p>nₛ is de synchrone veldsnelheid; nᵣ is de werkelijke rotorsnelheid. Bij toenemende belasting neemt de slip normaal toe en daalt nᵣ iets. Dit is geen exacte motorcurve; het typeplaatje en de fabrikantgegevens zijn leidend.</p><div class="em-print-example"><b>Voorbeeld:</b> nₛ = 1500 min⁻¹, nᵣ = 1420 min⁻¹. Slip = (1500 − 1420) / 1500 = 0,0533 = 5,33%.</div><div class="em-print-question"><b>Oefening</b>Een vierpolige motor op 50 Hz draait 1440 min⁻¹. Bereken nₛ en de slip als percentage.<div class="em-print-answer-lines"></div></div>`},
      {title:EM_CHAPTERS[5],html:`<p>De kooirotor bestaat uit staven in de gelamelleerde rotorijzerkern. Kortsluitringen verbinden de uiteinden van de staven en sluiten de kooi. Het roterende statorveld induceert rotorstromen; hun interactie met het veld ontwikkelt koppel.</p><div class="em-print-formula">fᵣ = s · f₁ &nbsp; (rotorfrequentie tijdens normale inductiewerking)</div><p>Bij stilstand is s = 1 en fᵣ ≈ f₁; dicht bij synchrone snelheid is fᵣ veel lager. Bij s = 0 is er in het ideale model geen relatieve beweging, geen rotorinductie en geen inductiekoppel.</p><div class="em-print-question"><b>Oefening</b>Bereken fᵣ bij f₁ = 50 Hz en s = 4%. Beschrijf het pad van de geïnduceerde stroom door staven en ringen.<div class="em-print-answer-lines"></div></div>`},
      {title:EM_CHAPTERS[6],html:`<p>Een synchrone rotor heeft een magnetisch veld door permanente magneten of door een bekrachtigde rotorwikkeling. In normaal bedrijf vergrendelt het rotorveld met het statordraaiveld. Daarom draait de rotor op nₛ.</p><table class="em-print-table"><thead><tr><th>Kenmerk</th><th>Synchrone motor</th><th>Asynchrone motor</th></tr></thead><tbody><tr><td>Rotor</td><td>PM-rotor of bekrachtigde rotorwikkeling</td><td>Bij kooirotor: staven en kortsluitringen</td></tr><tr><td>Koppel</td><td>Rotorveld volgt het statordraaiveld</td><td>Rotorstromen ontstaan door inductie en slip</td></tr><tr><td>Toerental</td><td>nᵣ = nₛ in normaal bedrijf</td><td>nᵣ < nₛ bij motorgebruik onder belasting</td></tr></tbody></table><p>Synchroonmotoren kunnen bij te grote belasting uit synchronisme raken. De soort rotor en aandrijving bepalen de uitvoering.</p><div class="em-print-question"><b>Oefening</b>Leg uit waarom een kooirotor van een asynchrone motor niet hetzelfde is als de permanente-magneetrotor van een synchrone motor.<div class="em-print-answer-lines"></div></div>`},
      {title:EM_CHAPTERS[7],html:`<p>BLDC betekent brushless DC: een gelijkspanningsbron voedt een elektronische omvormer, die de statorfasen op basis van rotorpositie schakelt. Een permanente-magneetrotor volgt het door de stator gemaakte veld.</p><p>Bij een veelgebruikte zesstapscommutatie loopt stroom tussen twee fasen terwijl een derde fase tijdelijk niet wordt bekrachtigd. Hall-sensoren kunnen logische positiebits leveren aan de regelaar; die bits zijn geen motorfasestroom. Hall-volgorde en aansluiting hangen af van motor en controller.</p><p>De naam betekent niet dat er tijdens bedrijf uitsluitend een constant magnetisch veld aanwezig is. Fase­stromen, statorveld en rotorpositie veranderen tijdens het draaien.</p><div class="em-print-question"><b>Oefening</b>Onderscheid de DC-bus, de Hall-signalen en de geschakelde fase-stromen.<div class="em-print-answer-lines"></div></div>`},
      {title:EM_CHAPTERS[8],html:`<table class="em-print-table"><thead><tr><th>Motortype</th><th>Voeding</th><th>Constructie / principe</th><th>Commutatie</th></tr></thead><tbody><tr><td>Borstel-DC</td><td>DC</td><td>Ankerwikkeling; Lorentzkracht</td><td>Borstels en collector</td></tr><tr><td>Universeel</td><td>AC of DC</td><td>Serieschakeling veld en anker</td><td>Borstels en collector</td></tr><tr><td>Eenfasig inductie</td><td>1~ AC</td><td>Inductie; doorgaans startvoorziening</td><td>Geen collector</td></tr><tr><td>3-fase kooianker</td><td>3~ AC</td><td>Inductie en slip; kooirotor</td><td>Geen collector</td></tr><tr><td>Synchroon PM / bekrachtigd</td><td>AC, vaak omvormer</td><td>Rotorveld volgt statordraaiveld</td><td>Afhankelijk van motortype/aandrijving</td></tr><tr><td>BLDC</td><td>DC-bus + omvormer</td><td>PM-rotor; geschakelde statorfasen</td><td>Elektronisch</td></tr></tbody></table><p>Gebruik meerdere kenmerken samen om een motor te identificeren; “AC” of “DC” alleen is onvoldoende.</p><div class="em-print-question"><b>Oefening</b>Classificeer een motor met DC-bus, Hall-sensoren, permanente-magneetrotor en elektronische fasecommutatie.<div class="em-print-answer-lines"></div></div>`},
      {title:EM_CHAPTERS[9],html:`<p>Lees het volledige typeplaatje: faseaanduiding, spanningen, frequentie, stroom, uitgangsvermogen, toerental, arbeidsfactor, beschermingsgraad en eventuele verbindingssymbolen. Het voorbeeld op het scherm is fictief; neem geen waarde over naar een echte aansluiting.</p><div class="em-print-formula">nₛ = 120 f / P &nbsp; ; &nbsp; s = (nₛ − nᵣ) / nₛ</div><div class="em-print-example"><b>Voorbeeld · f = 50 Hz, P = 4, nᵣ = 1420 min⁻¹</b><br>nₛ = 120 × 50 / 4 = 1500 min⁻¹.<br>s = (1500 − 1420) / 1500 = 0,0533 = 5,33%.</div><p><b>Link met motorschakelingen:</b> typeplaat en motorconstructie bepalen mee welke starter, beveiliging en regelaar verder onderzocht worden. Volg het schema en bespreek toestelkeuze met de leerkracht. M16 behandelt componenten en motorschakelingen; deze theorie is geen aansluitinstructie.</p><div class="em-print-question"><b>Oefening</b>Een 6-polige motor op 50 Hz draait 960 min⁻¹. Bereken nₛ en slip. Is de motor synchroon of asynchroon?<div class="em-print-answer-lines"></div></div><div class="em-print-safety"><b>Veiligheidsgrens:</b> open, bedraad, meet of test geen echte motor zonder opdracht, toestemming, geschikte veilige opstelling en begeleiding. Een simulatie of berekening bewijst geen praktische bekwaamheid.</div>`}
    ];
    const answers = `<section class="em-print-chapter"><h2>Zelfcontrole · kernantwoorden</h2><ol><li>Elektrische → magnetische interactie → mechanisch; verliezen zijn o.a. warmte, wrijving en geluid.</li><li>Stator en frame staan stil; rotor, as en ventilator draaien. Kooirotor heeft kortgesloten rotorstaafkring en geen commutator.</li><li>De collector wisselt nabij de neutrale stand de aansluiting van de ankerwikkeling, zodat de ankerstroom omkeert en het koppel in dezelfde draairichting blijft.</li><li>2 polen: 3000 min⁻¹; 6 polen: 1000 min⁻¹; 8 polen: 750 min⁻¹.</li><li>nₛ = 1500 min⁻¹; s = (1500−1440)/1500 = 0,04 = 4%.</li><li>fᵣ = 0,04 × 50 = 2 Hz. De stroom loopt via de rotorstaaf en keert via de kortsluitringen terug door andere staven.</li><li>Een kooirotor bevat geen permanente magneet; rotorstromen worden door slip geïnduceerd. Een PM-synchrone rotor heeft een eigen magnetisch veld.</li><li>DC-bus = energievoeding; Hall-bits = logische rotorpositiesignalen; fase-stroom = vermogenstroom door motorwikkelingen.</li><li>BLDC. Voeding, constructie en commutatie zijn verschillende kenmerken.</li><li>nₛ = 120×50/6 = 1000 min⁻¹; s = (1000−960)/1000 = 4%; asynchroon.</li></ol><p class="em-print-footer">Kernformules: nₛ = 120 f/P; s = (nₛ−nᵣ)/nₛ; fᵣ = s f₁. Eenheden: f in Hz, P = totaal aantal polen, n in min⁻¹, slip als verhouding of procent.</p></section>`;
    return `<header class="em-print-cover"><span class="em-print-brand">TSmartLabs · Module 31</span><h1>Elektromotoren:<br>opbouw, soorten en werking</h1><p>Afdrukbare cursus · derde graad Elektrische Installaties · arbeidsmarktfinaliteit</p><div class="em-print-meta">Naam: ____________________________________ &nbsp;&nbsp; Klas: ______________ &nbsp;&nbsp; Datum: ______________<br><br>Werk de hoofdstukken in volgorde door. De digitale interactieve modellen blijven beschikbaar in de online module.</div></header>${chapters.map((chapter,index)=>`<section class="em-print-chapter"><h2>${String(index+1).padStart(2,'0')} · ${chapter.title}</h2>${chapter.html}<p class="em-print-footer">Voorspel eerst · noteer je redenering · controleer met de kernantwoorden achteraan.</p></section>`).join('')}${answers}`;
  }

  const EM_PAGES = [
    () => standard(0,
      'Een ventilator wordt ingeschakeld. De voedingsbron levert elektrische energie; de motor laat de waaier draaien en geeft ook warmte en geluid af.',
      'Welke energievorm komt uit de motoras? En zijn “driefasige voeding”, “kooirotor” en “inductiemotor” drie namen voor hetzelfde kenmerk?',
      `<section class="em-panel"><h3 class="em-section-title">Van elektrische energie naar beweging</h3>
        <div class="em-lab"><div class="em-lab-head"><div><span class="em-lab-kicker">ENERGIEKETEN · CONCEPTUEEL MODEL</span><h3>Wat gebeurt er in een motor?</h3><p>Volg de route van voeding naar as. Het magnetisch veld koppelt de elektrische en mechanische werking.</p></div><span class="em-tag">2D-doorsnede</span></div><div class="em-lab-body"><div class="em-svg-wrap">${energySvg()}</div><p class="em-lab-note">Geen enkel motorprincipe haalt 100% rendement: een deel van de opgenomen energie wordt warmte, wrijving en geluid.</p></div></div>
        <div class="em-grid-3">
          <article class="em-card em-card--copper"><span class="em-eyebrow">1 · VOEDING</span><h3>Waar komt de stroom vandaan?</h3><p>Bijvoorbeeld DC, eenfasige AC, driefasige AC of een DC-bus met een elektronische omvormer.</p></article>
          <article class="em-card em-card--teal"><span class="em-eyebrow">2 · CONSTRUCTIE</span><h3>Hoe is de motor gebouwd?</h3><p>Bijvoorbeeld borstels en collector, kooirotor, rotorwikkeling of permanente magneten.</p></article>
          <article class="em-card em-card--violet"><span class="em-eyebrow">3 · WERKING</span><h3>Hoe ontstaat het koppel?</h3><p>Bijvoorbeeld Lorentzkracht, inductie met slip of een rotorveld dat synchroon met het statorveld draait.</p></article>
        </div>
        <div class="em-formula"><span class="em-formula-label">Vermogen op de as</span><div class="em-formula-main">P<sub>m</sub> = T · ω</div><p class="em-formula-note">T is koppel in N·m; ω is hoeksnelheid in rad/s. De motor zet geen energie bij: elektrisch opgenomen vermogen is groter dan het nuttige asvermogen door verliezen.</p></div>
        <div class="em-grid-2"><article class="em-card em-card--teal"><span class="em-eyebrow">MAGNETISME</span><h3>Statorstroom maakt een veld</h3><p>Stroom door statorwikkelingen wekt een magnetisch veld op. Bij een elektromagneet lopen veldlijnen buiten de magneet van noord- naar zuidpool; in de gesloten magnetische kring lopen ze terug. Wisselstromen kunnen de veldsterkte en -richting laten veranderen.</p></article><article class="em-card em-card--violet"><span class="em-eyebrow">ELEKTROMAGNETISCHE KRACHT</span><h3>Veldinteractie levert koppel</h3><p>Een stroomvoerende rotorwikkeling in een magnetisch veld ondervindt krachten op haar geleiders. Aan verschillende zijden van de rotor werken die krachten in tegengestelde richting en vormen samen een draaimoment. De precieze stroom- en veldrichting bepaalt de draairichting.</p></article></div>
        ${example('PRAKTIJKVOORBEELD','Een pomp verplaatst water.','De elektromotor levert koppel aan de pomp-as. De waaier brengt het water in beweging; lagerwrijving, koper- en ijzerverliezen warmen het systeem op.')}
        <h3 class="em-section-title">Zelftest · maak onderscheid tussen de drie kenmerken</h3>
        ${quiz('Een motor krijgt driefasige AC, heeft een kooirotor en ontwikkelt koppel door inductie. Wat beschrijven die woorden?',[
          {id:'a',text:'Alle drie de voedingssoort.'},{id:'b',text:'Voeding · constructie · werkingsprincipe.'},{id:'c',text:'Alle drie het rotorontwerp.'}
        ],'b','“Driefasige AC” beschrijft de voeding; “kooirotor” de constructie; “inductie” het werkingsprincipe.')}
        ${callout('Voorkennis', 'Magnetische polen, veldlijnen en de kracht op een stroomvoerende geleider sluiten aan bij <a href="elektromagnetisme.html">M13 · Elektromagnetisme</a> en <a href="elektrodynamica.html">M14 · Elektrodynamische krachten</a>.')}
      </section>`),

    () => standard(1,
      'Een technicus onderzoekt waarom een motor trilt of warm wordt. Hij moet de vaste delen, draaiende delen en luchtkoeling uit elkaar kunnen houden voordat hij een oorzaak bespreekt.',
      'Welke onderdelen bewegen mee met de as? Heeft elke elektromotor een collector en koolborstels?',
      `<section class="em-panel"><h3 class="em-section-title">Virtuele motorwerkplaats · één herkenbaar motortype</h3>
        <p>De atlas toont een <strong>driefasige asynchrone kooiankermotor</strong> als een origineel, interactief 3D-model met afzonderlijke behuizing, statorlamellen, windingen, rotor, kooi, lagers, schilden, ventilator, kap en bevestigingsdelen. De onderdelen zijn procedureel opgebouwd voor deze les; er wordt geen extern motormodel ingeladen. Selecteer een genummerd onderdeel om het in het model en de functiebeschrijving te herkennen.</p>
        <div class="em-lab em-motor-atlas" id="emMotorAtlas"><div class="em-lab-head"><div><span class="em-lab-kicker">INTERACTIEVE MOTORATLAS · MODULE 31</span><h3>Onderzoek de kooiankermotor</h3><p>Draai het ruimtelijke model, haal de losse componenten uit elkaar, bekijk de doorsnede en bouw de motor digitaal stap voor stap op.</p></div><div class="em-atlas-head-actions"><span class="em-tag">3D · LOKAAL MODEL</span><button type="button" class="em-atlas-fullscreen-button" data-em-action="workshopFullscreen" aria-pressed="false" aria-label="Motorwerkplaats op volledig scherm openen">⛶ Volledig scherm</button></div></div>
          <div class="em-lab-body">
            <div class="em-lab-grid em-atlas-layout">
              <div class="em-atlas-main"><div class="em-atlas-stage" id="emMotorDiagram" role="region" aria-label="Interactieve 3D-motoratlas. Sleep om de motor te draaien; kies een genummerd onderdeel of gebruik de onderdelenlijst."><canvas id="emMotorCanvas" role="img" aria-label="Origineel draaibaar 3D-model van een driefasige kooiankermotor met afzonderlijke componenten.">Een interactieve 3D-weergave van een kooiankermotor. Gebruik de onderdelenlijst en bediening om de motor te onderzoeken.</canvas><div class="em-atlas-overlay em-atlas-overlay--top"><span>3~ INDUCTIEMOTOR</span><span>AFZONDERLIJKE 3D-COMPONENTEN</span></div><div class="em-atlas-overlay em-atlas-overlay--bottom"><span>3D-MODEL · 360°</span><span>SLEEP OM TE DRAAIEN</span></div></div>
                <div class="em-atlas-hint"><span aria-hidden="true">↻</span><span><b>Bediening:</b> sleep om rond te kijken · gebruik het muiswiel of de zoomschuif om in te zoomen · klik op een genummerd onderdeel of op de onderdelenlijst.</span></div>
                <div class="em-controls em-atlas-modes" aria-label="Weergavemodus">${optionButtons([{value:'assembly',label:'Samenstelling'},{value:'cross',label:'Doorsnede'},{value:'explode',label:'Explosietekening'},{value:'build',label:'Montage'}],'workshopMode',emState.workshopMode)}</div>
                <div class="em-controls em-atlas-actions"><button type="button" data-em-action="workshopXray" aria-pressed="${String(emState.workshopXray)}">X-ray: ${emState.workshopXray?'aan':'uit'}</button><button type="button" data-em-action="workshopToggle" aria-pressed="${String(emState.workshopRunning)}">${emState.workshopRunning?'Ⅱ Pauzeer rotor':'▶ Start rotor'}</button><button type="button" data-em-action="workshopLabels" aria-pressed="${String(emState.workshopLabels)}">Labels: ${emState.workshopLabels?'aan':'uit'}</button><button type="button" data-em-action="workshopResetView">Herstel camera</button></div>
                <p class="em-fullscreen-status" id="emFullscreenStatus" aria-live="polite"></p>
                <div class="em-controls em-atlas-sliders">${rangeControl('Rotorbeweging · animatie','workshopSpeed',0,100,1,emState.workshopSpeed,'%')}${rangeControl('Explosieafstand','workshopExplode',0,100,1,emState.workshopExplode,'%')}${rangeControl('Snijvlak','workshopCut',0,100,1,emState.workshopCut,'%')}${rangeControl('Camera-zoom','workshopZoom',.65,1.55,.05,emState.workshopZoom,'×')}</div>
                <div class="em-controls em-atlas-build-controls" id="emWorkshopControls" ${emState.workshopMode!=='build'?'hidden':''}><button type="button" data-em-action="workshopReset">Opnieuw opbouwen</button><button type="button" data-em-action="workshopNext" ${emState.workshopStep>=4?'disabled':''}>Volgende montagestap →</button><span class="em-readout" id="emWorkshopStep"></span></div>
                <div class="em-readout em-atlas-readout" id="emWorkshopReadout" aria-live="polite"></div>
              </div>
              <aside class="em-atlas-parts"><div class="em-atlas-parts-head"><span class="em-lab-kicker">ONDERDELEN / 13</span><p>Kies een onderdeel om de functie te bekijken.</p></div><div class="em-part-list" role="group" aria-label="Selecteer een motoronderdeel">${EM_PART_IDS.map((id,index)=>`<button type="button" data-em-action="motorPart" data-em-value="${id}" aria-pressed="${String(emState.motorPart===id)}"><span class="em-part-number" aria-hidden="true">${index+1}</span><span>${EM_PARTS[id][0]}</span></button>`).join('')}</div><div class="em-part-info" id="emPartInfo" aria-live="polite"><b>${EM_PARTS[emState.motorPart][0]}</b>${EM_PARTS[emState.motorPart][1]}</div><div class="em-atlas-key"><span><i class="em-key-copper"></i> Wikkelingen</span><span><i class="em-key-green"></i> Stator / frame</span><span><i class="em-key-metal"></i> Rotor / as</span></div></aside>
            </div>
            <p class="em-lab-note">Het model toont één gesloten lagerschild. De as loopt door het hart van rotor en lagers, steekt aan die schildzijde uit en draagt daar één goudkleurige spie. Aan de ventilatorzijde loopt dezelfde as zonder spie tot in de ventilatorhub en steekt ze niet voorbij de ventilator. De spie is een visueel hulpmiddel, geen universeel motoronderdeel. De geometrie is schematisch en niet op schaal; dit is geen montage-, demontage- of onderhoudsinstructie. Open of bedien een echte motor alleen spanningsloos, volgens de opdracht en onder begeleiding.</p>
          </div>
        </div>
        <div class="em-grid-2"><article class="em-card"><h3>Wat blijft staan?</h3><p>Frame, stator, statorwikkelingen en klemmenkast zijn stilstaand. De statorwikkelingen wekken het veld op.</p></article><article class="em-card em-card--copper"><h3>Wat draait?</h3><p>Rotor en as draaien in de lagers. De ventilator kan met de as meedraaien; de uitvoering verschilt per motor.</p></article></div>
        ${example('ONDERDELEN VOLGEN','Stator → luchtspleet → rotor → as.','De stator staat stil. In deze kooiankermotor draaien de rotor en as; het koppel gaat via de as naar de last. De lagers houden de rotor gecentreerd.')}
        ${quiz('Welke uitspraak past bij de getoonde kooiankermotor?',[
          {id:'a',text:'De rotor heeft koolborstels die stroom naar de kooi voeren.'},{id:'b',text:'De stator staat stil; rotor en as draaien, en de kooi heeft geen collector.'},{id:'c',text:'De stator draait mee met de as.'}
        ],'b','De getoonde rotor is een kooirotor. De rotorstromen worden door inductie opgewekt; er zijn geen borstels of collector nodig.')}
      </section>`),

    () => standard(2,
      'In een kleine borstel-DC-aandrijving blijft de belasting draaien wanneer de ankerwinding de noord-zuidas passeert. De stroomrichting in de winding moet daarvoor op het juiste moment veranderen.',
      'Wat zou er met het koppel gebeuren als de stroomrichting in de ankerwinding nooit omkeerde?',
      `<section class="em-panel"><h3 class="em-section-title">Collector in actie · volg de rotorhoek</h3>
        <div class="em-lab"><div class="em-lab-head"><div><span class="em-lab-kicker">BORSTEL-DC-MOTOR · IDEALE COMMUTATIE</span><h3>Stroom omkeren, draairichting behouden</h3><p>Schuif de winding door een omwenteling. De collectorsegmenten draaien mee; de borstels staan stil.</p></div><span class="em-tag">⊙ / ⊗ = stroomrichting</span></div>
          <div class="em-lab-body"><div class="em-svg-wrap" id="emDcGraphic">${dcSvg(emState.dcAngle,emState.dcOn,emState.dcReverse)}</div>
            <div class="em-controls">${rangeControl('Rotorhoek θ','dcAngle',0,359,1,emState.dcAngle,'°')}<button type="button" data-em-action="dcStep">+ 15° draaien</button><button type="button" data-em-action="dcPower" aria-pressed="${String(emState.dcOn)}">Voeding ${emState.dcOn?'aan':'uit'}</button><button type="button" data-em-action="dcReverse" aria-pressed="${String(emState.dcReverse)}">Keer voedingsrichting om</button></div>
            <div class="em-readout" id="emDcReadout"></div><p class="em-lab-note">Idealisatie: de ankerstroom keert om wanneer de winding de neutrale stand passeert. In een echte collector gebeurt dat tijdens een korte borstel-contactzone; vonkvorming, inductie en weerstand zijn niet gemodelleerd.</p>
          </div>
        </div>
        <div class="em-grid-2"><article class="em-card em-card--copper"><span class="em-eyebrow">MECHANISCH CONTACT</span><h3>Borstel + collector</h3><p>De koolborstel raakt de draaiende, geïsoleerde collectorsegmenten. De contacten voeren de ankerstroom over en wisselen de aansluiting van de winding.</p></article><article class="em-card em-card--teal"><span class="em-eyebrow">GEEN LOGISCHE STUURSIGNALEN</span><h3>Stroom door de winding</h3><p>De commutator schakelt de vermogensstroom mechanisch. Dit is niet hetzelfde als een Hall-sensorbit of een PLC-signaal.</p></article></div>
        ${formula('Kracht op een rechte stroomvoerende geleider','F = B · I · l · sin θ','In een borstelmotor werken krachten op de ankergeleiders; samen leveren ze koppel. Zie ook M14 voor de Lorentzkracht.')}
        ${example('VOORBEELD','Zonder juiste commutatie geen gelijkgericht motorkoppel.','Wanneer de winding door de neutrale stand gaat, verwisselt de collector de polariteit over die winding. Daardoor blijft het gemiddelde koppel in dezelfde draairichting werken.')}
        ${quiz('Wat doet de gesegmenteerde collector in een borstel-DC-motor?',[
          {id:'a',text:'Hij meet de rotorsnelheid en geeft een digitaal Hall-signaal.'},{id:'b',text:'Hij keert via de borstels de ankerstroom om op de juiste rotorpositie.'},{id:'c',text:'Hij sluit de rotorstaafjes aan op twee kortsluitringen.'}
        ],'b','De collector met de borstels vormt mechanische commutatie. Hall-signalen en rotorstaafjes horen bij andere constructies.')}
      </section>`),

    () => standard(3,
      'Een werkplaats heeft een eenfasige ventilator en een driefasige pomp. De leerlingen willen voorspellen welk statorveld de voeding opwekt en waarom een startvoorziening soms nodig is.',
      'Als de drie fasestromen even groot zijn maar 120° in fase verschoven, blijft het resulterende veld stil of draait het?',
      `<section class="em-panel"><h3 class="em-section-title">Statorvelden vergelijken · verander de elektrische hoek</h3>
        <div class="em-lab"><div class="em-lab-head"><div><span class="em-lab-kicker">1 FASE / 3 FASEN · VECTORSOM</span><h3>Van wisselstroom naar veld</h3><p>Verander θ en volg de momentane fasestromen en de vectorsom van hun magnetische velden.</p></div><span class="em-tag">Ideaal 2-polig model</span></div>
          <div class="em-lab-body"><div class="em-svg-wrap" id="emPhaseGraphic">${phaseSvg(emState.phaseAngle,emState.phaseMode)}</div>
            <div class="em-controls">${optionButtons([{value:'three',label:'Driefasig'},{value:'single',label:'Eenfasig'}],'phaseMode',emState.phaseMode)}${rangeControl('Elektrische hoek θ','phaseAngle',0,359,1,emState.phaseAngle,'°')}<button type="button" data-em-action="phaseStep">Volgende 30° →</button></div>
            <div class="em-readout" id="emPhaseReadout"></div>
            <p class="em-lab-note">De statorassen en 120° faseverdeling zijn als een vereenvoudigd, symmetrisch model getekend. De wisselende veldvector is geen opname van een specifieke echte motor.</p>
          </div>
        </div>
        <div class="em-grid-2"><article class="em-card em-card--teal"><span class="em-eyebrow">DRIE FASEN</span><h3>Een roterend veld</h3><p>De fasestromen zijn sinusvormig en 120° in fase verschoven. De statorwikkelingen liggen 120° elektrisch uit elkaar. In het ideale gebalanceerde model draait de vectorsom met vrijwel constante grootte.</p></article><article class="em-card em-card--copper"><span class="em-eyebrow">ÉÉN FASE</span><h3>Een pulserend veld</h3><p>Een ideale eenfasige winding maakt een veld dat langs één as sterker en zwakker wordt en van richting omkeert. Een eenfasige inductiemotor heeft daardoor in het ideale stilstaande model geen startkoppel in een voorkeursrichting; een geschikt startmiddel is nodig. Vaak is dat een hulpwikkeling met condensator, afhankelijk van het motortype.</p></article></div>
        ${formula('Synchrone veldsnelheid','nₛ = 120 f / P','f in Hz; P is het totale aantal polen; nₛ in min⁻¹ (omwentelingen per minuut). Meer polen bij dezelfde frequentie geven een lagere synchrone snelheid.')}
        ${example('REKENVOORBEELD','50 Hz en 4 polen → nₛ = 1500 min⁻¹.','nₛ = 120 × 50 / 4 = 6000 / 4 = 1500 min⁻¹. De formule geeft de snelheid van het draaiveld, niet automatisch de rotorsnelheid van een inductiemotor.')}
        ${quiz('Wat ontstaat in het ideale symmetrische model bij drie fasen die 120° verschoven zijn?',[
          {id:'a',text:'Een draaiveld in de stator.'},{id:'b',text:'Een blijvend stilstaand veld zonder tijdsverandering.'},{id:'c',text:'Een veld alleen wanneer er permanente magneten in de rotor zitten.'}
        ],'a','De fasestromen veranderen in tijd en zijn ruimtelijk verdeeld. Hun vectorsom vormt een roterend statorveld; een permanente-magneetrotor is daarvoor niet nodig.')}
      </section>`),

    () => standard(4,
      'Een transportbandmotor draait licht belast bijna op zijn nominale snelheid. Wanneer de band meer materiaal vervoert, moet de motor meer koppel leveren.',
      'Blijft bij een inductiemotor de rotorsnelheid exact gelijk aan de snelheid van het statordraaiveld wanneer hij koppel levert?',
      `<section class="em-panel"><h3 class="em-section-title">Slipregeling · verander de belasting</h3>
        <div class="em-lab"><div class="em-lab-head"><div><span class="em-lab-kicker">INDUCTIEMOTOR · KWALITATIEF REKENMODEL</span><h3>Rotor volgt het draaiveld met een klein snelheidsverschil</h3><p>Verander belasting, frequentie en pooltal. De weergegeven slip benadert normaal motorbedrijf en is geen motorspecifieke curve.</p></div><span class="em-tag">nᵣ &lt; nₛ bij motorgebruik</span></div>
          <div class="em-lab-body"><div class="em-svg-wrap" id="emSlipGraphic"></div>
            <div class="em-controls">${rangeControl('Belasting t.o.v. nominale last','slipLoad',0,100,1,emState.slipLoad,'%')}${rangeControl('Voedingsfrequentie f','slipFreq',20,60,1,emState.slipFreq,' Hz')}${emSelect('Totaal aantal polen P','slipPoles',[2,4,6,8],emState.slipPoles)}</div>
            <div class="em-readout" id="emSlipReadout"></div>
            <p class="em-lab-note">Schatting: slip loopt in dit lesmodel van 0,4% nullast tot 5,3% bij 100% ingestelde belasting. Werkelijke slip hangt af van motor, spanning, temperatuur, frequentie en last. Overbelasting en aanloop zijn niet gemodelleerd.</p>
          </div>
        </div>
        ${formula('Slip als verhouding of percentage','s = (nₛ − nᵣ) / nₛ &nbsp; ; &nbsp; s% = s × 100%','nₛ is de synchrone snelheid van het statorveld; nᵣ is het gemeten of opgegeven rotortoerental.')}
        <div class="em-grid-2"><article class="em-card em-card--copper"><h3>Waarom is slip nodig?</h3><p>Bij nᵣ = nₛ is er in het ideaal geen relatieve beweging tussen draaiveld en rotor. Er wordt geen rotor-EMK en rotorstroom opgewekt; dan levert de inductiemotor geen inductiekoppel.</p></article><article class="em-card em-card--teal"><h3>Wat doet belasting?</h3><p>Meer last vraagt meer koppel. Binnen het normale stabiele werkgebied neemt slip toe, zodat nᵣ iets daalt en de rotorstromen toenemen.</p></article></div>
        ${example('VOORBEELD MET TYPEPLAAT','nₛ = 1500 min⁻¹ en nᵣ = 1420 min⁻¹.','s = (1500 − 1420) / 1500 = 80/1500 = 0,0533 = 5,33%. Het verschil is 80 min⁻¹; dat is geen energieverliespercentage.')}
        ${quiz('De belasting van een draaiende kooiankermotor neemt toe, maar de motor blijft binnen zijn normale werkgebied. Wat gebeurt er typisch?',[
          {id:'a',text:'De slip neemt toe en de rotorsnelheid daalt iets.'},{id:'b',text:'De slip wordt precies nul.'},{id:'c',text:'Het statordraaiveld stopt met draaien.'}
        ],'a','Meer koppel vraagt meer relatieve beweging tussen statorveld en rotor. Slip en geïnduceerde rotorstromen nemen toe; de rotorsnelheid daalt doorgaans licht.')}
      </section>`),

    () => standard(5,
      'Een monteur ziet in een doorsnede staven in de rotor en vraagt zich af hoe er stroom kan lopen zonder borstels of aangesloten rotorleiding.',
      'Wat verbindt de rotorstaafjes aan de uiteinden? En wat gebeurt er met de inductie als er geen snelheidsverschil meer is?',
      `<section class="em-panel"><h3 class="em-section-title">Kooirotor · inductie, gesloten kring en koppel</h3>
        <div class="em-lab"><div class="em-lab-head"><div><span class="em-lab-kicker">INTERACTIEVE KOOIROTOR · SCHEMATISCHE STROOMRICHTING</span><h3>Staven + kortsluitringen = gesloten rotor-kooi</h3><p>Verander de slip en selecteer onderdelen om te zien hoe dit motortype werkt.</p></div><span class="em-tag">Geen permanente magneten</span></div>
          <div class="em-lab-body"><div class="em-svg-wrap" id="emCageGraphic">${cageSvg(emState.cageSlip,emState.cageFreq,emState.cagePart)}</div>
            <div class="em-controls">${rangeControl('Slip s','cageSlip',0,8,0.1,emState.cageSlip,'%')}${rangeControl('Statorfrequentie f₁','cageFreq',20,60,1,emState.cageFreq,' Hz')}</div>
            <div class="em-part-list em-cage-parts">${Object.keys(CAGE_PARTS).map((id,index)=>`<button type="button" data-em-action="cagePart" data-em-value="${id}" aria-pressed="${String(emState.cagePart===id)}"><span class="em-part-number" aria-hidden="true">${index+1}</span><span>${CAGE_PARTS[id][0]}</span></button>`).join('')}</div>
            <div class="em-part-info" id="emCageInfo"><b>${CAGE_PARTS[emState.cagePart][0]}</b>${CAGE_PARTS[emState.cagePart][1]}</div>
            <div class="em-readout" id="emCageReadout"></div>
            <p class="em-lab-note">De puntjes en kruisjes zijn een schematisch momentbeeld van geïnduceerde stroomrichting; ze modelleren geen specifieke motor of exacte stroomverdeling.</p>
          </div>
        </div>
        ${formula('Rotorfrequentie bij inductie','fᵣ = s · f₁','fᵣ is de rotorfrequentie, f₁ de statorfrequentie en s de slip als verhouding. Gebruik s = 0,04 voor 4%, niet 4.')}
        <div class="em-grid-2"><article class="em-card"><h3>Geen rotorvoeding via borstels</h3><p>Het draaiveld induceert spanning in de rotorstaafjes. De kortsluitringen sluiten de stroomkring; rotorstromen zijn dus geen Hall-signaal en geen rechtstreeks op de rotor aangesloten netvoeding.</p></article><article class="em-card em-card--copper"><h3>Van stroom naar koppel</h3><p>De rotorstromen in het statorveld ondervinden elektromagnetische krachten. Samen leveren die een draaimoment in de richting van het draaiveld.</p></article></div>
        ${example('KORT REKENVOORBEELD','s = 4% en f₁ = 50 Hz → fᵣ = 2 Hz.','Zet eerst het percentage om naar de verhouding: s = 0,04. Dan is fᵣ = 0,04 × 50 = 2 Hz.')}
        ${quiz('In het ideale inductiemodel draait de rotor exact met het statordraaiveld mee. Wat volgt?',[
          {id:'a',text:'Slip is nul; er is geen rotorinductie en geen inductiekoppel.'},{id:'b',text:'De kortsluitringen maken de rotor tot een permanente magneet.'},{id:'c',text:'De rotorfrequentie is hoger dan de netfrequentie.'}
        ],'a','Bij nul slip ontbreekt de relatieve beweging die rotor-EMK opwekt. Zonder geïnduceerde rotorstromen ontstaat geen inductiekoppel.')}
      </section>`),

    () => standard(6,
      'Een machinebouwer vergelijkt twee aandrijvingen voor dezelfde taak. De ene gebruikt een rotorveld dat aan het statordraaiveld gekoppeld is; de andere is een kooiankermotor.',
      'Welke rotor draait bij normaal bedrijf exact op de synchrone snelheid? Wat is anders aan de kooirotor?',
      `<section class="em-panel"><h3 class="em-section-title">Synchroon of asynchroon? · vergelijk de snelheidsmeters</h3>
        <div class="em-lab"><div class="em-lab-head"><div><span class="em-lab-kicker">SYNCHROON VERSUS ASYNCHROON</span><h3>Zelfde statordraaiveld, ander rotorprincipe</h3><p>Stel frequentie, polen en slip in. De synchrone rotor is magnetisch gekoppeld; de kooirotor heeft slip nodig.</p></div><span class="em-tag">Snelheden in min⁻¹</span></div>
          <div class="em-lab-body"><div class="em-svg-wrap" id="emSyncGraphic"></div>
            <div class="em-controls">${rangeControl('Frequentie f','syncFreq',20,60,1,emState.syncFreq,' Hz')}${emSelect('Totaal aantal polen P','syncPoles',[2,4,6,8],emState.syncPoles)}${rangeControl('Slip kooiankermotor','syncSlip',0.5,10,0.1,emState.syncSlip,'%')}</div>
            <div class="em-readout" id="emSyncReadout"></div>
          </div>
        </div>
        <div class="em-grid-2"><article class="em-card em-card--teal"><span class="em-eyebrow">SYNCHRONE MOTOR</span><h3>Rotorveld volgt het draaiveld</h3><p>Het rotorveld komt van permanente magneten of een bekrachtigde rotorwikkeling. In normaal bedrijf is nᵣ = nₛ. Bij een te hoge belasting kan de motor uit synchronisme raken.</p></article><article class="em-card em-card--copper"><span class="em-eyebrow">ASYNCHRONE INDUCTIEMOTOR</span><h3>Rotorstroom door inductie</h3><p>De rotorstromen ontstaan door slip. Bij motorgebruik onder belasting is nᵣ lager dan nₛ. Een kooirotor is geen rotor met permanente magneten.</p></article></div>
        ${formula('Snelheid van het draaiveld','nₛ = 120 f / P','P betekent het totaal aantal polen (bijvoorbeeld 4 polen), niet het aantal poolparen. De rotorconstructie bepaalt of nᵣ gelijk aan of iets lager dan nₛ is.')}
        ${example('VERGELIJKING','50 Hz, vier polen: nₛ = 1500 min⁻¹.','Een synchrone motor draait in normaal bedrijf op 1500 min⁻¹. Een inductiemotor heeft onder belasting een lagere snelheid; het verschil wordt met slip berekend.')}
        ${quiz('Welke uitspraak beschrijft het verschil correct?',[
          {id:'a',text:'Een kooirotor is een permanente-magneetrotor die synchroon op nₛ loopt.'},{id:'b',text:'De synchrone rotor volgt nₛ; een inductiemotor heeft rotorstromen en slip nodig voor koppel.'},{id:'c',text:'Beide motoren hebben altijd borstels en een collector.'}
        ],'b','Een synchrone rotor heeft een eigen rotorveld en volgt het statordraaiveld; een kooirotor krijgt rotorstromen door inductie en draait in motorgebruik onder nₛ.')}
      </section>`),

    () => standard(7,
      'In een BLDC-ventilator moet de controller weten welke rotorpositie er is. Hij schakelt de fasen zo dat het statorveld de permanente-magneetrotor verder trekt.',
      'Zijn Hall-signalen dezelfde stroom die door de motorwikkelingen loopt? Betekent “DC” in BLDC dat de statorwikkelingen een constant veld houden?',
      `<section class="em-panel"><h3 class="em-section-title">BLDC · stap voor stap elektronisch schakelen</h3>
        <div class="em-lab"><div class="em-lab-head"><div><span class="em-lab-kicker">BRUSHLESS DC · ZESSTAPSVOORBEELD</span><h3>DC-bus, Hall-logica en fase-stroom zijn niet hetzelfde</h3><p>Doorloop de sectoren. De regelaar schakelt telkens twee fasen; de derde is in deze vereenvoudigde zesstapsregeling tijdelijk niet bekrachtigd.</p></div><span class="em-tag">Voorbeeldvolgorde</span></div>
          <div class="em-lab-body"><div class="em-svg-wrap" id="emBldcGraphic">${bldcSvg(emState.bldcStep,emState.bldcReverse)}</div>
            <div class="em-controls"><button type="button" data-em-action="bldcPrev">← Vorige sector</button><button type="button" data-em-action="bldcNext">Volgende sector →</button><button type="button" data-em-action="bldcReverse" aria-pressed="${String(emState.bldcReverse)}">Keer de sectorvolgorde om</button></div>
            <div class="em-readout" id="emBldcReadout"></div>
            <p class="em-lab-note">De Hall-code-volgorde is een lesvoorbeeld. De codevolgorde en fasebedrading zijn afhankelijk van motor en regelaar. Er is geen echte aandrijving aangesloten en PWM, commutatietijd en stroomregeling zijn niet gemodelleerd.</p>
          </div>
        </div>
        <div class="em-grid-3"><article class="em-card em-card--copper"><span class="em-eyebrow">VOEDING</span><h3>DC-bus</h3><p>Levert gelijkspanning aan de elektronische omvormer. De omvormer schakelt die energie naar motorfasen.</p></article><article class="em-card em-card--teal"><span class="em-eyebrow">POSITIESIGNAAL</span><h3>Hall-sensor</h3><p>Geeft logische bits die de rotorpositie aangeven. Hall-bits zijn geen motorfasestromen.</p></article><article class="em-card em-card--violet"><span class="em-eyebrow">MOTORSTROOM</span><h3>Fasewikkelingen</h3><p>Halfgeleiders schakelen de fase-stromen en maken zo een veranderend, roterend statorveld.</p></article></div>
        ${callout('De naam kan misleiden', 'BLDC betekent niet dat er tijdens bedrijf uitsluitend een constant magnetisch veld aanwezig is. De elektronica commutateert de statorfasen; fase-stromen, veldrichting en rotorpositie veranderen tijdens het draaien.')}
        ${example('VOLGORDE VOORSPELLEN','Van U+ / V− naar de volgende sector.','De controller verandert welke fase de stroom toevoert en welke fase de stroom terugvoert. Zo verplaatst het statorveld zich; de permanente-magneetrotor volgt met koppel.')}
        ${quiz('Welke uitspraak over een BLDC-motor is juist?',[
          {id:'a',text:'De DC-bus voedt een omvormer; die schakelt fase-stromen om een roterend veld te maken.'},{id:'b',text:'Hall-signalen leveren de volledige motorstroom.'},{id:'c',text:'Tijdens draaien blijft het magnetisch veld overal constant en verandert niets.'}
        ],'a','De DC-bus is de energiebron, de omvormer schakelt de fasewikkelingen en Hall-signalen zijn positiesignalen. Het veld verandert tijdens commutatie.')}
      </section>`),

    () => standard(8,
      'Je krijgt een onbekende motor uit een installatie. Alleen “230 V” of “DC” is niet genoeg om hem te identificeren; bekijk ook de rotor, de commutatie en het werkingsprincipe.',
      'Welke vier eigenschappen wil je apart vastleggen voordat je een motor met een andere vergelijkt?',
      `<section class="em-panel"><h3 class="em-section-title">Interactieve motorvergelijker</h3>
        <p class="em-copy">Kies een kolom om die eigenschap te accentueren. Klik daarna op een rij voor een korte uitleg over snelheid en toepassing.</p>
        <div class="em-controls">${optionButtons(EM_FILTERS,'compareFilter',emState.compareFilter)}</div>
        <div class="em-lab"><div class="em-lab-head"><div><span class="em-lab-kicker">VERGELIJKEN OP VIER LOSSE VRAGEN</span><h3>Voeding · constructie · werkingsprincipe · commutatie</h3><p>De accenten in de tabel veranderen met jouw keuze; de onderliggende motortypen blijven zichtbaar.</p></div><span class="em-tag">Selecteer een rij</span></div><div class="em-lab-body" id="emComparator">${comparatorMarkup()}</div></div>
        <div class="em-glossary"><div><b>Mechanische commutatie</b><span>Een collector draait langs borstels; de fysieke contacten wisselen de aansluiting van een winding.</span></div><div><b>Elektronische commutatie</b><span>Halfgeleiders schakelen fase-stromen; de positiesensor kan een logisch stuursignaal leveren.</span></div><div><b>Kooirotor</b><span>Staven met kortsluitringen; rotorstromen ontstaan door inductie en slip.</span></div><div><b>PM-rotor</b><span>Permanente magneten leveren een rotorveld; dit is geen kooirotor.</span></div></div>
        ${example('HERKENNINGSVOORBEELD','DC-bus + PM-rotor + Hall-bits + geschakelde fasestroom → BLDC.','DC-bus is de voeding; permanente magneten beschrijven de rotorconstructie; Hall-bits geven rotorpositie door; de omvormer schakelt de fasestromen. Vier verschillende kenmerken van één aandrijving.')}
        ${callout('Let op met benamingen', 'Een BLDC-motor gebruikt een DC-bus maar heeft tijdens bedrijf geschakelde statorfasen. Een asynchrone kooiankermotor gebruikt driefasige AC, maar heeft geen borstels. Een universeelmotor kan zowel AC als DC gebruiken, maar heeft wel borstels en een collector.')}
        ${quiz('Een motor heeft een permanente-magneetrotor, Hall-sensoren en een DC-bus met elektronische fasecommutatie. Welke soort past het best bij die combinatie?',[
          {id:'a',text:'BLDC-motor.'},{id:'b',text:'Kooiankermotor.'},{id:'c',text:'Klassieke borstel-DC-motor.'}
        ],'a','De combinatie van DC-bus, permanente-magneetrotor en elektronische commutatie past bij BLDC. Hall-sensoren leveren hier rotorpositiebits.')}
      </section>`),

    () => standard(9,
      'Je bereidt een motorschakeling voor. Eerst lees je de motorplaat en reken je het verwachte toerental en de slip na; pas daarna bespreek je de starter, beveiliging en eventuele snelheidsregeling met de leerkracht.',
      'Een motorplaat noemt 50 Hz, 4 polen en 1420 min⁻¹. Is 1420 min⁻¹ de synchrone snelheid, of hoort die waarde bij de rotor?',
      `<section class="em-panel"><h3 class="em-section-title">Motor herkennen · typeplaat als gegevensbron</h3>
        <div class="em-lab"><div class="em-lab-head"><div><span class="em-lab-kicker">FICTIEF PLAATVOORBEELD · NIET VOOR AANSLUITEN</span><h3>Lees de aanduidingen, niet alleen de spanning</h3><p>Kies een typeplaatgegeven om de betekenis en de grens ervan te bekijken.</p></div><span class="em-tag">Illustratief 3~ motortype</span></div>
          <div class="em-lab-body"><div class="em-svg-wrap">${nameplateSvg()}</div>
            <div class="em-controls em-type-buttons">
              ${[['voltage','Spanning / Δ-Y'],['frequency','Frequentie'],['power','P₂'],['current','Stroom'],['speed','Toerental'],['cosphi','cos φ'],['ip','IP-code']].map(([value,label])=>`<button type="button" class="em-control-light" data-em-action="typeField" data-em-value="${value}" aria-pressed="${String((emState.typeField||'speed')===value)}">${label}</button>`).join('')}
            </div>
            <div class="em-part-info em-type-info" id="emTypeFieldInfo">${typeFieldInfo()}</div>
            <p class="em-lab-note">Het voorbeeld is fictief. Typeplaatnotatie, lijnspanning, wikkelingsverbinding, beveiliging en starter moeten als één samenhangend dossier beoordeeld worden. Deze visualisatie is geen aansluitschema.</p>
          </div>
        </div>
        <div class="em-grid-2"><article class="em-card em-card--teal"><h3>Welke gegevens herken je?</h3><p><b>3~:</b> driefasig. <b>V / Δ-Y:</b> nominale spanningen en de bijbehorende verbinding voor dit motortype. <b>Hz:</b> nominale frequentie. <b>P₂:</b> mechanisch asvermogen. <b>nₙ:</b> nominale rotorsnelheid. <b>cos φ:</b> arbeidsfactor, niet het rendement. <b>IP:</b> beschermingsgraad volgens toestelmarkering.</p></article><article class="em-card em-card--copper"><h3>Koppel aan motorschakelingen</h3><p>Het motortype en de typeplaat beïnvloeden welke starter, motorbeveiliging en regelaar verder onderzocht worden. Bespreek schema en toestelgegevens in <a href="motorschakelingen.html">M16 · Motorschakelingen</a>. Deze module geeft geen instructie om een echte motor aan te sluiten.</p></article></div>
        <div class="em-lab"><div class="em-lab-head"><div><span class="em-lab-kicker">TOERENTAL- EN SLIPBEREKENING</span><h3>Reken met frequentie en totaal pooltal</h3><p>Pas frequentie, pooltal en rotorsnelheid aan. De calculator toont nₛ en de bijbehorende slip.</p></div><span class="em-tag">min⁻¹ · Hz · %</span></div>
          <div class="em-lab-body"><div class="em-controls"><label>Frequentie f (Hz)<input id="emCalcFreq" type="number" min="1" max="400" step="1" value="50"></label><label>Totaal aantal polen P<select id="emCalcPoles"><option>2</option><option selected>4</option><option>6</option><option>8</option></select></label><label>Rotorsnelheid nᵣ (min⁻¹)<input id="emCalcRotor" type="number" min="0" max="30000" step="1" value="1420"></label></div>
            <div class="em-readout" id="emCalcOutput" aria-live="polite"></div>
            <p class="em-lab-note">Als nᵣ kleiner is dan nₛ, past dat bij een asynchrone motor in motorgebruik. Als nᵣ = nₛ, is de slip nul; een kooiankermotor levert dan in het ideale model geen inductiekoppel.</p>
          </div>
        </div>
        ${formula('Twee kernformules','nₛ = 120 f / P &nbsp;&nbsp; · &nbsp;&nbsp; s = (nₛ − nᵣ) / nₛ','f in Hz; P = totaal aantal polen; nₛ en nᵣ in min⁻¹. Slip is een verhouding; vermenigvuldig met 100% om een percentage te krijgen.')}
        ${example('UITGEWERKT VOORBEELD','50 Hz · 4 polen · nᵣ = 1420 min⁻¹.','nₛ = 120 × 50 / 4 = 1500 min⁻¹. Slip: s = (1500 − 1420) / 1500 = 0,0533 = 5,33%. De motor is asynchroon.')}
        <h3 class="em-section-title">Oefeningen · directe verklarende feedback</h3>
        ${numberQuestion('Oefening 1 · bereken nₛ bij f = 50 Hz en P = 4 polen. Voer alleen de numerieke waarde in.',1500,0.5,'min⁻¹','nₛ = 120 × 50 / 4 = 1500 min⁻¹. P is het totale aantal polen.','Gebruik nₛ = 120 f/P. Vermenigvuldig 120 met 50 en deel daarna door 4.')}
        ${numberQuestion('Oefening 2 · bereken de slip bij nₛ = 1500 min⁻¹ en nᵣ = 1420 min⁻¹. Antwoord als percentage.',5.33,0.06,'%','s% = (1500 − 1420) / 1500 × 100% = 5,33%.','Trek eerst nᵣ af van nₛ. Deel het verschil door nₛ en vermenigvuldig met 100%.')}
        ${quiz('Wat betekent P₂ = 0,75 kW op dit voorbeeldtypeplaat?',[
          {id:'a',text:'Het nominale mechanische vermogen dat op de motoras beschikbaar is.'},{id:'b',text:'Het opgenomen elektrisch vermogen bij elk toerental.'},{id:'c',text:'De pooltelling van de motor.'}
        ],'a','P₂ duidt hier het mechanische uitgangsvermogen aan de as aan. Het opgenomen elektrische vermogen is groter door motorverliezen; P is in de snelheidsformule het totale aantal polen.')}
        ${callout('Veiligheidsgrens', 'Gebruik echte motoren alleen volgens opdracht, typeplaat, schema, schoolprocedure en begeleiding. Open of bedraad geen motor en voer geen metingen uit op basis van een fictief lesvoorbeeld.',true)}
        <div class="em-assignment-links"><a href="elektromagnetisme.html">Herhaal M13 · elektromagnetisme ↗</a><a href="elektrodynamica.html">Herhaal M14 · Lorentzkracht en motor ↗</a><a href="motorschakelingen.html">Verder met M16 · motorschakelingen ↗</a></div>
      </section>`)
  ];

  function updateProgress() {
    const count = EM_CHAPTERS.filter((_, index) => emDone[index] === true).length;
    const percent = Math.round(count / EM_N * 100);
    const sideCount=$('#sideCount'), rightCount=$('#rightCount'), sideBar=$('#sideBar'), rightBar=$('#rightBar');
    if(sideCount) sideCount.textContent=`${count} / ${EM_N}`;
    if(rightCount) rightCount.textContent=`${percent}%`;
    if(sideBar) sideBar.style.width=`${percent}%`;
    if(rightBar) rightBar.style.width=`${percent}%`;
  }
  function syncRangeLabels() {
    $$('[data-value-for]').forEach(label => {
      const key=label.dataset.valueFor, input=$(`[data-em-range="${key}"]`);
      const suffix=key==='workshopZoom'?'×':key==='dcAngle'||key==='phaseAngle'?'°':key.endsWith('Freq')?' Hz':'%';
      if(input) label.textContent=`${fmt(input.value,key==='workshopZoom'?2:1)}${suffix}`;
    });
  }
  function setPressed(selector, value) {
    $$(selector).forEach(button => button.setAttribute('aria-pressed',String(button.dataset.emValue===String(value))));
  }
  function workshopAtlasState() {
    return {
      mode:emState.workshopMode, step:emState.workshopStep, selected:emState.motorPart,
      speed:emState.workshopSpeed, running:emState.workshopRunning,
      explode:emState.workshopExplode, cut:emState.workshopCut, xray:emState.workshopXray,
      labels:emState.workshopLabels, yaw:emState.workshopYaw, pitch:emState.workshopPitch, zoom:emState.workshopZoom
    };
  }
  function syncWorkshopControls() {
    setPressed('[data-em-action="workshopMode"]',emState.workshopMode);
    setPressed('[data-em-action="motorPart"]',emState.motorPart);
    const controls=$('#emWorkshopControls');
    if(controls){
      controls.hidden=emState.workshopMode!=='build';
      const next=$('[data-em-action="workshopNext"]',controls);
      if(next) next.disabled=emState.workshopStep>=4;
      const readout=$('#emWorkshopStep');
      if(readout) readout.innerHTML=`<span>${emState.workshopStep>=4?'Opbouw voltooid':'Montagestap '+(emState.workshopStep+1)+' van 5'}</span>`;
    }
    const info=$('#emPartInfo');
    if(info&&EM_PARTS[emState.motorPart]) info.innerHTML=`<b>${EM_PARTS[emState.motorPart][0]}</b>${EM_PARTS[emState.motorPart][1]}`;
    const xray=$('[data-em-action="workshopXray"]'),toggle=$('[data-em-action="workshopToggle"]'),labels=$('[data-em-action="workshopLabels"]');
    if(xray){xray.textContent=`X-ray: ${emState.workshopXray?'aan':'uit'}`;xray.setAttribute('aria-pressed',String(emState.workshopXray));}
    if(toggle){toggle.textContent=emState.workshopRunning?'Ⅱ Pauzeer rotor':'▶ Start rotor';toggle.setAttribute('aria-pressed',String(emState.workshopRunning));}
    if(labels){labels.textContent=`Labels: ${emState.workshopLabels?'aan':'uit'}`;labels.setAttribute('aria-pressed',String(emState.workshopLabels));}
    ['workshopSpeed','workshopExplode','workshopCut','workshopZoom'].forEach(key=>{
      const input=$(`[data-em-range="${key}"]`);if(input)input.value=String(emState[key]);
    });
    const explode=$('[data-em-range="workshopExplode"]'),cut=$('[data-em-range="workshopCut"]');
    if(explode)explode.disabled=emState.workshopMode!=='explode';
    if(cut)cut.disabled=emState.workshopMode!=='cross';
    const read=$('#emWorkshopReadout');
    if(read){
      const names={assembly:'Samenstelling',cross:'Doorsnede',explode:'Explosietekening',build:'Virtuele montage'};
      read.innerHTML=`<span>Weergave <b>${names[emState.workshopMode]}</b></span><span>Rotoranimatie <b>${fmt(emState.workshopSpeed,0)}%</b></span><span>Rotatiekoppeling <b>rotor + as synchroon</b></span><span>Camera <b>${fmt(emState.workshopYaw,0)}° / ${fmt(emState.workshopPitch,0)}°</b></span><span>${emState.workshopMode==='build'?`Montage <b>${emState.workshopStep+1} / 5</b>`:emState.workshopMode==='explode'?`Explosie <b>${fmt(emState.workshopExplode,0)}%</b>`:emState.workshopMode==='cross'?`Snijvlak <b>${fmt(emState.workshopCut,0)}%</b>`:`X-ray <b>${emState.workshopXray?'aan':'uit'}</b>`}</span>`;
    }
    syncRangeLabels();
  }
  function updateWorkshop() {
    const diagram=$('#emMotorDiagram');
    if(!diagram) return;
    const canvas=$('#emMotorCanvas'),atlas=window.M31MotorAtlas;
    if(canvas&&atlas){
      const payload=workshopAtlasState();
      if(!emAtlasMounted){
        emAtlasMounted=atlas.mount(canvas,payload,{
          onSelect:part=>{if(EM_PARTS[part]){emState.motorPart=part;syncWorkshopControls();}},
          onChange:patch=>{Object.assign(emState,patch);syncWorkshopControls();}
        });
      }else atlas.update(payload);
      if(!emAtlasMounted)diagram.innerHTML=workshopSvg(emState.workshopMode,emState.workshopStep,emState.motorPart);
    }else{
      diagram.innerHTML=workshopSvg(emState.workshopMode,emState.workshopStep,emState.motorPart);
    }
    syncWorkshopControls();
  }
  function syncWorkshopFullscreen() {
    const panel=$('#emMotorAtlas');
    if(!panel) return;
    const native=document.fullscreenElement===panel||document.webkitFullscreenElement===panel;
    const pseudo=panel.classList.contains('em-pseudo-fullscreen');
    const active=native||pseudo;
    panel.classList.toggle('is-fullscreen',active);
    document.body?.classList.toggle('em-atlas-pseudo-lock',pseudo);
    const button=$('[data-em-action="workshopFullscreen"]',panel);
    if(button){
      button.textContent=active?'⤢ Volledig scherm sluiten':'⛶ Volledig scherm';
      button.setAttribute('aria-label',active?'Motorwerkplaats op volledig scherm sluiten':'Motorwerkplaats op volledig scherm openen');
      button.setAttribute('aria-pressed',String(active));
    }
  }
  async function toggleWorkshopFullscreen() {
    const panel=$('#emMotorAtlas');
    if(!panel) return;
    const native=document.fullscreenElement===panel||document.webkitFullscreenElement===panel;
    const pseudo=panel.classList.contains('em-pseudo-fullscreen');
    const status=$('#emFullscreenStatus');
    const message=text=>{if(status){status.textContent=text;status.hidden=!text;}};
    if(native){
      const exit=document.exitFullscreen||document.webkitExitFullscreen;
      if(exit){try{await exit.call(document);message('');}catch(error){message('De browser kon de volledigeschermweergave niet sluiten. Gebruik Esc of de sluitknop opnieuw.');}}
      syncWorkshopFullscreen();
      return;
    }
    if(pseudo){
      panel.classList.remove('em-pseudo-fullscreen','is-fullscreen');
      document.body?.classList.remove('em-atlas-pseudo-lock');
      message('');syncWorkshopFullscreen();return;
    }
    const request=panel.requestFullscreen||panel.webkitRequestFullscreen;
    if(request){
      try{
        await request.call(panel);
        syncWorkshopFullscreen();
        message('');
        return;
      }catch(error){/* Embedded previews may deny browser-level fullscreen; use the viewport fallback below. */}
    }
    panel.classList.add('em-pseudo-fullscreen','is-fullscreen');
    document.body?.classList.add('em-atlas-pseudo-lock');
    message(request?'De browser blokkeerde volledig scherm; de werkplaats is schermvullend gemaakt binnen dit venster.':'Browser-volledig scherm wordt niet ondersteund; de werkplaats is schermvullend gemaakt binnen dit venster.');
    syncWorkshopFullscreen();
  }
  function releaseWorkshopFullscreen() {
    const panel=$('#emMotorAtlas');
    if(!panel) return;
    const native=document.fullscreenElement===panel||document.webkitFullscreenElement===panel;
    panel.classList.remove('em-pseudo-fullscreen','is-fullscreen');
    document.body?.classList.remove('em-atlas-pseudo-lock');
    if(native){
      const exit=document.exitFullscreen||document.webkitExitFullscreen;
      try{const result=exit&&exit.call(document);result?.catch(()=>{});}catch(error){}
    }
  }
  function updateDC() {
    const graphic=$('#emDcGraphic');
    if(!graphic) return;
    graphic.innerHTML=dcSvg(emState.dcAngle,emState.dcOn,emState.dcReverse);
    const readout=$('#emDcReadout');
    if(readout){
      const neutral=Math.abs(Math.sin(rad(emState.dcAngle)))<.075;
      readout.innerHTML=`<span>Rotorhoek <b>${fmt(emState.dcAngle,0)}°</b></span><span>Voeding <b>${emState.dcOn?'aan':'uit'}</b></span><span>Ankerstroom <b>${emState.dcOn?(neutral?'commutatiezone':'omgekeerd bij volgende neutrale stand'):'0 A in dit model'}</b></span><span>Gemiddelde koppelrichting <b>${emState.dcOn?(emState.dcReverse?'tegenwijzerszin':'wijzerszin'):'geen motorkoppel'}</b></span>`;
    }
    const power=$('[data-em-action="dcPower"]'),reverse=$('[data-em-action="dcReverse"]');
    if(power){power.textContent=`Voeding ${emState.dcOn?'aan':'uit'}`;power.setAttribute('aria-pressed',String(emState.dcOn));}
    if(reverse) reverse.setAttribute('aria-pressed',String(emState.dcReverse));
  }
  function updatePhase() {
    const graphic=$('#emPhaseGraphic');
    if(!graphic) return;
    graphic.innerHTML=phaseSvg(emState.phaseAngle,emState.phaseMode);
    const read=$('#emPhaseReadout');
    if(read){
      const a=emState.phaseAngle;
      const currents=emState.phaseMode==='three'?[Math.cos(rad(a)),Math.cos(rad(a-120)),Math.cos(rad(a-240))]:[Math.cos(rad(a)),0,0];
      read.innerHTML=`<span>θ = <b>${fmt(a,0)}° elektrisch</b></span><span>iA = <b>${fmt(currents[0],2)} Iₘₐₓ</b></span>${emState.phaseMode==='three'?`<span>iB = <b>${fmt(currents[1],2)} Iₘₐₓ</b></span><span>iC = <b>${fmt(currents[2],2)} Iₘₐₓ</b></span><span>Veld: <b>draaiend · ideaal gebalanceerd</b></span>`:`<span>Veld: <b>${fmt(Math.abs(currents[0]),2)} van maximum · pulserend langs één as</b></span>`}`;
    }
    setPressed('[data-em-action="phaseMode"]',emState.phaseMode);
  }
  function getSlipValues(prefix) {
    const frequency=Number(emState[`${prefix}Freq`]);
    const poles=Number(emState[`${prefix}Poles`]);
    const ns=120*frequency/poles;
    return {frequency,poles,ns};
  }
  function updateSlip() {
    const graphic=$('#emSlipGraphic');
    if(!graphic) return;
    const {frequency,poles,ns}=getSlipValues('slip');
    const load=Number(emState.slipLoad);
    const slip=.4+4.9*load/100;
    const nr=ns*(1-slip/100);
    graphic.innerHTML=inductionSvg(load,frequency,poles,ns,slip,nr);
    const read=$('#emSlipReadout');
    if(read) read.innerHTML=`<span>nₛ = <b>${fmt(ns,0)} min⁻¹</b></span><span>s = <b>${fmt(slip,2)} %</b></span><span>nᵣ ≈ <b>${fmt(nr,0)} min⁻¹</b></span><span>Veld–rotorverschil ≈ <b>${fmt(ns-nr,0)} min⁻¹</b></span>`;
  }
  function updateCage() {
    const graphic=$('#emCageGraphic');
    if(!graphic) return;
    const slip=Number(emState.cageSlip),frequency=Number(emState.cageFreq);
    graphic.innerHTML=cageSvg(slip,frequency,emState.cagePart);
    setPressed('[data-em-action="cagePart"]',emState.cagePart);
    const info=$('#emCageInfo');
    if(info&&CAGE_PARTS[emState.cagePart]) info.innerHTML=`<b>${CAGE_PARTS[emState.cagePart][0]}</b>${CAGE_PARTS[emState.cagePart][1]}`;
    const read=$('#emCageReadout');
    if(read) read.innerHTML=`<span>Slip s = <b>${fmt(slip,1)} % = ${fmt(slip/100,3)}</b></span><span>fᵣ ≈ s · f₁ = <b>${fmt(slip/100*frequency,2)} Hz</b></span><span>Rotorkring <b>${slip===0?'zonder inductiestroom in ideaalmodel':'gesloten via staven en ringen'}</b></span>`;
  }
  function updateSync() {
    const graphic=$('#emSyncGraphic');
    if(!graphic) return;
    const {frequency,poles,ns}=getSlipValues('sync');
    const slip=Number(emState.syncSlip),nr=ns*(1-slip/100);
    graphic.innerHTML=syncSvg(frequency,poles,slip,ns,nr);
    const read=$('#emSyncReadout');
    if(read) read.innerHTML=`<span>Draaiveld nₛ = <b>${fmt(ns,0)} min⁻¹</b></span><span>Synchrone rotor nᵣ = <b>${fmt(ns,0)} min⁻¹</b></span><span>Inductierotor bij gekozen slip nᵣ ≈ <b>${fmt(nr,0)} min⁻¹</b></span><span>s = <b>${fmt(slip,1)} %</b></span>`;
  }
  function updateBLDC() {
    const graphic=$('#emBldcGraphic');
    if(!graphic) return;
    graphic.innerHTML=bldcSvg(emState.bldcStep,emState.bldcReverse);
    const order=emState.bldcReverse?(6-emState.bldcStep)%6:emState.bldcStep%6;
    const item=BLDC_STEPS[order];
    const read=$('#emBldcReadout');
    if(read) read.innerHTML=`<span>Sector <b>${order+1} / 6</b></span><span>Logisch Hall-voorbeeld <b>${item.hall}</b></span><span>Fasestroom <b>${item.plus} → ${item.minus}</b></span><span>Derde fase <b>${item.off} tijdelijk niet bekrachtigd</b></span>`;
    const reverse=$('[data-em-action="bldcReverse"]');
    if(reverse) reverse.setAttribute('aria-pressed',String(emState.bldcReverse));
  }
  function updateComparator() {
    const host=$('#emComparator');
    if(!host) return;
    host.innerHTML=comparatorMarkup();
    setPressed('[data-em-action="compareFilter"]',emState.compareFilter);
  }
  function updateCalculator() {
    const output=$('#emCalcOutput');
    const f=Number($('#emCalcFreq')?.value),p=Number($('#emCalcPoles')?.value),nr=Number($('#emCalcRotor')?.value);
    if(!output || !Number.isFinite(f) || f<=0 || !Number.isFinite(p) || p<=0 || !Number.isFinite(nr) || nr<0){if(output)output.textContent='Vul positieve frequentie, een geldig pooltal en een niet-negatief rotortoerental in.';return;}
    const ns=120*f/p, slip=(ns-nr)/ns*100;
    const interpretation=slip>0?'nᵣ < nₛ: positieve slip, passend bij een asynchrone motor in motorgebruik.':slip===0?'nᵣ = nₛ: slip is nul; een kooiankermotor levert dan in het ideaal geen inductiekoppel.':'nᵣ > nₛ: de berekende slip is negatief; bespreek de bedrijfsmodus en meetgegevens, en controleer dat dit wel het bedoelde motorgebruik is.';
    output.innerHTML=`<span>nₛ = <b>${fmt(ns,2)} min⁻¹</b></span><span>Slip s = <b>${fmt(slip,2)} %</b></span><span>nᵣ = <b>${fmt(nr,0)} min⁻¹</b></span><span>${interpretation}</span>`;
  }
  function updateVisual() {
    syncRangeLabels();
    if(emPage===1) updateWorkshop();
    if(emPage===2) updateDC();
    if(emPage===3) updatePhase();
    if(emPage===4) updateSlip();
    if(emPage===5) updateCage();
    if(emPage===6) updateSync();
    if(emPage===7) updateBLDC();
    if(emPage===8) updateComparator();
    if(emPage===9){
      const info=$('#emTypeFieldInfo');
      if(info) info.innerHTML=typeFieldInfo();
      const selected=emState.typeField||'speed';
      $$('[data-em-action="typeField"]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.emValue===selected)));
      updateCalculator();
    }
  }
  function render() {
    const content=$('#lessonContent'),nav=$('#lessonNav');
    if(!content||!nav) return;
    document.title=`${EM_CHAPTERS[emPage]} · Elektromotoren | TSmartLabs`;
    const atlasFocus=emPage===1;
    $('#lessonWrap')?.classList.toggle('em-atlas-focus',atlasFocus);
    $('#lessonLayout')?.classList.toggle('em-atlas-focus',atlasFocus);
    nav.innerHTML=EM_CHAPTERS.map((title,index)=>`<button type="button" class="${index===emPage?'active':''}" data-chapter="${index}" ${index===emPage?'aria-current="step"':''}><span class="number">${String(index+1).padStart(2,'0')}</span><span>${esc(title)}</span><span class="navcheck">${emDone[index]?'✓':''}</span></button>`).join('');
    releaseWorkshopFullscreen();
    if(emAtlasMounted){window.M31MotorAtlas?.unmount();emAtlasMounted=false;}
    content.innerHTML=EM_PAGES[emPage]();
    $$('.em-svg-wrap',content).forEach(wrap=>{
      wrap.tabIndex=0;
      wrap.setAttribute('role','region');
      wrap.setAttribute('aria-label','Interactieve 2D-tekening. Op een smal scherm kan je horizontaal schuiven om de volledige visualisatie te bekijken.');
    });
    updateProgress();
    const prev=$('#prev'),next=$('#next');
    if(prev) prev.disabled=emPage===0;
    if(next) next.textContent=emPage===EM_N-1?'Taken & opdrachten →':'Volgend hoofdstuk →';
    updateVisual();
    window.scrollTo({top:0,behavior:window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
    $('#sidebar')?.classList.remove('open');
  }
  function go(index) {
    if(index<0||index>=EM_N) return;
    emPage=index;
    render();
  }

  $('#lessonNav')?.addEventListener('click',event=>{
    const button=event.target.closest('[data-chapter]');
    if(button) go(Number(button.dataset.chapter));
  });
  $('#prev')?.addEventListener('click',()=>go(emPage-1));
  $('#next')?.addEventListener('click',()=>{
    if(emPage<EM_N-1) go(emPage+1);
    else window.location.href='index.html';
  });
  $('#menuBtn')?.addEventListener('click',()=>$('#sidebar')?.classList.toggle('open'));
  $('#printButton')?.addEventListener('click',()=>window.print());

  $('#lessonContent')?.addEventListener('click',event=>{
    const target=event.target;
    const answer=target.closest('[data-answer-choice]');
    if(answer){
      const question=answer.closest('[data-question]');
      if(question){
        question.dataset.selected=answer.dataset.answerChoice;
        $$('[data-answer-choice]',question).forEach(button=>button.setAttribute('aria-pressed',String(button===answer)));
        const feedback=$('[data-feedback]',question);if(feedback){feedback.textContent='';feedback.classList.remove('is-right','is-wrong');}
      }
      return;
    }
    const check=target.closest('[data-check-answer]');
    if(check){
      const question=check.closest('[data-question]'),feedback=question&&$('[data-feedback]',question);
      if(!question||!feedback)return;
      feedback.classList.remove('is-right','is-wrong');
      if(!question.dataset.selected){feedback.textContent='Kies eerst een antwoord en controleer daarna je redenering.';feedback.classList.add('is-wrong');return;}
      const correct=question.dataset.selected===question.dataset.correct;
      feedback.textContent=correct?`Juist. ${question.dataset.why}`:`Nog niet. Het juiste antwoord is “${question.dataset.answerLabel}”. ${question.dataset.why}`;
      feedback.classList.add(correct?'is-right':'is-wrong');
      return;
    }
    const numberCheck=target.closest('[data-check-number]');
    if(numberCheck){
      const question=numberCheck.closest('[data-number-question]'),input=question&&$('[data-number-answer]',question),feedback=question&&$('[data-number-feedback]',question);
      if(!question||!input||!feedback)return;
      const value=Number(input.value),expected=Number(question.dataset.expected),tolerance=Number(question.dataset.tolerance);
      feedback.classList.remove('is-right','is-wrong');
      if(input.value.trim()===''||!Number.isFinite(value)){feedback.textContent='Vul eerst een getal in.';feedback.classList.add('is-wrong');return;}
      const correct=Math.abs(value-expected)<=tolerance;
      feedback.textContent=correct?`Juist. ${question.dataset.explanation}`:`Nog niet. ${question.dataset.hint}`;
      feedback.classList.add(correct?'is-right':'is-wrong');
      return;
    }
    const actionButton=target.closest('[data-em-action]');
    if(actionButton){
      const action=actionButton.dataset.emAction,value=actionButton.dataset.emValue;
      if(action==='workshopMode') emState.workshopMode=value;
      else if(action==='motorPart') emState.motorPart=value;
      else if(action==='workshopNext') emState.workshopStep=Math.min(4,emState.workshopStep+1);
      else if(action==='workshopReset') emState.workshopStep=0;
      else if(action==='workshopXray') emState.workshopXray=!emState.workshopXray;
      else if(action==='workshopToggle') emState.workshopRunning=!emState.workshopRunning;
      else if(action==='workshopLabels') emState.workshopLabels=!emState.workshopLabels;
      else if(action==='workshopResetView'){emState.workshopYaw=24;emState.workshopPitch=17;emState.workshopZoom=1;}
      else if(action==='dcStep') emState.dcAngle=(emState.dcAngle+15)%360;
      else if(action==='dcPower') emState.dcOn=!emState.dcOn;
      else if(action==='dcReverse') emState.dcReverse=!emState.dcReverse;
      else if(action==='phaseMode') emState.phaseMode=value;
      else if(action==='phaseStep') emState.phaseAngle=(emState.phaseAngle+30)%360;
      else if(action==='cagePart') emState.cagePart=value;
      else if(action==='compareFilter') emState.compareFilter=value;
      else if(action==='bldcPrev') emState.bldcStep=(emState.bldcStep+5)%6;
      else if(action==='bldcNext') emState.bldcStep=(emState.bldcStep+1)%6;
      else if(action==='bldcReverse') emState.bldcReverse=!emState.bldcReverse;
      else if(action==='typeField') emState.typeField=value;
      else if(action==='workshopFullscreen'){toggleWorkshopFullscreen();return;}
      updateVisual();
      return;
    }
    const motor=target.closest('[data-em-motor]');
    if(motor){emState.compareMotor=motor.dataset.emMotor;updateComparator();return;}
    const part=target.closest('.em-svg [data-em-part]');
    if(part){
      emState.motorPart=part.dataset.emPart;
      if(emPage===1) updateWorkshop();
      return;
    }
  });
  $('#lessonContent')?.addEventListener('input',event=>{
    const target=event.target;
    if(target.matches('[data-em-range]')){
      emState[target.dataset.emRange]=Number(target.value);
      updateVisual();
    }
    if(['emCalcFreq','emCalcPoles','emCalcRotor'].includes(target.id)) updateCalculator();
  });
  $('#lessonContent')?.addEventListener('change',event=>{
    const target=event.target;
    if(target.id==='finishChapter'){
      const old=emDone[emPage];emDone[emPage]=target.checked;
      try{localStorage.setItem(EM_PROGRESS_KEY,JSON.stringify(emDone));}
      catch(error){emDone[emPage]=old;target.checked=Boolean(old);alert('De voortgang kon niet worden bewaard. Controleer de browserinstellingen voor lokale opslag.');return;}
      const marker=$(`#lessonNav button[data-chapter="${emPage}"] .navcheck`);
      if(marker)marker.textContent=emDone[emPage]?'✓':'';
      updateProgress();
    }
    const select=target.closest('[data-em-select]');
    if(select){emState[select.dataset.emSelect]=Number(select.value);updateVisual();}
    if(['emCalcFreq','emCalcPoles','emCalcRotor'].includes(target.id)) updateCalculator();
  });
  $('#lessonContent')?.addEventListener('keydown',event=>{
    if(!['Enter',' '].includes(event.key))return;
    const target=event.target;
    if(target.matches('.em-svg [data-em-part]')){event.preventDefault();emState.motorPart=target.dataset.emPart;updateWorkshop();}
    if(target.matches('[data-em-motor]')){event.preventDefault();emState.compareMotor=target.dataset.emMotor;updateComparator();}
  });
  document.addEventListener('click',event=>{
    if(window.innerWidth<=800&&!event.target.closest('#sidebar')&&!event.target.closest('#menuBtn'))$('#sidebar')?.classList.remove('open');
  });
  document.addEventListener('fullscreenchange',syncWorkshopFullscreen);
  document.addEventListener('webkitfullscreenchange',syncWorkshopFullscreen);
  document.addEventListener('keydown',event=>{
    if(event.key!=='Escape')return;
    const panel=$('#emMotorAtlas');
    if(panel?.classList.contains('em-pseudo-fullscreen')){
      panel.classList.remove('em-pseudo-fullscreen','is-fullscreen');
      document.body?.classList.remove('em-atlas-pseudo-lock');
      const status=$('#emFullscreenStatus');if(status){status.textContent='';status.hidden=true;}
      syncWorkshopFullscreen();
    }
  });
  render();
  $('#printCourseContent').innerHTML=printCourseMarkup();
})();
