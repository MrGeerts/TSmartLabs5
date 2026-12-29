/* TSmartLabs Module 24 · brongetrouwe LOGO!-leergang */
'use strict';

const chapters = [
  'LOGO! en automatiseren',
  'Toestel, montage & bedrading',
  'Opstarten, STOP / RUN & geheugenkaart',
  'Klemmen, toestanden & blokken',
  'Basisfuncties & LAD/FBD-notatie',
  'START-STOP → FBD & LAD ontwerpen',
  'Links-Rechts-omkeerschakeling',
  'Bedienen & programma invoeren',
  'Speciale functies & fouten zoeken',
  'Vertraagde timers',
  'Relais, RS & retentie',
  'Synthese & evaluatie'
];

// v4 splitst het oude onderdeel START-STOP/Links-Rechts in twee hoofdstukken.
// Migreer v3 zodat eerder afgeronde onderdelen bij de juiste les blijven horen.
const stateKey = 'tsm-plc-logo-progress-v4';
const previousStateKey = 'tsm-plc-logo-progress-v3';
let progress = {};
try {
  const currentProgress = localStorage.getItem(stateKey);
  if (currentProgress !== null) {
    progress = JSON.parse(currentProgress) || {};
  } else {
    const previousProgress = JSON.parse(localStorage.getItem(previousStateKey) || '{}') || {};
    for (let index = 0; index <= 4; index += 1) if (previousProgress[index]) progress[index] = true;
    if (previousProgress[5]) { progress[5] = true; progress[6] = true; }
    for (let index = 6; index <= 10; index += 1) if (previousProgress[index]) progress[index + 1] = true;
    localStorage.setItem(stateKey, JSON.stringify(progress));
  }
} catch (_) { progress = {}; }
const initialBuilderPreview = new URLSearchParams(window.location.search).get('les') === 'blokken';
let selected = initialBuilderPreview ? 5 : 0;
let lessonCleanup = () => {};
const dashboard = document.body.dataset.dashboard || 'index.html';
document.querySelectorAll('a[href="index.html"]').forEach(a => { a.href = dashboard; });

const panel = content => `<section class="panel">${content}</section>`;
const chapterLine = (index, label = 'LEERSTOF') =>
  `<div class="chapter-line"><span>ONDERDEEL ${String(index + 1).padStart(2, '0')} / ${chapters.length}</span><span>${label}</span></div>`;
const banner = (title, text, type = 'info', icon = '●') =>
  `<div class="plc-banner ${type}"><div class="ico" aria-hidden="true">${icon}</div><p><b>${title}</b> ${text}</p></div>`;
const finish = () => `<div class="finish-box">
  <p><strong>Dit onderdeel doorgenomen?</strong><br>Markeer het als afgerond. Je voortgang wordt op dit toestel bewaard.</p>
  <button class="complete-button ${progress[selected] ? 'done' : ''}" id="completeChapter" type="button" aria-pressed="${Boolean(progress[selected])}">${progress[selected] ? '✓ Onderdeel afgerond' : 'Onderdeel afronden'}</button>
</div>`;
const esc = value => String(value).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));

function fbdRuntimeMarkup({ id, block = 'B001', symbol = '&', name = 'EN', inputs = ['I1', 'I2'], output = 'Q1', detail = '' }) {
  const ports = values => values.map(value => typeof value === 'string' ? { id: value, label: value } : value);
  const inputMarkup = ports(inputs).map((pin, index) => `<div class="fbd-runtime-pin" id="${esc(id)}Pin${esc(pin.id)}" role="group" aria-label="Ingang ${esc(pin.label)} is 0"><span>IN ${index + 1}</span><b>${esc(pin.label)}</b><strong id="${esc(id)}Value${esc(pin.id)}" aria-label="${esc(pin.label)} is 0">0</strong></div>`).join('');
  const outputPin = typeof output === 'string' ? { id: output, label: output } : output;
  return `<div class="fbd-runtime-frame" id="${esc(id)}" role="group" aria-label="Live FBD-functieblok ${esc(block)}">
    <div class="fbd-runtime-heading"><span>LIVE FBD · PINWAARDEN</span><b>${esc(block)}</b></div>
    <div class="fbd-runtime-body">
      <div class="fbd-runtime-inputs" role="group" aria-label="Ingangen">${inputMarkup}</div>
      <span class="fbd-runtime-flow" aria-hidden="true">→</span>
      <div class="fbd-runtime-core" id="${esc(id)}Core">
        <small>${esc(block)} · FUNCTIEBLOK</small>
        <strong id="${esc(id)}Symbol">${esc(symbol)}</strong>
        <b id="${esc(id)}Name">${esc(name)}</b>
        ${detail ? `<span class="fbd-runtime-detail" id="${esc(id)}Detail">${esc(detail)}</span>` : ''}
      </div>
      <span class="fbd-runtime-flow" aria-hidden="true">→</span>
      <div class="fbd-runtime-pin fbd-runtime-output" id="${esc(id)}Pin${esc(outputPin.id)}" role="group" aria-label="Uitgang ${esc(outputPin.label)} is 0"><span>UITGANG</span><b>${esc(outputPin.label)}</b><strong id="${esc(id)}Value${esc(outputPin.id)}" aria-label="${esc(outputPin.label)} is 0" aria-live="polite">0</strong></div>
    </div>
  </div>`;
}

function setFbdRuntimePin(blockId, signalId, active, ignored = false) {
  const pin = document.getElementById(`${blockId}Pin${signalId}`);
  const value = document.getElementById(`${blockId}Value${signalId}`);
  if (!pin || !value) return;
  const state = ignored ? '—' : String(Number(Boolean(active)));
  pin.classList.toggle('is-on', !ignored && Boolean(active));
  pin.classList.toggle('is-ignored', ignored);
  pin.setAttribute('aria-label', ignored ? `${signalId} wordt niet gebruikt` : `${signalId} = ${state}`);
  value.textContent = state;
  value.setAttribute('aria-label', ignored ? `${signalId} niet gebruikt` : `${signalId} = ${state}`);
}

function setFbdRuntimeCore(blockId, symbol, name, active, detail) {
  const symbolElement = document.getElementById(`${blockId}Symbol`);
  const nameElement = document.getElementById(`${blockId}Name`);
  const core = document.getElementById(`${blockId}Core`);
  const detailElement = document.getElementById(`${blockId}Detail`);
  if (symbolElement) symbolElement.textContent = symbol;
  if (nameElement) nameElement.textContent = name;
  if (core) core.classList.toggle('is-on', Boolean(active));
  if (detailElement && detail !== undefined) detailElement.textContent = detail;
}

function questionCard(id, prompt, answers, correct, explanation) {
  return `<div class="ex-q question-card" data-question="${esc(id)}" data-correct="${correct}" data-explanation="${esc(explanation)}">
    <div class="q-head"><span class="q-num">?</span><h5>${esc(prompt)}</h5></div>
    <div class="ans">${answers.map((answer, index) => `<button type="button" data-answer="${index}" aria-pressed="false">${esc(answer)}</button>`).join('')}</div>
    <div class="fb" aria-live="polite"></div>
  </div>`;
}

/* LES 1 · Wat LOGO! is en waarvoor je het gebruikt */
const m1 = () => `${chapterLine(0, 'ORIËNTATIE')}
${panel(`
  <h3>Wat is Siemens LOGO!?</h3>
  <p class="lead">LOGO! is een compacte programmeerbare besturing. Je beschrijft met functieblokken welke uitgangen op welke ingangen moeten reageren. Zo vervangt één herprogrammeerbare besturing een deel van de klassieke relaislogica.</p>
  <div class="lesson-objectives">
    <div><span class="objective-mark">01</span><b>Signalen lezen</b><small>Schakelaars en sensoren leveren invoersignalen.</small></div>
    <div><span class="objective-mark">02</span><b>Logica vormen</b><small>Blokken combineren de signalen tot een beslissing.</small></div>
    <div><span class="objective-mark">03</span><b>Uitgang sturen</b><small>Een uitgang bedient bijvoorbeeld een lamp of relais.</small></div>
  </div>
  <div class="signal-flow" aria-label="Stroomschema: ingang, LOGO-programma, uitgang en toestel">
    <div class="flow-box"><small>INGANG</small><b>I1 · drukknop</b></div><span class="flow-arrow" aria-hidden="true">→</span>
    <div class="flow-box flow-core"><small>LOGO! · PROGRAMMA</small><b>blokken + verbindingen</b></div><span class="flow-arrow" aria-hidden="true">→</span>
    <div class="flow-box"><small>UITGANG</small><b>Q1 · signaal</b></div>
  </div>
  <h4>Waar kom je het tegen?</h4>
  <p>In eenvoudige automatiseringen, zoals een verlichtingsturing, ventilatie, een kleine pompbesturing of een signaalfunctie. De concrete toepassing hangt af van het toestel, het programma en de installatie.</p>
`)}
${panel(`
  <h3>Opbouw en aansluitingen van de basismodule</h3>
  <p>De cursus toont de LOGO! als een compacte basismodule: bovenaan zitten de voedings- en ingangsklemmen, onderaan de uitgangsklemmen; op de voorkant zitten, afhankelijk van de uitvoering, het scherm, de bediening en een programmeer-/communicatieaansluiting.</p>
  <div class="logo-hardware-diagram" role="img" aria-label="Schematische voorkant van een LOGO!-basismodule met voeding, acht ingangen, scherm en toetsen, programmeerinterface en vier uitgangen">
    <div class="logo-hw-terminal logo-hw-power"><small>VOEDING</small><b>L1 / N</b><span>of L+ / M</span></div>
    <div class="logo-hw-terminal logo-hw-inputs"><small>INGANGEN</small><div>${['I1','I2','I3','I4','I5','I6','I7','I8'].map(name => `<b>${name}</b>`).join('')}</div></div>
    <div class="logo-hw-face">
      <div class="logo-hw-brand"><b>SIEMENS</b><strong>LOGO!</strong></div>
      <div class="logo-hw-face-grid"><div class="logo-hw-display"><small>DISPLAY</small><b>status · waarden<br>programma</b></div><div class="logo-hw-keypad"><small>TOETSEN</small><b>↑ ↓ ← →<br>ESC · OK</b></div></div>
      <div class="logo-hw-interface"><span>PROGRAMMEER- / COMMUNICATIE-INTERFACE</span><b>↔ PC / SOFTWARE</b></div>
      <div class="logo-hw-expansion"><span>ZIJ-INTERFACE</span><b>→ uitbreidingsmodule, indien ondersteund</b></div>
    </div>
    <div class="logo-hw-terminal logo-hw-outputs"><small>UITGANGEN</small><div>${['Q1','Q2','Q3','Q4'].map(name => `<b>${name}</b>`).join('')}</div><span>relais of transistor*</span></div>
  </div>
  <div class="logo-hardware-notes">
    <div><b>Voeding</b><p>De module krijgt de voorgeschreven voedingsspanning via de daarvoor gemarkeerde klemmen. De cursusfoto toont een bepaalde uitvoering; L1/N of L+/M is niet voor elk toestel uitwisselbaar.</p></div>
    <div><b>Ingangen I</b><p>Hier komen passende sensorsignalen binnen, zoals een drukknop of schakelaar. De cursusvoorbeelden tonen acht digitale ingangen in twee groepen van vier. De module verwerkt signalen als 0/1; ingangstype, groepering en spanningsniveau zijn toestelafhankelijk.</p></div>
    <div><b>Uitgangen Q</b><p>Deze schakelen een passende actuator of een tussenrelais. De uitgang kan bijvoorbeeld een relais- of transistortype zijn; belasting en aansluitwijze verschillen per module.</p></div>
    <div><b>Scherm, toetsen en interface</b><p>Een uitvoering met display kan waarden tonen en lokale bediening bieden. Programmeren of gegevens uitwisselen gebeurt via een voor dat model geschikte interface en software.</p></div>
    <div><b>Uitbreidingen</b><p>De cursus bespreekt digitale en analoge uitbreidingsmodules en een AS-Interface-communicatiemodule. De getoonde zij-interface, verbindingsschuif en mechanische codering helpen modules passend te koppelen; compatibiliteit en volgorde hangen af van de basismodule en generatie.</p></div>
  </div>
  ${banner('Voorbeeld uit de cursus','De afgebeelde oudere LOGO! 230RC-basismodule is een voorbeeld met voeding, acht ingangen en vier relaisuitgangen. Gebruik die waarden niet als algemene LOGO!-specificatie: lees het typenummer op het echte toestel en raadpleeg precies de bijbehorende handleiding.','tip','ℹ')}
  ${banner('Aansluiten doe je modelafhankelijk','Deze tekening benoemt onderdelen, maar is geen bedradingsschema. Sluit een echt toestel uitsluitend aan volgens de fabrikantdocumentatie, de goedgekeurde oefenopstelling en onder bevoegde begeleiding.','warn','⚠')}
`)}
${panel(`
  <h3 id="logoCoursePdfTitle">Complete LOGO!-cursus · blader en druk af</h3>
  <p class="lead">Je kunt de 40 pagina’s hier bekijken zonder een nieuw tabblad te openen. Gebruik Vorige/Volgende of vul een paginanummer in. Klik op Afdrukken om de pagina’s klaar te zetten; klik daarna op Afdrukken nu om de volledige cursus af te drukken of als PDF te bewaren.</p>
  <div class="plc-course-pdf-viewer" id="plcCoursePdfViewer" data-page-count="40">
    <div class="plc-course-pdf-toolbar" role="group" aria-label="Bediening van de cursusviewer">
      <button class="sim-btn" type="button" data-course-pdf-prev disabled>← Vorige</button>
      <label class="plc-course-pdf-page-picker">Pagina <input type="number" min="1" max="40" step="1" value="1" data-course-pdf-page-number aria-label="Paginanummer"> <span>/ 40</span></label>
      <button class="sim-btn" type="button" data-course-pdf-next>Volgende →</button>
      <button class="sim-btn primary" type="button" data-course-pdf-print>Afdrukken / bewaar als PDF</button>
    </div>
    <div class="plc-course-pdf-page-viewport" data-course-pdf-viewport role="region" tabindex="0" aria-label="Cursusviewer, pagina 1 van 40">
      <img class="plc-course-pdf-current-page" data-course-pdf-image src="assets/plc/course-pages/page-001.webp?v=course-webp-20261211-v1" width="1190" height="1684" loading="lazy" decoding="async" alt="Pagina 1 van 40 van de Complete TSmartLabs LOGO!-cursus">
    </div>
    <p class="plc-course-pdf-status" data-course-pdf-status role="status" aria-live="polite">Pagina 1 van 40. Gebruik de knoppen of voer een paginanummer in.</p>
    <div class="plc-course-pdf-actions" role="group" aria-label="Originele cursus-PDF downloaden">
      <a class="sim-btn" href="assets/plc/TSmartLabs_LOGO_Complete_Cursus.pdf" download="TSmartLabs_LOGO_Complete_Cursus.pdf">↓ Download originele PDF</a>
    </div>
    <p class="plc-course-pdf-help">De afdrukknop opent de afdrukdialoog. Kies daar je printer of ‘Opslaan als PDF’. De downloadknop bewaart de originele PDF met tekstkwaliteit.</p>
  </div>
`)}
${finish()}`;

/* LES 2 · Toestel, montage en veilige interpretatie van aansluitingen */
const m2 = () => `${chapterLine(1, 'TOESTEL & AANSLUITINGEN')}
${panel(`
  <h3>Herken eerst het exacte toestel</h3>
  <p class="lead">De cursus gebruikt een concrete, oudere LOGO!-hardwarevariant. De algemene I/O-ideeën blijven bruikbaar, maar klemmen en elektrische waarden zijn niet universeel.</p>
  <figure class="logo-photo-figure">
    <div class="logo-photo-layout">
      <div class="logo-photo-frame">
        <img src="assets/plc/logo-230rc.webp" width="600" height="600" loading="lazy" decoding="async" alt="Voorzijde van een Siemens LOGO! 230RC met display, bedieningstoetsen, voedings- en ingangsklemmen bovenaan en relaisuitgangen onderaan">
        <span class="logo-photo-marker" style="--x:26%;--y:12%" aria-hidden="true">1</span>
        <span class="logo-photo-marker" style="--x:67%;--y:12%" aria-hidden="true">2</span>
        <span class="logo-photo-marker" style="--x:43%;--y:55%" aria-hidden="true">3</span>
        <span class="logo-photo-marker" style="--x:80%;--y:56%" aria-hidden="true">4</span>
        <span class="logo-photo-marker" style="--x:56%;--y:89%" aria-hidden="true">5</span>
      </div>
      <ol class="logo-photo-key">
        <li><span aria-hidden="true">1</span><div><b>Voedingsklemmen L1 / N</b><small>De modulevoeding zit op de klemmen die bij deze uitvoering horen. Controleer spanning en aansluitwijze altijd op het volledige typenummer en in de handleiding.</small></div></li>
        <li><span aria-hidden="true">2</span><div><b>Ingangen I1–I8</b><small>Hier leest de besturing ingangssignalen. Welke signalen en spanningsniveaus zijn toegestaan, verschilt per model.</small></div></li>
        <li><span aria-hidden="true">3</span><div><b>Display</b><small>Een uitvoering met scherm kan status, waarden en lokale menu’s tonen.</small></div></li>
        <li><span aria-hidden="true">4</span><div><b>Bedieningstoetsen</b><small>Pijlen, ESC en OK helpen bij lokale navigatie; exacte menu’s hangen af van generatie en firmware.</small></div></li>
        <li><span aria-hidden="true">5</span><div><b>Uitgangen Q1–Q4</b><small>Deze specifieke 230RC heeft vier relaisuitgangen. Controleer het uitgangstype en de toegestane belasting van jouw eigen module.</small></div></li>
      </ol>
    </div>
    <figcaption>Voorbeeldfoto: Siemens LOGO! 230RC, typenummer 6ED1052-1FB00-0BA6. Beeldbron: <a href="https://www.pixelelectric.com/plc-hardware/siemens-logo-230-rc-6ed1052-1fb00-0ba6/" target="_blank" rel="noopener noreferrer">Pixel Electric</a> · modelinformatie: <a href="https://sieportal.siemens.com/en-sg/products-services/detail/6ED10521FB000BA6" target="_blank" rel="noopener noreferrer">Siemens SiePortal</a>. De nummers verwijzen naar de onderdelen in de lijst; ze zijn geen aansluitinstructie.</figcaption>
  </figure>
  <div class="table-wrap"><table class="cmp-table">
    <thead><tr><th>Controlepunt</th><th>Wat zoek je op?</th><th>Waarom?</th></tr></thead>
    <tbody>
      <tr><td>Typeaanduiding</td><td>Volledig typenummer op de voorzijde of typeplaat</td><td>Daarmee vind je de juiste handleiding en aansluittekening.</td></tr>
      <tr><td>Voeding</td><td>Toegestane voedingssoort en spanning in de toestelhandleiding</td><td>Voedingen en klemmen verschillen per uitvoering.</td></tr>
      <tr><td>Ingangen</td><td>Welke signalen en spanningsniveaus de ingang accepteert</td><td>Een ingang mag niet zomaar op een willekeurige bron worden aangesloten.</td></tr>
      <tr><td>Uitgangen</td><td>Relais- of transistoruitgang, toegestane belasting en aansluitwijze</td><td>Een uitgangstype bepaalt hoe een last veilig wordt aangestuurd.</td></tr>
    </tbody>
  </table></div>
  <h4>Montage en bedrading: de veilige werkwijze</h4>
  <ol class="safe-steps">
    <li>Werk in de les eerst met een spanningsloze opstelling en volg de afspraken van de leerkracht.</li>
    <li>Vergelijk het toestelnummer met de juiste fabrikantdocumentatie en het goedgekeurde schema.</li>
    <li>Laat de bedrading en belasting controleren vóór een bevoegde begeleider spanning laat inschakelen.</li>
    <li>Verander nooit bedrading terwijl een installatie onder spanning staat.</li>
  </ol>
  ${banner('Veiligheid','Netspanningsbedrading is geen universeel leerlingadvies. Sluit een echt toestel uitsluitend aan volgens de handleiding van precies dat model en onder bevoegde begeleiding. De oefeningen in deze module gebruiken abstracte signalen of een veilige simulatie.','warn','⚠')}
`)}
${panel(`
  <h3>Oefening: denk in signalen, niet in pinnummers</h3>
  <p>In het cursusvoorbeeld gebruiken we <strong>I1</strong> voor S1 IN/START, <strong>I2</strong> voor S2 UIT/STOP, <strong>M1</strong> als zelfhoudmerker en <strong>Q1</strong> als lampuitgang. S1 is fysiek NO; S2 is fysiek NC. De oefenbits volgen hier de toestand van die contacten.</p>
  <div class="io-plan" role="table" aria-label="Voorbeeld van een abstract I/O-plan">
    <div class="io-plan-head" role="row"><b>Adres</b><b>Signaalnaam</b><b>Betekenis in de oefening</b></div>
    <div role="row"><span>I1</span><span>S1 IN · START · NO</span><span>Maakcontact: I1 = 0 bij START los en I1 = 1 zolang START is ingedrukt.</span></div>
    <div role="row"><span>I2</span><span>S2 UIT · STOP · NC</span><span>Verbreekcontact: I2 = 1 wanneer STOP los is en het NC-contact gesloten; bij indrukken opent het contact en wordt I2 = 0.</span></div>
    <div role="row"><span>M1</span><span>K1 · MERKER</span><span>Neemt de zelfhouding over nadat de korte startpuls stopt, zolang S2 NC gesloten blijft (I2 = 1).</span></div>
    <div role="row"><span>Q1</span><span>H1 · LAMP</span><span>Uitgang volgt M1 in netwerk 2.</span></div>
  </div>
  ${banner('Onthoud','Een I/O-plan benoemt de signalen. Een echt aansluitschema bepaalt pas, voor een exact toestel en een bepaalde installatie, welke klem waar hoort.','info','i')}
`)}
${finish()}`;

/* LES 3 · STOP/RUN en programmageheugen */
const m3 = () => `${chapterLine(2, 'OPSTARTEN')}
${panel(`
  <h3>STOP en RUN</h3>
  <p class="lead">De bedrijfsmodus vertelt of de LOGO! het programma uitvoert. De precieze bediening en de menunamen kunnen per toestel en firmware verschillen.</p>
  <div class="mode-cards">
    <div class="mode-card"><span class="mode-label stop-label">STOP</span><h4>Programma niet uitvoeren</h4><p>Gebruik STOP volgens de handleiding om een programma te bekijken of te wijzigen. Hoe fysieke uitgangen zich in STOP gedragen, is toestel- en configuratieafhankelijk.</p></div>
    <div class="mode-card"><span class="mode-label run-label">RUN</span><h4>Programma uitvoeren</h4><p>De besturing leest ingangen, verwerkt de logica en werkt de uitgangen bij. In een echte installatie moet dat met een gecontroleerd programma en goedgekeurde belasting gebeuren.</p></div>
  </div>
  <h4>Geheugenkaart</h4>
  <p>Een geschikte LOGO!-geheugenkaart kan, wanneer het toestel dit ondersteunt, helpen bij het bewaren of overzetten van een programma. Compatibiliteit en exacte handelingen hangen af van het model en de firmware. Gebruik de kaart niet als vervanging voor een gecontroleerde back-up.</p>
  ${banner('Werkvolgorde','Controleer toestel en programma → kies de juiste bedrijfsmodus → test eerst veilig → laat een begeleider de echte installatie vrijgeven.','tip','✓')}
`)}
${panel(`
  <h3>Virtuele demonstratie: wat doet RUN?</h3>
  <p>In dit schermpje volgt een <em>gesimuleerde</em> Q1 de toestand van I1 wanneer RUN geselecteerd is. STOP pauzeert alleen deze demo. Dit voorspelt niet automatisch de fysieke uitgangstoestand van ieder LOGO!-model.</p>
  <div class="mode-demo sim-area" id="modeDemo">
    <div class="sim-controls"><button class="sim-btn" id="modeStop" type="button" aria-pressed="true">■ STOP</button><button class="sim-btn primary" id="modeRun" type="button" aria-pressed="false">▶ RUN</button><button class="sim-btn" id="modeInput" type="button" aria-pressed="false">I1 = 0</button></div>
    <div class="demo-status" id="modeStatus" role="status">Demo staat in STOP.</div>
    <div class="mode-flow-demo" id="modeFlowDemo" role="group" aria-label="Virtuele signaalweg van I1 via LOGO! naar Q1">
      <div class="mode-flow-node mode-input-node" id="modeInputNode">
        <small>INGANG</small><b>I1</b><span class="mode-node-state" id="modeInputState">0 · UIT</span>
      </div>
      <div class="mode-signal-line" id="modeInputWire" aria-hidden="true"><span>→</span></div>
      <div class="mode-flow-node mode-program-node" id="modeProgramNode">
        <small>LOGO! · PROGRAMMA</small><b>RUN / STOP</b><span class="mode-node-state" id="modeProgramState">STOP</span>
      </div>
      <div class="mode-signal-line" id="modeOutputWire" aria-hidden="true"><span>→</span></div>
      <div class="mode-flow-node mode-lamp-node" id="modeOutputLamp">
        <svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 4a11 11 0 0 0-7 19.5c1.5 1.2 2.5 2.8 2.8 4.5h8.4c.3-1.7 1.3-3.3 2.8-4.5A11 11 0 0 0 20 4Z"/><path d="M16 32h8m-7 4h6"/></svg>
        <small>UITGANG</small><b>Q1 · LAMP</b><span class="mode-node-state" id="modeLampState">UIT</span>
      </div>
    </div>
    <div class="io-grid mode-demo-leds">
      <div class="io-led" id="modeInputLed"><span class="dot"></span><b>I1</b><small>demo-ingang</small></div>
      <div class="io-led q" id="modeOutputLed"><span class="dot"></span><b>Q1</b><small>demo-uitgang</small></div>
    </div>
    <p class="viz-caption">Alleen een softwaredemonstratie — geen echt toestel of veiligheidsfunctie.</p>
  </div>
`)}
${finish()}`;

/* LES 4 · I/Q, 0/1 en bloknummers */
const m4 = () => `${chapterLine(3, 'I/O & PROGRAMMASTRUCTUUR')}
${panel(`
  <h3>Klemmen, digitale toestanden en functieblokken</h3>
  <p class="lead">In een digitaal programma stellen 0 en 1 twee logische toestanden voor. Ze zeggen op zichzelf niet welke spanning of welke fysieke toestand op iedere modelvariant aanwezig is.</p>
  <div class="table-wrap"><table class="cmp-table">
    <thead><tr><th>Notatie</th><th>Betekenis</th><th>Voorbeeld</th></tr></thead>
    <tbody>
      <tr><td><strong>I1, I2 …</strong></td><td>Ingangen die signalen het programma binnenbrengen.</td><td>I1 = drukknop actief (1) of niet actief (0), volgens de afgesproken logica.</td></tr>
      <tr><td><strong>Q1, Q2 …</strong></td><td>Uitgangen die door het programma worden aangestuurd.</td><td>Q1 = de oefenlamp krijgt in de simulatie een logisch aan-signaal.</td></tr>
      <tr><td><strong>B001, B002 …</strong></td><td>Voorbeeld van blokidentificaties in een programma.</td><td>Een bloknummer helpt een blok terug te vinden; toekenning kan per invoermethode verschillen.</td></tr>
    </tbody>
  </table></div>
  <p><strong>Blokdiagram lezen:</strong> signaal komt binnen op een blok, de functie verwerkt het, en de uitgang van dat blok kan naar een volgend blok of een Q-uitgang worden verbonden.</p>
`)}
${panel(`
  <h3>Van klassiek schakelschema naar LOGO!-logica</h3>
  <p class="lead">Teken eerst wat de contacten doen. Vertaal daarna de voorwaarden naar functieblokken. Een logische vertaling is geen automatisch goedgekeurd elektrisch ontwerp.</p>
  <div class="table-wrap"><table class="cmp-table">
    <thead><tr><th>Klassieke logica</th><th>Bloklogica</th><th>Voorwaarde voor Q1 = 1</th></tr></thead>
    <tbody>
      <tr><td>Twee contacten in serie</td><td><strong>EN / AND</strong></td><td>I1 = 1 én I2 = 1</td></tr>
      <tr><td>Twee contacten parallel</td><td><strong>OF / OR</strong></td><td>I1 = 1 óf I2 = 1 (of allebei)</td></tr>
    </tbody>
  </table></div>
  <div class="concept-pair">
    <div><span class="concept-symbol">I1 ─ I2</span><b>Serie → EN</b><small>Elke serievoorwaarde moet waar zijn.</small></div>
    <div><span class="concept-symbol">I1 ∥ I2</span><b>Parallel → OF</b><small>Minstens één parallelpad moet waar zijn.</small></div>
  </div>
  ${banner('Contacttest is iets anders dan fysiek NO/NC','In LAD test [I1] op bitwaarde 1 en [/I1] op bitwaarde 0. Een fysiek maak- of verbreekcontact bepaalt hoe de PLC-bit verandert; die fysieke contactkeuze en het LAD-symbool zijn dus twee aparte instellingen.','info','i')}
`)}
${panel(`
  <h3>Interactieve vertaling</h3>
  <p>Kies serie of parallel en verander I1/I2. Vergelijk de uitkomst met de waarheidstabel.</p>
  <div class="sim-area" id="convertLab">
    <div class="sim-controls"><button class="sim-btn mode-choice primary" type="button" data-convert="AND" aria-pressed="true">Serie · EN</button><button class="sim-btn mode-choice" type="button" data-convert="OR" aria-pressed="false">Parallel · OF</button></div>
    <div class="sim-controls"><button class="sim-btn" id="convertI1" type="button" aria-pressed="false">I1 = 0</button><button class="sim-btn" id="convertI2" type="button" aria-pressed="false">I2 = 0</button><span class="sim-status" id="convertResult">Formule: Q1 = I1 EN I2</span></div>
    ${fbdRuntimeMarkup({ id: 'convertFbd', block: 'B001', symbol: '&', name: 'Serie · EN', inputs: ['I1', 'I2'], output: 'Q1' })}
  </div>
`)}
${finish()}`;

function m5LadSimulatorMarkup(mode = 'startstop') {
  const isOmkeer = mode === 'omkeer';
  const exampleTitle = isOmkeer ? 'Links-Rechts · interactief LAD' : 'START-STOP · interactief LAD';
  const exampleIntro = isOmkeer
    ? 'I1 is de fysieke NC-vrijgave (los = bit 1); I2 vraagt de rechtsrichting Q1 aan en I3 vraagt de linksrichting Q2 aan. De LAD-contacttests, zelfhouding en onderlinge vergrendeling worden live gesimuleerd.'
    : 'START zit op I1 (fysiek NO) en STOP op I2 (fysiek NC). Volg hoe [I1] en het parallelle zelfhoudcontact [M1] merker M1 bedienen; daarna stuurt M1 uitgang Q1 aan.';
  const diagramLabel = isOmkeer
    ? 'Links-Rechts-omkeerschakeling in ladderdiagram; horizontaal schuiven op een smal scherm'
    : 'START-STOP in ladderdiagram; horizontaal schuiven op een smal scherm';
  const conflictMarkup = isOmkeer ? `
<div class="lad-conflict-test" data-lad-conflict-panel hidden>
      <button class="sim-btn lad-conflict-button" type="button" data-lad-conflict>⇄ Test I2 + I3 in dezelfde PLC-scan</button>
      <small>Test vanaf Q1 = 0 en Q2 = 0. Beide starttakken worden dan door hun NC-keuzecontact geblokkeerd.</small>
    </div>
    ` : '';
  const activeDiagramMarkup = isOmkeer ? `
      <svg class="lad-example-svg lad-omkeer-svg" data-lad-diagram="omkeer" viewBox="0 0 1160 560" role="img" aria-labelledby="ladOmkeerSvgTitle ladOmkeerSvgDesc">
        <title id="ladOmkeerSvgTitle">Interactief ladderdiagram voor omkeerschakeling met Q1- en Q2-vergrendeling</title>
        <desc id="ladOmkeerSvgDesc">Netwerk Q1: I1 maaktest, daarna parallel [I2] in serie met [/I3] of het zelfhoudcontact [Q1], daarna [/Q2] en de Q1-spoel. Netwerk Q2: I1, daarna parallel [I3] in serie met [/I2] of [Q2], daarna [/Q1] en de Q2-spoel. Groene lijnen tonen het actuele logische stroompad.</desc>
        <rect class="lad-svg-bg" x="0" y="0" width="1160" height="560" rx="8"/>
        <text class="lad-svg-rung-title" x="82" y="78">NETWERK 1 · Q1</text>
        <text class="lad-svg-rung-subtitle" x="1075" y="78" text-anchor="end">Q1-richting</text>
        <text class="lad-svg-rung-title" x="82" y="315">NETWERK 2 · Q2</text>
        <text class="lad-svg-rung-subtitle" x="1075" y="315" text-anchor="end">Q2-richting</text>

        <line class="lad-svg-rail" x1="70" y1="96" x2="70" y2="524"/>
        <line class="lad-svg-rail" x1="1105" y1="96" x2="1105" y2="524"/>

        <g class="lad-wire-group" aria-hidden="true">
          <line class="lad-live-wire" data-lad-wire="q1Feed" x1="70" y1="170" x2="145" y2="170"/>
          <line class="lad-live-wire" data-lad-wire="q1AfterI1" x1="169" y1="170" x2="255" y2="170"/>
          <line class="lad-live-wire" data-lad-wire="q1UpperToI2" x1="255" y1="170" x2="300" y2="170"/>
          <line class="lad-live-wire" data-lad-wire="q1AfterI2" x1="322" y1="170" x2="465" y2="170"/>
          <line class="lad-live-wire" data-lad-wire="q1AfterI3" x1="487" y1="170" x2="735" y2="170"/>
          <line class="lad-live-wire" data-lad-wire="q1BranchLeft" x1="255" y1="170" x2="255" y2="260"/>
          <line class="lad-live-wire" data-lad-wire="q1SealBefore" x1="255" y1="260" x2="420" y2="260"/>
          <line class="lad-live-wire" data-lad-wire="q1SealAfter" x1="442" y1="260" x2="735" y2="260"/>
          <line class="lad-live-wire" data-lad-wire="q1BranchJoin" x1="735" y1="170" x2="735" y2="260"/>
          <line class="lad-live-wire" data-lad-wire="q1BeforeInterlock" x1="735" y1="170" x2="790" y2="170"/>
          <line class="lad-live-wire" data-lad-wire="q1AfterInterlock" x1="812" y1="170" x2="936" y2="170"/>
          <line class="lad-live-wire" data-lad-wire="q1CoilAfter" x1="984" y1="170" x2="1105" y2="170"/>

          <line class="lad-live-wire" data-lad-wire="q2Feed" x1="70" y1="390" x2="145" y2="390"/>
          <line class="lad-live-wire" data-lad-wire="q2AfterI1" x1="169" y1="390" x2="255" y2="390"/>
          <line class="lad-live-wire" data-lad-wire="q2UpperToI3" x1="255" y1="390" x2="300" y2="390"/>
          <line class="lad-live-wire" data-lad-wire="q2AfterI3" x1="322" y1="390" x2="465" y2="390"/>
          <line class="lad-live-wire" data-lad-wire="q2AfterI2" x1="487" y1="390" x2="735" y2="390"/>
          <line class="lad-live-wire" data-lad-wire="q2BranchLeft" x1="255" y1="390" x2="255" y2="480"/>
          <line class="lad-live-wire" data-lad-wire="q2SealBefore" x1="255" y1="480" x2="420" y2="480"/>
          <line class="lad-live-wire" data-lad-wire="q2SealAfter" x1="442" y1="480" x2="735" y2="480"/>
          <line class="lad-live-wire" data-lad-wire="q2BranchJoin" x1="735" y1="390" x2="735" y2="480"/>
          <line class="lad-live-wire" data-lad-wire="q2BeforeInterlock" x1="735" y1="390" x2="790" y2="390"/>
          <line class="lad-live-wire" data-lad-wire="q2AfterInterlock" x1="812" y1="390" x2="936" y2="390"/>
          <line class="lad-live-wire" data-lad-wire="q2CoilAfter" x1="984" y1="390" x2="1105" y2="390"/>
        </g>

        <g class="lad-junctions" aria-hidden="true">
          <circle class="lad-svg-junction" data-lad-junction="q1Split" cx="255" cy="170" r="5"/>
          <circle class="lad-svg-junction" data-lad-junction="q1SealSplit" cx="255" cy="260" r="5"/>
          <circle class="lad-svg-junction" data-lad-junction="q1Join" cx="735" cy="170" r="5"/>
          <circle class="lad-svg-junction" data-lad-junction="q1SealJoin" cx="735" cy="260" r="5"/>
          <circle class="lad-svg-junction" data-lad-junction="q2Split" cx="255" cy="390" r="5"/>
          <circle class="lad-svg-junction" data-lad-junction="q2SealSplit" cx="255" cy="480" r="5"/>
          <circle class="lad-svg-junction" data-lad-junction="q2Join" cx="735" cy="390" r="5"/>
          <circle class="lad-svg-junction" data-lad-junction="q2SealJoin" cx="735" cy="480" r="5"/>
        </g>

        <g class="lad-svg-contact" data-lad-contact="q1I1" aria-label="I1-maaktest, waar wanneer bit I1 gelijk is aan 1">
          <text class="lad-svg-contact-label" x="157" y="132">[I1]</text><line class="lad-contact-bar" x1="145" y1="150" x2="145" y2="190"/><line class="lad-contact-bar" x1="169" y1="150" x2="169" y2="190"/>
        </g>
        <g class="lad-svg-contact" data-lad-contact="q1I2" aria-label="I2-maaktest, waar wanneer bit I2 gelijk is aan 1">
          <text class="lad-svg-contact-label" x="311" y="132">[I2]</text><line class="lad-contact-bar" x1="300" y1="150" x2="300" y2="190"/><line class="lad-contact-bar" x1="322" y1="150" x2="322" y2="190"/>
        </g>
        <g class="lad-svg-contact is-nc" data-lad-contact="q1I3" aria-label="I3-verbreektest, waar wanneer bit I3 gelijk is aan 0">
          <text class="lad-svg-contact-label" x="476" y="132">[/I3]</text><line class="lad-contact-bar" x1="465" y1="150" x2="465" y2="190"/><line class="lad-contact-bar" x1="487" y1="150" x2="487" y2="190"/><line class="lad-contact-slash" x1="464" y1="187" x2="488" y2="153"/>
        </g>
        <g class="lad-svg-contact" data-lad-contact="q1Seal" aria-label="Q1-zelfhoudcontact, waar wanneer uitgang Q1 aan is">
          <text class="lad-svg-contact-label" x="431" y="300">[Q1]</text><line class="lad-contact-bar" x1="420" y1="240" x2="420" y2="280"/><line class="lad-contact-bar" x1="442" y1="240" x2="442" y2="280"/>
        </g>
        <g class="lad-svg-contact is-nc" data-lad-contact="q1Interlock" aria-label="Q2-verbreekcontact als onderlinge vergrendeling, waar wanneer Q2 uit is">
          <text class="lad-svg-contact-label" x="801" y="132">[/Q2]</text><line class="lad-contact-bar" x1="790" y1="150" x2="790" y2="190"/><line class="lad-contact-bar" x1="812" y1="150" x2="812" y2="190"/><line class="lad-contact-slash" x1="789" y1="187" x2="813" y2="153"/>
        </g>
        <g class="lad-svg-coil" data-lad-coil="Q1" aria-label="Q1-spoel, uitgang uit">
          <text class="lad-svg-coil-label" x="960" y="132">( Q1 )</text><ellipse cx="960" cy="170" rx="24" ry="20"/><text class="lad-svg-coil-state" x="960" y="175">Q1</text>
        </g>

        <g class="lad-svg-contact" data-lad-contact="q2I1" aria-label="I1-maaktest, waar wanneer bit I1 gelijk is aan 1">
          <text class="lad-svg-contact-label" x="157" y="352">[I1]</text><line class="lad-contact-bar" x1="145" y1="370" x2="145" y2="410"/><line class="lad-contact-bar" x1="169" y1="370" x2="169" y2="410"/>
        </g>
        <g class="lad-svg-contact" data-lad-contact="q2I3" aria-label="I3-maaktest, waar wanneer bit I3 gelijk is aan 1">
          <text class="lad-svg-contact-label" x="311" y="352">[I3]</text><line class="lad-contact-bar" x1="300" y1="370" x2="300" y2="410"/><line class="lad-contact-bar" x1="322" y1="370" x2="322" y2="410"/>
        </g>
        <g class="lad-svg-contact is-nc" data-lad-contact="q2I2" aria-label="I2-verbreektest, waar wanneer bit I2 gelijk is aan 0">
          <text class="lad-svg-contact-label" x="476" y="352">[/I2]</text><line class="lad-contact-bar" x1="465" y1="370" x2="465" y2="410"/><line class="lad-contact-bar" x1="487" y1="370" x2="487" y2="410"/><line class="lad-contact-slash" x1="464" y1="407" x2="488" y2="373"/>
        </g>
        <g class="lad-svg-contact" data-lad-contact="q2Seal" aria-label="Q2-zelfhoudcontact, waar wanneer uitgang Q2 aan is">
          <text class="lad-svg-contact-label" x="431" y="520">[Q2]</text><line class="lad-contact-bar" x1="420" y1="460" x2="420" y2="500"/><line class="lad-contact-bar" x1="442" y1="460" x2="442" y2="500"/>
        </g>
        <g class="lad-svg-contact is-nc" data-lad-contact="q2Interlock" aria-label="Q1-verbreekcontact als onderlinge vergrendeling, waar wanneer Q1 uit is">
          <text class="lad-svg-contact-label" x="801" y="352">[/Q1]</text><line class="lad-contact-bar" x1="790" y1="370" x2="790" y2="410"/><line class="lad-contact-bar" x1="812" y1="370" x2="812" y2="410"/><line class="lad-contact-slash" x1="789" y1="407" x2="813" y2="373"/>
        </g>
        <g class="lad-svg-coil" data-lad-coil="Q2" aria-label="Q2-spoel, uitgang uit">
          <text class="lad-svg-coil-label" x="960" y="352">( Q2 )</text><ellipse cx="960" cy="390" rx="24" ry="20"/><text class="lad-svg-coil-state" x="960" y="395">Q2</text>
        </g>
        <text class="lad-svg-legend" x="82" y="545">Serie = EN · parallel = OF · contact met slash test bitwaarde 0 · Q1/Q2-contact = zelfhouding of vergrendeling</text>
      </svg>
      ` : `
      <svg class="lad-example-svg lad-startstop-svg" data-lad-diagram="startstop" viewBox="0 0 1160 560" role="img" aria-labelledby="ladStartStopSvgTitle ladStartStopSvgDesc">
        <title id="ladStartStopSvgTitle">Interactief ladderdiagram voor START-STOP met M1-zelfhouding en Q1-uitgang</title>
        <desc id="ladStartStopSvgDesc">Netwerk 1: de LAD-maaktest [I2] geeft de NC-stopkring vrij; daarna staan [I1] START en het parallelle [M1]-zelfhoudcontact voor de M1-spoel. Netwerk 2 gebruikt [M1] om uitgang Q1 te schakelen. Groene lijnen tonen de actuele logische stroom.</desc>
        <rect class="lad-svg-bg" x="0" y="0" width="1160" height="560" rx="8"/>
        <text class="lad-svg-rung-title" x="82" y="78">NETWERK 1 · M1 ZELFHOUD</text>
        <text class="lad-svg-rung-subtitle" x="1075" y="78" text-anchor="end">START-STOP</text>
        <text class="lad-svg-rung-title" x="82" y="315">NETWERK 2 · M1 → Q1</text>
        <text class="lad-svg-rung-subtitle" x="1075" y="315" text-anchor="end">Q1-uitgang</text>
        <line class="lad-svg-rail" x1="70" y1="96" x2="70" y2="524"/>
        <line class="lad-svg-rail" x1="1105" y1="96" x2="1105" y2="524"/>
        <g class="lad-wire-group" aria-hidden="true">
          <line class="lad-live-wire" data-lad-wire="ssR1Feed" x1="70" y1="170" x2="145" y2="170"/>
          <line class="lad-live-wire" data-lad-wire="ssR1AfterI2" x1="169" y1="170" x2="255" y2="170"/>
          <line class="lad-live-wire" data-lad-wire="ssR1ToI1" x1="255" y1="170" x2="300" y2="170"/>
          <line class="lad-live-wire" data-lad-wire="ssR1AfterI1" x1="322" y1="170" x2="735" y2="170"/>
          <line class="lad-live-wire" data-lad-wire="ssR1BranchLeft" x1="255" y1="170" x2="255" y2="260"/>
          <line class="lad-live-wire" data-lad-wire="ssR1SealBefore" x1="255" y1="260" x2="420" y2="260"/>
          <line class="lad-live-wire" data-lad-wire="ssR1SealAfter" x1="442" y1="260" x2="735" y2="260"/>
          <line class="lad-live-wire" data-lad-wire="ssR1BranchJoin" x1="735" y1="170" x2="735" y2="260"/>
          <line class="lad-live-wire" data-lad-wire="ssR1ToCoil" x1="735" y1="170" x2="936" y2="170"/>
          <line class="lad-live-wire" data-lad-wire="ssR1AfterCoil" x1="984" y1="170" x2="1105" y2="170"/>
          <line class="lad-live-wire" data-lad-wire="ssR2Feed" x1="70" y1="415" x2="300" y2="415"/>
          <line class="lad-live-wire" data-lad-wire="ssR2AfterM1" x1="322" y1="415" x2="936" y2="415"/>
          <line class="lad-live-wire" data-lad-wire="ssR2AfterCoil" x1="984" y1="415" x2="1105" y2="415"/>
        </g>
        <g class="lad-junctions" aria-hidden="true">
          <circle class="lad-svg-junction" data-lad-junction="ssR1Split" cx="255" cy="170" r="5"/>
          <circle class="lad-svg-junction" data-lad-junction="ssR1SealSplit" cx="255" cy="260" r="5"/>
          <circle class="lad-svg-junction" data-lad-junction="ssR1Join" cx="735" cy="170" r="5"/>
          <circle class="lad-svg-junction" data-lad-junction="ssR1SealJoin" cx="735" cy="260" r="5"/>
        </g>
        <g class="lad-svg-contact" data-lad-contact="ssStopI2" aria-label="I2-maaktest, waar zolang de fysieke STOP-NC gesloten is">
          <text class="lad-svg-contact-label" x="157" y="132">[I2]</text><line class="lad-contact-bar" x1="145" y1="150" x2="145" y2="190"/><line class="lad-contact-bar" x1="169" y1="150" x2="169" y2="190"/>
        </g>
        <g class="lad-svg-contact" data-lad-contact="ssStartI1" aria-label="I1-maakcontact voor START">
          <text class="lad-svg-contact-label" x="311" y="132">[I1]</text><line class="lad-contact-bar" x1="300" y1="150" x2="300" y2="190"/><line class="lad-contact-bar" x1="322" y1="150" x2="322" y2="190"/>
        </g>
        <g class="lad-svg-contact" data-lad-contact="ssHoldM1" aria-label="M1-zelfhoudcontact">
          <text class="lad-svg-contact-label" x="431" y="300">[M1]</text><line class="lad-contact-bar" x1="420" y1="240" x2="420" y2="280"/><line class="lad-contact-bar" x1="442" y1="240" x2="442" y2="280"/>
        </g>
        <g class="lad-svg-coil" data-lad-coil="M1" aria-label="M1-merker, uit">
          <text class="lad-svg-coil-label" x="960" y="132">( M1 )</text><ellipse cx="960" cy="170" rx="24" ry="20"/><text class="lad-svg-coil-state" x="960" y="175">M1</text>
        </g>
        <g class="lad-svg-contact" data-lad-contact="ssOutputM1" aria-label="M1-maakcontact in het Q1-uitgangsnetwerk">
          <text class="lad-svg-contact-label" x="311" y="377">[M1]</text><line class="lad-contact-bar" x1="300" y1="395" x2="300" y2="435"/><line class="lad-contact-bar" x1="322" y1="395" x2="322" y2="435"/>
        </g>
        <g class="lad-svg-coil" data-lad-coil="Q1" aria-label="Q1-uitgang, uit">
          <text class="lad-svg-coil-label" x="960" y="377">( Q1 )</text><ellipse cx="960" cy="415" rx="24" ry="20"/><text class="lad-svg-coil-state" x="960" y="420">Q1</text>
        </g>
        <text class="lad-svg-legend" x="82" y="545">[I2] is waar zolang STOP-NC gesloten is · [I1] START en [M1] zelfhouding lopen parallel · M1 stuurt Q1</text>
      </svg>
      `;
  const compareRows = isOmkeer ? `
      <div class="lad-fbd-compare-row" data-lad-compare="omkeer" hidden>
        <div class="lad-fbd-compare-cell"><small>LAD · NETWERK Q1</small><code>[I1] EN (([I2] EN [/I3]) OF [Q1]) EN [/Q2] → (Q1)</code></div>
        <span class="lad-fbd-compare-arrow" aria-hidden="true">↔</span>
        <div class="lad-fbd-compare-cell"><small>FBD-EQUIVALENT · Q1</small><code>Q1 = I1 EN NIET Q2 EN (Q1 OF (I2 EN NIET I3))</code></div>
      </div>
      <div class="lad-fbd-compare-row" data-lad-compare="omkeer" hidden>
        <div class="lad-fbd-compare-cell"><small>LAD · NETWERK Q2</small><code>[I1] EN (([I3] EN [/I2]) OF [Q2]) EN [/Q1] → (Q2)</code></div>
        <span class="lad-fbd-compare-arrow" aria-hidden="true">↔</span>
        <div class="lad-fbd-compare-cell"><small>FBD-EQUIVALENT · Q2</small><code>Q2 = I1 EN NIET Q1 EN (Q2 OF (I3 EN NIET I2))</code></div>
      </div>
      ` : `
      <div class="lad-fbd-compare-row" data-lad-compare="startstop">
        <div class="lad-fbd-compare-cell"><small>LAD · NETWERK 1 · M1</small><code>[I2] EN ([I1] OF [M1]) → (M1)</code></div>
        <span class="lad-fbd-compare-arrow" aria-hidden="true">↔</span>
        <div class="lad-fbd-compare-cell"><small>FBD-EQUIVALENT · ZELFHOUD</small><code>M1 volgend = I2 EN (I1 OF M1)</code></div>
      </div>
      <div class="lad-fbd-compare-row" data-lad-compare="startstop">
        <div class="lad-fbd-compare-cell"><small>LAD · NETWERK 2 · Q1</small><code>[M1] → (Q1)</code></div>
        <span class="lad-fbd-compare-arrow" aria-hidden="true">↔</span>
        <div class="lad-fbd-compare-cell"><small>FBD-EQUIVALENT · UITGANG</small><code>Q1 = M1</code></div>
      </div>
      `;
  const compareLabel = isOmkeer
    ? 'Vergelijk het Links-Rechts-ladderdiagram met de equivalente FBD-logica'
    : 'Vergelijk het START-STOP-ladderdiagram met de equivalente FBD-logica';
  const compareNote = isOmkeer
    ? 'Vergelijk de twee Links-Rechts-netwerken met de FBD-preset en de top-down stuurkring hierboven.'
    : 'Vergelijk de START-STOP-netwerken met de FBD-preset hieronder. Fysieke contactwerking en LAD-bittests zijn niet hetzelfde.';
  const practiceMarkup = isOmkeer ? `
<div class="lad-practice-steps" data-lad-steps="omkeer" hidden><b>Probeer</b><ol>
      <li>Laat I1 los en druk I2 kort in: Q1 trekt aan. Laat I2 los; het [Q1]-contact houdt de uitgang vast.</li>
      <li>Druk I3 terwijl Q1 nog aan is: [/Q1] blokkeert Q2. Druk daarna I1 in om de NC-vrijgave te openen en beide uitgangen te stoppen.</li>
      <li>Laat I1 los en druk I3 kort in: nu trekt Q2 aan en houdt [Q2] zichzelf vast. Reset daarna en klik op ‘Test I2 + I3’ om te zien dat beide aanvragen in dezelfde scan geen richting starten.</li>
    </ol></div>
    ` : `
    <div class="lad-practice-steps" data-lad-steps="startstop"><b>Probeer</b><ol>
      <li>Laat STOP los: I2 NC is gesloten en de PLC-bit I2 = 1. Druk START (I1) kort in; M1 en Q1 worden actief.</li>
      <li>Laat START los: I1 wordt 0, maar het parallelcontact [M1] houdt M1 vast. Q1 volgt M1 in netwerk 2.</li>
      <li>Druk STOP in: het fysieke NC-contact opent, I2 wordt 0 en M1/Q1 vallen af. Laat STOP los; M1 blijft uit tot een nieuwe START-puls.</li>
    </ol></div>
    `;
  const signalMarkup = isOmkeer ? `
      <div class="lad-sim-signal input" id="ladSignalI1"><span class="lad-sim-dot"></span><b>I1</b><small data-lad-signal-label="I1">NC-vrijgave</small><strong id="ladSignalValueI1">1</strong></div>
      <div class="lad-sim-signal input" id="ladSignalI2"><span class="lad-sim-dot"></span><b>I2</b><small data-lad-signal-label="I2">aanvraag Q1</small><strong id="ladSignalValueI2">0</strong></div>
      <div class="lad-sim-signal input" id="ladSignalI3"><span class="lad-sim-dot"></span><b>I3</b><small data-lad-signal-label="I3">aanvraag Q2</small><strong id="ladSignalValueI3">0</strong></div>
      <div class="lad-sim-signal output" id="ladSignalQ1"><span class="lad-sim-dot"></span><b>Q1</b><small>rechts · K1</small><strong id="ladSignalValueQ1">0</strong></div>
      <div class="lad-sim-signal output" id="ladSignalQ2"><span class="lad-sim-dot"></span><b>Q2</b><small>links · K2</small><strong id="ladSignalValueQ2">0</strong></div>
    ` : `
      <div class="lad-sim-signal input" id="ladSignalI1"><span class="lad-sim-dot"></span><b>I1</b><small data-lad-signal-label="I1">START · NO</small><strong id="ladSignalValueI1">0</strong></div>
      <div class="lad-sim-signal input" id="ladSignalI2"><span class="lad-sim-dot"></span><b>I2</b><small data-lad-signal-label="I2">STOP-vrijgave · NC</small><strong id="ladSignalValueI2">1</strong></div>
      <div class="lad-sim-signal output" id="ladSignalM1"><span class="lad-sim-dot"></span><b>M1</b><small>zelfhouding</small><strong id="ladSignalValueM1">0</strong></div>
      <div class="lad-sim-signal output" id="ladSignalQ1"><span class="lad-sim-dot"></span><b>Q1</b><small>uitgang</small><strong id="ladSignalValueQ1">0</strong></div>
    `;
  const drawBuilderIntro = isOmkeer
    ? 'Deze LAD-werkruimte opent met het Links-Rechts-cursusvoorbeeld. Teken ook digitale schakelingen met contacten, parallelpaden, spoelen, flankdetectie, RS/SR-geheugen, timers en tellers. PT/PV stel je in na selectie. Het blijft een veilige simulatie; er wordt niets naar een toestel geschreven.'
    : 'Deze LAD-werkruimte opent met het START-STOP-cursusvoorbeeld. Teken ook digitale schakelingen met contacten, parallelpaden, spoelen, flankdetectie, RS/SR-geheugen, timers en tellers. PT/PV stel je in na selectie. Het blijft een veilige simulatie; er wordt niets naar een toestel geschreven.';
  const drawPresetButtons = isOmkeer
    ? '<button class="sim-btn" type="button" data-lad-canvas-preset="omkeer">↓ Cursusvoorbeeld Links-Rechts</button>'
    : '<button class="sim-btn" type="button" data-lad-canvas-preset="worksheet1">↓ Werkblad START-STOP 1</button><button class="sim-btn" type="button" data-lad-canvas-preset="worksheet2">↓ Werkblad START-STOP 2</button><button class="sim-btn" type="button" data-lad-canvas-preset="startstop">↓ Cursusvoorbeeld START-STOP</button>';
  return `
  <div class="lad-omkeer-lab sim-area" id="ladOmkeerLab" data-default-mode="${mode}" aria-labelledby="ladExampleHeading">
    <h3 id="ladExampleHeading">${isOmkeer ? 'Bekijk en simuleer Links-Rechts in LAD' : 'Bekijk en simuleer START-STOP in LAD'}</h3>
    <p class="lead" id="ladExampleIntro">${exampleIntro}</p>
    <div class="lad-example-toolbar"><span class="lad-current-example" id="ladCurrentExample">${exampleTitle}</span></div>
    <div class="lad-input-controls" role="group" aria-label="Druk en houd de PLC-ingangen in om het gekozen LAD-voorbeeld te bedienen">
      <div class="lad-input-control" data-lad-input-card="I1">
        <button class="lad-input-button" type="button" data-lad-input="I1" aria-pressed="false" aria-label="I1 START, fysiek NO. Los is PLC-bit 0; indrukken maakt de bit 1.">
          <span class="lad-input-button-head"><b>I1 · START</b><span>NO</span></span>
          <span class="lad-input-button-help">Druk kort in · start M1/Q1</span>
        </button>
        <small class="lad-input-bit" id="ladBitI1">PLC-bit I1 = 0 · NO open</small>
      </div>
      <div class="lad-input-control" data-lad-input-card="I2">
        <button class="lad-input-button" type="button" data-lad-input="I2" aria-pressed="false" aria-label="I2 STOP-vrijgave, fysiek NC. In rust is de PLC-bit 1; indrukken opent het contact en maakt de bit 0.">
          <span class="lad-input-button-head"><b>I2 · STOP-VRIJGAVE</b><span>NC</span></span>
          <span class="lad-input-button-help">Druk in om STOP te activeren</span>
        </button>
        <small class="lad-input-bit" id="ladBitI2">PLC-bit I2 = 1 · NC gesloten</small>
      </div>
      <div class="lad-input-control" data-lad-input-card="I3" hidden>
        <button class="lad-input-button" type="button" data-lad-input="I3" aria-pressed="false" aria-label="I3, niet gebruikt in START-STOP.">
          <span class="lad-input-button-head"><b>I3 · NIET GEBRUIKT</b><span>—</span></span>
          <span class="lad-input-button-help">Niet gebruikt in dit voorbeeld</span>
        </button>
        <small class="lad-input-bit" id="ladBitI3">PLC-bit I3 = 0</small>
      </div>
      <button class="sim-btn danger lad-reset-button" type="button" data-lad-reset>↺ Reset START-STOP</button>
    </div>
    ${conflictMarkup}

    <div class="lad-diagram-scroll" role="region" tabindex="0" aria-label="${diagramLabel}">
      ${activeDiagramMarkup}
    </div>



    <div class="lad-sim-signals" role="group" aria-label="Live PLC-bitwaarden en uitgangen">
      ${signalMarkup}
    </div>
    <div class="demo-status lad-sim-status" id="ladOmkeerStatus" role="status" aria-live="polite">${isOmkeer ? "Gereed: I1 NC is gesloten (bit 1); I2 en I3 zijn los. Kies een richting." : "START los: I1 = 0. STOP vrij: I2 NC is gesloten, dus I2 = 1. M1 en Q1 zijn uit."}</div>

    <div class="lad-fbd-compare" aria-label="${compareLabel}">
      <div class="lad-fbd-compare-heading"><b>Van LAD naar FBD · dezelfde logica, andere weergave</b><span>Seriecontacten worden EN · parallelpaden worden OF · een slashcontact wordt NIET.</span></div>
      <p class="lad-fbd-compare-note" id="ladFbdCompareNote">${compareNote}</p>
      ${compareRows}
    </div>
    ${practiceMarkup}
    <section class="lad-draw-builder" id="ladCanvasBuilder" data-default-preset="${mode}" aria-labelledby="ladCanvasHeading">
      <div class="lad-draw-builder-heading">
        <div><h4 id="ladCanvasHeading">Teken zelf een LAD-programma</h4><p>${drawBuilderIntro}</p></div>
      </div>
      <div class="lad-draw-actions" role="group" aria-label="LAD-programma en werkruimte">
        ${drawPresetButtons}
        <button class="sim-btn lad-draw-fullscreen" type="button" data-lad-canvas-fullscreen aria-pressed="false">⛶ Volledig scherm</button>
        <button class="sim-btn" type="button" data-lad-canvas-clear>Wis alles</button>
        <button class="sim-btn" type="button" data-lad-canvas-delete-edge disabled>Verwijder draad</button>
        <button class="sim-btn" type="button" data-lad-canvas-delete-node disabled>Verwijder element</button>
        <button class="sim-btn danger" type="button" data-lad-canvas-reset>↺ Reset simulatie</button>
      </div>
      <div class="lad-draw-palette" role="group" aria-label="Plaats LAD-elementen">
        <span class="lad-draw-palette-title">PLAATS ELEMENT:</span>
        <label class="lad-draw-signal-picker">Nieuw contact<select id="ladCanvasNewSignal"><option>I1</option><option>I2</option><option>I3</option><option>Q1</option><option>Q2</option><option>M1</option><option>M2</option><option>M3</option><option>M4</option><option>M5</option><option>M6</option><option>T1</option><option>T2</option><option>T3</option><option>C1</option><option>C2</option><option>C3</option><option>P1</option><option>P2</option><option>P3</option></select></label>
        <div class="lad-draw-palette-group" role="group" aria-label="Contacten en parallelvertakking">
          <span class="lad-draw-palette-group-title">CONTACTEN &amp; PARALLEL</span>
          <button class="lad-draw-tool" type="button" data-lad-canvas-add="NO"><b>[I]</b><span>Maakcontact</span></button>
          <button class="lad-draw-tool" type="button" data-lad-canvas-add="NC"><b>[/I]</b><span>Verbreekcontact</span></button>
          <button class="lad-draw-tool" type="button" data-lad-canvas-add="J"><b>●</b><span>Parallelpunt · OF</span></button>
        </div>
        <div class="lad-draw-palette-group" role="group" aria-label="Uitgangs- en merkerspoelen">
          <span class="lad-draw-palette-group-title">SPOELEN</span>
          <button class="lad-draw-tool" type="button" data-lad-canvas-add-coil="Q1"><b>(Q1)</b><span>Spoel Q1</span></button>
          <button class="lad-draw-tool" type="button" data-lad-canvas-add-coil="Q2"><b>(Q2)</b><span>Spoel Q2</span></button>
          <button class="lad-draw-tool" type="button" data-lad-canvas-add-coil="M1"><b>(M1)</b><span>Spoel M1</span></button>
        </div>
        <div class="lad-draw-palette-group" role="group" aria-label="Timerblokken">
          <span class="lad-draw-palette-group-title">TIMERS</span>
          <button class="lad-draw-tool" type="button" data-lad-canvas-add="TON"><b>TON</b><span>Inschakelvertraging</span></button>
          <button class="lad-draw-tool" type="button" data-lad-canvas-add="TONR"><b>TONR</b><span>Retentieve inschakelvertraging</span></button>
          <button class="lad-draw-tool" type="button" data-lad-canvas-add="TOF"><b>TOF</b><span>Uitschakelvertraging</span></button>
          <button class="lad-draw-tool" type="button" data-lad-canvas-add="TP"><b>TP</b><span>Pulsgever</span></button>
        </div>
        <div class="lad-draw-palette-group" role="group" aria-label="Tellerblokken">
          <span class="lad-draw-palette-group-title">TELLERS</span>
          <button class="lad-draw-tool" type="button" data-lad-canvas-add="CTU"><b>CTU</b><span>Opwaartse teller</span></button>
          <button class="lad-draw-tool" type="button" data-lad-canvas-add="CTD"><b>CTD</b><span>Neerwaartse teller</span></button>
        </div>
        <div class="lad-draw-palette-group" role="group" aria-label="Set- en resetgeheugen">
          <span class="lad-draw-palette-group-title">GEHEUGEN</span>
          <button class="lad-draw-tool" type="button" data-lad-canvas-add="RS"><b>RS</b><span>Resetprioriteit</span></button>
          <button class="lad-draw-tool" type="button" data-lad-canvas-add="SR"><b>SR</b><span>Setprioriteit</span></button>
        </div>
        <div class="lad-draw-palette-group" role="group" aria-label="Flankdetectieblokken">
          <span class="lad-draw-palette-group-title">FLANKDETECTIE</span>
          <button class="lad-draw-tool" type="button" data-lad-canvas-add="R_TRIG"><b>R↑</b><span>Opgaande flank</span></button>
          <button class="lad-draw-tool" type="button" data-lad-canvas-add="F_TRIG"><b>F↓</b><span>Dalende flank</span></button>
        </div>
      </div>
      <div class="lad-draw-config" id="ladCanvasNodeEditor" aria-live="polite">
        <b id="ladCanvasSelectedLabel">Geen element geselecteerd</b>
        <label>Contacttest<select id="ladCanvasNodeType" disabled><option value="NO">Maakcontact · [I]</option><option value="NC">Verbreekcontact · [/I]</option></select></label>
        <label>Signaal<select id="ladCanvasNodeSignal" disabled><option>I1</option><option>I2</option><option>I3</option><option>Q1</option><option>Q2</option><option>M1</option><option>M2</option><option>M3</option><option>M4</option><option>M5</option><option>M6</option><option>T1</option><option>T2</option><option>T3</option><option>C1</option><option>C2</option><option>C3</option><option>P1</option><option>P2</option><option>P3</option></select></label>
        <label id="ladCanvasPresetWrap" hidden>PT / PV <input id="ladCanvasPreset" type="number" min="0.1" max="3600" step="0.1" value="3" disabled></label>
        <small id="ladCanvasConfigHint">Selecteer een contact of functieblok in het raster om de instellingen te wijzigen; klik op × om een element te wissen.</small>
      </div>
      <div class="lad-canvas-scroll" role="region" tabindex="0" aria-label="LAD-raster. Verbind een uitgangspin rechts met een ingangspin links.">
        <svg class="lad-canvas-svg" id="ladCanvasSvg" viewBox="0 0 1120 560" role="img" aria-label="Leeg LAD-raster met voedingsrail L+ en nulrail N"></svg>
      </div>
      <p class="lad-canvas-hint" id="ladCanvasHint">Leeg raster. Kies contacten, functieblokken of spoelen. Verbind uitgangspin → ingangspin; houd de testsignalen kort ingedrukt voor flank- en telfuncties.</p>
      <div class="lad-canvas-live">
        <div class="lad-canvas-input-bank" role="group" aria-label="Momentane testsignalen voor de LAD-simulatie">
          <div class="lad-canvas-input-control"><button class="lad-canvas-input" type="button" data-lad-canvas-input="I1" aria-pressed="false"><b>I1</b><strong data-lad-canvas-bit="I1">0</strong><small data-lad-canvas-role="I1">Ingang I1</small></button><label>Fysiek<select data-lad-canvas-physical="I1"><option value="NO" selected>NO</option><option value="NC">NC</option></select></label></div>
          <div class="lad-canvas-input-control"><button class="lad-canvas-input" type="button" data-lad-canvas-input="I2" aria-pressed="false"><b>I2</b><strong data-lad-canvas-bit="I2">0</strong><small data-lad-canvas-role="I2">Ingang I2</small></button><label>Fysiek<select data-lad-canvas-physical="I2"><option value="NO" selected>NO</option><option value="NC">NC</option></select></label></div>
          <div class="lad-canvas-input-control"><button class="lad-canvas-input" type="button" data-lad-canvas-input="I3" aria-pressed="false"><b>I3</b><strong data-lad-canvas-bit="I3">0</strong><small data-lad-canvas-role="I3">Ingang I3</small></button><label>Fysiek<select data-lad-canvas-physical="I3"><option value="NO" selected>NO</option><option value="NC">NC</option></select></label></div>
        </div>
        <div class="lad-canvas-output-bank" role="group" aria-label="Simulatie-uitgangen">
          <div class="lad-canvas-output" data-lad-canvas-output="M1"><span></span><b>M1</b><strong>0</strong></div>
          <div class="lad-canvas-output" data-lad-canvas-output="Q1"><span></span><b>Q1</b><strong>0</strong></div>
          <div class="lad-canvas-output" data-lad-canvas-output="Q2"><span></span><b>Q2</b><strong>0</strong></div>
        </div>
      </div>
      <p class="lad-canvas-status" id="ladCanvasStatus" role="status" aria-live="polite">Nog geen LAD-elementen geplaatst.</p>
    </section>

    <p class="lad-sim-footnote">Veilige leersimulatie van PLC-bitlogica voor het gekozen voorbeeld. De uitgangen zijn alleen virtueel; dit is geen bedradingsinstructie en er wordt niets naar een PLC-toestel geschreven.</p>
  </div>
`;
}

/* LES 6 · START-STOP stap voor stap vertalen naar FBD en LAD */
const m5 = () => `${chapterLine(5, 'START-STOP → FBD & LAD')}
${panel(`
  <h3>Voorbeeld uit de cursus: start-stopkring naar FBD en ladder</h3>
  <p class="lead">Je hebt in het vorige onderdeel de EN/OF/NIET-functies, LAD-contacttests, spoelen en FBD-pinnen leren lezen. Nu pas je die kennis toe: eerst in een begeleid START-STOP-voorbeeld, daarna in de twee opdrachten van het meegeleverde werkblad en ten slotte in de vrije LAD- en FBD-werkplaatsen. Dit cursusvoorbeeld gebruikt START → I1 (fysiek maakcontact NO) en STOP → I2 (fysiek verbreekcontact NC); het werkblad gebruikt STOP → I1 en START → I2. De nummering is een afspraak, geen vaste functie van I1 of I2.</p>
  <div class="ss-source-grid">
    <section class="ss-source-card">
      <h4>1 · Klassieke stroomkring: EPLAN-start-stop · zonder noodstop</h4>
      <div class="ss-svg-scroll">
        <svg class="ss-svg ss-circuit-eplan" viewBox="0 0 760 560" role="img" aria-labelledby="ssCircuitTitle ssCircuitDesc">
          <title id="ssCircuitTitle">Start-stopstroomkring met S2 STOP fysiek NC, S1 START fysiek NO, K1-zelfhouding en H1-lamp</title>
          <desc id="ssCircuitDesc">L1 en N vormen de voedingsrails. Links staat S2 STOP met fysiek NC-contact 11-12. Daaronder staat S1 START met fysiek NO-contact 13-14 parallel aan K1-zelfhoudcontact 13-14. Deze tak stuurt K1-spoel A1-A2. Rechts schakelt K1-contact 23-24 signaallamp H1 via X1-X2. Er is geen noodstop toegevoegd.</desc>
          <text class="ss-eplan-label" x="56" y="27">L</text><text class="ss-eplan-label ss-eplan-right" x="704" y="27">L</text>
          <path class="ss-eplan-wire" d="M28 42 H54 M28 42 L39 36 M28 42 L39 48 M706 42 H732 M732 42 L721 36 M732 42 L721 48"/><line class="ss-eplan-rail" x1="54" y1="42" x2="706" y2="42"/>
          <line class="ss-eplan-wire" x1="190" y1="42" x2="190" y2="102"/>
          <path class="ss-eplan-contact" d="M190 102 V116 H202"/><line class="ss-eplan-blade-closed" x1="190" y1="160" x2="202" y2="116"/>
          <line class="ss-eplan-wire" x1="190" y1="160" x2="190" y2="220"/>
          <text class="ss-eplan-label ss-eplan-left" x="136" y="135">S2</text><text class="ss-eplan-small ss-eplan-left" x="136" y="151">STOP · NC</text><line class="ss-eplan-mechanical" x1="145" y1="139" x2="188" y2="139"/>
          <text class="ss-eplan-terminal" x="210" y="112">11</text><text class="ss-eplan-terminal" x="210" y="169">12</text>
          <line class="ss-eplan-wire" x1="190" y1="220" x2="190" y2="270"/><line class="ss-eplan-wire" x1="190" y1="220" x2="330" y2="220"/><line class="ss-eplan-wire" x1="330" y1="220" x2="330" y2="270"/><circle class="ss-eplan-junction" cx="190" cy="220" r="5"/>
          <line class="ss-eplan-contact" x1="190" y1="270" x2="190" y2="284"/><line class="ss-eplan-blade-open" x1="173" y1="258" x2="190" y2="314"/>
          <line class="ss-eplan-wire" x1="190" y1="314" x2="190" y2="365"/>
          <text class="ss-eplan-label ss-eplan-left" x="136" y="290">S1</text><text class="ss-eplan-small ss-eplan-left" x="136" y="306">START · NO</text><line class="ss-eplan-mechanical" x1="145" y1="294" x2="177" y2="294"/>
          <text class="ss-eplan-terminal" x="210" y="279">13</text><text class="ss-eplan-terminal" x="210" y="325">14</text>
          <line class="ss-eplan-contact" x1="330" y1="270" x2="330" y2="284"/><line class="ss-eplan-blade-open" x1="313" y1="258" x2="330" y2="314"/><line class="ss-eplan-wire" x1="330" y1="314" x2="330" y2="365"/><line class="ss-eplan-wire" x1="330" y1="365" x2="190" y2="365"/><circle class="ss-eplan-junction" cx="190" cy="365" r="5"/>
          <text class="ss-eplan-label ss-eplan-left" x="305" y="292">K1</text><text class="ss-eplan-terminal" x="350" y="279">13</text><text class="ss-eplan-terminal" x="350" y="325">14</text>
          <line class="ss-eplan-wire" x1="190" y1="365" x2="190" y2="445"/><text class="ss-eplan-terminal ss-eplan-left" x="178" y="441">A1</text><rect class="ss-eplan-coil" x="164" y="445" width="52" height="38" rx="2"/><text class="ss-eplan-label ss-eplan-center" x="190" y="470">K1</text><text class="ss-eplan-terminal ss-eplan-left" x="178" y="497">A2</text><line class="ss-eplan-wire" x1="190" y1="483" x2="190" y2="530"/>
          <line class="ss-eplan-wire" x1="470" y1="42" x2="470" y2="210"/><line class="ss-eplan-contact" x1="470" y1="210" x2="470" y2="224"/><line class="ss-eplan-blade-open" x1="453" y1="198" x2="470" y2="254"/><line class="ss-eplan-wire" x1="470" y1="254" x2="470" y2="423"/>
          <text class="ss-eplan-label ss-eplan-left" x="438" y="235">K1</text><text class="ss-eplan-terminal" x="490" y="219">23</text><text class="ss-eplan-terminal" x="490" y="265">24</text>
          <text class="ss-eplan-small ss-eplan-left" x="448" y="431">H1</text><text class="ss-eplan-terminal" x="492" y="423">X1</text><circle class="ss-eplan-lamp" cx="470" cy="440" r="16"/><line class="ss-eplan-contact" x1="459" y1="429" x2="481" y2="451"/><line class="ss-eplan-contact" x1="481" y1="429" x2="459" y2="451"/><line class="ss-eplan-wire" x1="470" y1="456" x2="470" y2="530"/><text class="ss-eplan-terminal" x="492" y="471">X2</text>
          <line class="ss-eplan-rail" x1="54" y1="530" x2="706" y2="530"/><path class="ss-eplan-wire" d="M28 530 H54 M28 530 L39 524 M28 530 L39 536 M706 530 H732 M732 530 L721 524 M732 530 L721 536"/><text class="ss-eplan-label" x="56" y="552">N</text><text class="ss-eplan-label ss-eplan-right" x="704" y="552">N</text>
        </svg>
      </div>
      <p class="ss-footnote">S2 is STOP met fysiek NC-contact 11–12; S1 is START met fysiek NO-contact 13–14. K1-contact 13–14 staat parallel aan START voor de zelfhouding, K1-contact 23–24 schakelt lamp H1 en de K1-spoel is aangesloten op A1–A2. De blauwe stippellijnen tonen de mechanische koppeling van de drukknoppen. Er is geen noodstop; contacten staan in rusttoestand. Dit is een schematische leerschets, geen bedradingsschema.</p>
    </section>
    <section class="ss-map-card">
      <h4>2 · Wijs de signalen toe</h4>
      <div class="ss-map-list">
        <div><b>S1 · IN / START · fysiek NO</b><span>S1 is een maakcontact: I1 = 1 zolang START is ingedrukt; bij loslaten wordt I1 = 0.</span></div>
        <div><b>S2 · UIT / STOP · fysiek NC</b><span>S2 is in rust gesloten: I2 = 1 zolang STOP los is. Bij indrukken opent het NC-contact en wordt I2 = 0. In deze oefening gaat I2 rechtstreeks naar de EN-voorwaarde; er is geen NIET-blok nodig.</span></div>
        <div><b>K1 · M1-zelfhouding</b><span>B001 vormt I1 OF M1; B002 vormt B001 EN I2 en stuurt de merker M1 aan. M1 blijft vast zolang S2's NC-contact gesloten is (I2 = 1).</span></div>
        <div><b>H1 · Q1-uitgang</b><span>Een aparte uitgangsregel koppelt <strong>M1 → Q1</strong>, zodat de lamp H1 door de interne merker wordt aangestuurd.</span></div>
      </div>
      <p class="ss-footnote">De fysieke illustratie toont S2 STOP (NC), S1 START (NO), K1-zelfhouding en K1-contact 23–24 naar H1. De oefensimulator volgt de contacten: S2 NC gesloten geeft I2 = 1 (STOP vrij); indrukken opent S2 en geeft I2 = 0. Daarom gebruiken FBD en LAD I2 rechtstreeks als vrijgavevoorwaarde en is geen NIET-inversie nodig. De keuzelijst in de blokkenbouwer verandert die gesimuleerde contactwerking per ingang.</p>
    </section>
  </div>

  <div class="ss-representation-grid">
    <section class="ss-representation">
      <h4>3 · Functie Blok Diagram (FBD)</h4>
      <div class="ss-svg-scroll">
        <svg class="ss-svg ss-fbd-svg" viewBox="0 0 1100 310" role="img" aria-labelledby="ssFbdTitle ssFbdDesc">
          <title id="ssFbdTitle">FBD volgens het cursusvoorbeeld: M1 = (I1 OF M1) EN I2; Q1 = M1</title>
          <desc id="ssFbdDesc">S1 START is ingang I1 en gaat samen met de teruggekoppelde merker M1 naar OF-blok B001. S2 STOP is een fysiek NC-contact; wanneer het gesloten is, staat I2 op 1 en gaat rechtstreeks naar EN-blok B002. B001 en I2 sturen merker M1 aan. M1 wordt teruggekoppeld naar B001 en stuurt in een aparte verbinding uitgang Q1 aan.</desc>
          <text class="ss-svg-label" x="58" y="70">I1 · S1 START</text><line class="ss-wire" x1="112" y1="74" x2="160" y2="74"/>
          <text class="ss-svg-label" x="112" y="151">M1 · zelfhoud</text><path class="ss-fbd-feedback" d="M900 94 V270 H112 V120 H160"/>
          <rect class="ss-block" x="160" y="38" width="110" height="112" rx="10"/><text class="ss-block-id" x="215" y="59">B001</text><text class="ss-block-symbol" x="215" y="101">≥1</text><text class="ss-block-name" x="215" y="133">OF</text>
          <path class="ss-wire" d="M270 94 H610 V74 H650"/>
          <text class="ss-svg-label" x="425" y="202">I2 · S2 STOP · NC</text><path class="ss-wire" d="M485 208 H600 V120 H650"/>
          <rect class="ss-block" x="650" y="38" width="110" height="112" rx="10"/><text class="ss-block-id" x="705" y="59">B002</text><text class="ss-block-symbol" x="705" y="101">&amp;</text><text class="ss-block-name" x="705" y="133">EN</text>
          <line class="ss-wire" x1="760" y1="94" x2="810" y2="94"/>
          <rect class="ss-block" x="810" y="56" width="90" height="76" rx="10"/><text class="ss-block-id" x="855" y="77">M1</text><text class="ss-block-symbol" x="855" y="103">M</text><text class="ss-block-name" x="855" y="121">K1</text>
          <circle class="ss-junction" cx="900" cy="94" r="5"/><line class="ss-wire" x1="900" y1="94" x2="960" y2="94"/>
          <rect class="ss-block" x="960" y="56" width="90" height="76" rx="10"/><text class="ss-block-id" x="1005" y="77">H1</text><text class="ss-block-symbol" x="1005" y="103">Q</text><text class="ss-block-name" x="1005" y="121">Q1</text>

          <text class="ss-svg-small" x="590" y="300">B001 = I1 OF M1 · B002 = B001 EN I2 · M1 → Q1</text>
        </svg>
      </div>
      <p class="ss-formula">M1 volgend = (I1 OF M1) EN I2 · Q1 = M1</p>
    </section>
    <section class="ss-representation">
      <h4>4 · Ladderdiagram (LAD)</h4>
      <div class="ss-svg-scroll">
        <svg class="ss-svg" viewBox="0 0 700 280" role="img" aria-labelledby="ssLadTitle ssLadDesc">
          <title id="ssLadTitle">Ladderdiagram met netwerk 1 voor M1-zelfhouding en netwerk 2 van M1 naar Q1</title>
          <desc id="ssLadDesc">Netwerk 1: eerst test [I2] of de S2 NC-contactbit 1 is, dus gesloten en STOP vrij. Daarna staan S1 START [I1] en M1 als zelfhoudcontact parallel vóór de M1-spoel. Netwerk 2 gebruikt een M1-contact om uitgang Q1 naar lamp H1 aan te sturen.</desc>
          <line class="ss-rail" x1="55" y1="34" x2="55" y2="258"/><line class="ss-rail" x1="650" y1="34" x2="650" y2="258"/>
          <text class="ss-svg-small" x="125" y="42">NETWERK 1 · M1 ZELFHOUD</text>
          <line class="ss-wire" x1="55" y1="100" x2="90" y2="100"/><line class="ss-contact-bar" x1="90" y1="86" x2="90" y2="114"/><line class="ss-contact-bar" x1="115" y1="86" x2="115" y2="114"/><line class="ss-wire" x1="115" y1="100" x2="145" y2="100"/><text class="ss-svg-label" x="102" y="76">[I2] · S2 STOP</text>
          <line class="ss-wire" x1="145" y1="100" x2="145" y2="160"/><line class="ss-wire" x1="145" y1="100" x2="165" y2="100"/><line class="ss-contact-bar" x1="165" y1="86" x2="165" y2="114"/><line class="ss-contact-bar" x1="190" y1="86" x2="190" y2="114"/><line class="ss-wire" x1="190" y1="100" x2="245" y2="100"/><text class="ss-svg-label" x="177" y="76">[I1] · S1 IN</text>
          <line class="ss-wire" x1="145" y1="160" x2="165" y2="160"/><line class="ss-contact-bar" x1="165" y1="146" x2="165" y2="174"/><line class="ss-contact-bar" x1="190" y1="146" x2="190" y2="174"/><line class="ss-wire" x1="190" y1="160" x2="245" y2="160"/><text class="ss-svg-label" x="177" y="190">[M1] · HOUDPAD</text>
          <line class="ss-wire" x1="245" y1="100" x2="245" y2="160"/><circle class="ss-junction" cx="145" cy="100" r="4"/><circle class="ss-junction" cx="245" cy="100" r="4"/>
          <line class="ss-wire" x1="245" y1="100" x2="380" y2="100"/>
          <ellipse class="ss-coil" cx="420" cy="100" rx="32" ry="19"/><text class="ss-coil-text" x="420" y="105">M1</text><line class="ss-wire" x1="452" y1="100" x2="650" y2="100"/>
          <text class="ss-svg-small" x="535" y="190">NETWERK 2 · M1 → Q1</text>
          <line class="ss-wire" x1="55" y1="224" x2="160" y2="224"/><line class="ss-contact-bar" x1="160" y1="210" x2="160" y2="238"/><line class="ss-contact-bar" x1="185" y1="210" x2="185" y2="238"/><line class="ss-wire" x1="185" y1="224" x2="380" y2="224"/><text class="ss-svg-label" x="173" y="200">[M1]</text>
          <text class="ss-svg-label" x="420" y="200">H1 · Q1</text><ellipse class="ss-coil" cx="420" cy="224" rx="32" ry="19"/><text class="ss-coil-text" x="420" y="229">Q1</text><line class="ss-wire" x1="452" y1="224" x2="650" y2="224"/>
        </svg>
      </div>
      <p class="ss-formula">Netwerk 1: [I2] EN ([I1] OF [M1]) → M1 · Netwerk 2: [M1] → Q1/H1</p>
    </section>
  </div>
  <div class="ss-contact-legend">
    <h4>Fysiek contact en LAD-bittest zijn niet hetzelfde</h4>
    <div class="ss-contact-legend-grid">
      <div><svg viewBox="0 0 78 42" role="img" aria-label="Fysiek NC-stopcontact S2 uit de cursusillustratie"><line class="ss-contact-bar" x1="19" y1="7" x2="19" y2="35"/><line class="ss-contact-bar" x1="59" y1="7" x2="59" y2="35"/><line class="ss-contact-arm-closed" x1="21" y1="33" x2="57" y2="9"/><circle class="ss-contact-pivot" cx="21" cy="33" r="3"/></svg><b>Fysiek · S2 STOP · NC</b><small>Bij rust is het contact gesloten; bij indrukken opent het. De simulator kan deze contactwerking nabootsen, maar stuurt geen echte bedrading aan.</small></div>
      <div><svg viewBox="0 0 78 42" role="img" aria-label="LAD-contact zonder slash dat I1 op 1 test"><line class="ss-contact-bar" x1="25" y1="7" x2="25" y2="35"/><line class="ss-contact-bar" x1="53" y1="7" x2="53" y2="35"/><text class="ss-lad-symbol-text" x="39" y="40">I1</text></svg><b>LAD · [I1] · S1 START</b><small>Test de logische bitwaarde 1; hier is dat de actieve startpuls.</small></div>
      <div><svg viewBox="0 0 78 42" role="img" aria-label="LAD-contact zonder slash dat I2 op 1 test wanneer S2 NC gesloten is"><line class="ss-contact-bar" x1="25" y1="7" x2="25" y2="35"/><line class="ss-contact-bar" x1="53" y1="7" x2="53" y2="35"/><text class="ss-lad-symbol-text" x="39" y="40">I2</text></svg><b>LAD · [I2] · S2 STOP NC</b><small>Test I2 = 1: het fysieke NC-contact is gesloten en STOP is vrij.</small></div>
    </div>
    <p class="ss-footnote">S2 is fysiek NC: gesloten in rust, dus een rechtstreeks gelezen I2-bit is dan 1; bij indrukken opent het contact en wordt I2 = 0. Daarom gebruikt deze oefening I2 rechtstreeks als vrijgave: in FBD gaat I2 zonder NIET-blok naar EN, en LAD [I2] test bitwaarde 1. Het laddercontact [I2] is een logische bit-test, niet het fysieke contacttype. De simulator laat je per ingang NO of NC kiezen en rekent de bit om volgens die contactwerking.</p>
  </div>
  <section class="ss-assignment-panel" aria-labelledby="ssAssignmentTitle">
    <div class="ss-assignment-intro"><span>VOORBEELD · DEZELFDE KNOPPEN, ANDERE AANSLUITING</span><h4 id="ssAssignmentTitle">Waarom kan START op I1 óf I2 staan?</h4><p>I1 en I2 zijn alleen nummers van PLC-ingangen; geen van beide betekent automatisch START of STOP. Voorbeeld: de START-knop is NO — in rust open (bit 0), bij indrukken gesloten (bit 1). De STOP-knop is NC — in rust gesloten (bit 1), bij indrukken open (bit 0). In voorbeeld A zit START op I1 en STOP op I2; in voorbeeld B zijn ze omgewisseld. Beide aansluitingen kunnen dezelfde lamp met START inschakelen en met STOP uitschakelen, maar de PLC-formule moet bij de gekozen aansluiting passen. Volg één voorbeeld van begin tot eind en combineer de schema’s niet.</p></div>
    <div class="ss-assignment-cards">
      <article><span>VOORBEELD A · START OP I1</span><h5>START → I1 (NO) · STOP → I2 (NC)</h5><p><b>Knoppen los:</b> I1 = 0, I2 = 1.</p><code>M1 volgend = (I1 OF M1) EN I2<br>Q1 = M1</code><small>Druk START: I1 wordt 1; M1 zet Q1 aan en houdt het vast als START loslaat. Druk STOP: I2 wordt 0 en Q1 gaat uit.</small></article>
      <article><span>VOORBEELD B · START OP I2</span><h5>STOP → I1 (NC) · START → I2 (NO)</h5><p><b>Knoppen los:</b> I1 = 1, I2 = 0.</p><code>Q1 volgend = I1 EN (I2 OF Q1)</code><small>Druk START: I2 wordt 1; Q1 gaat aan en houdt zichzelf vast als START loslaat. Druk STOP: I1 wordt 0 en Q1 gaat uit.</small></article>
    </div>
    <h5 class="ss-assignment-subtitle">Van fysiek contact naar PLC-bit en laddertest</h5>
    <div class="ss-assignment-table-wrap" role="region" tabindex="0" aria-label="Vergelijking van fysieke contacten, PLC-bitwaarden en ladderinstructies">
      <table class="ss-assignment-table"><thead><tr><th>Toewijzing</th><th>Fysiek drukknopcontact</th><th>PLC-bit<br>los → ingedrukt</th><th>Passende LAD-test</th></tr></thead><tbody>
        <tr><th>Module · START op I1</th><td>Maakcontact NO<br>open → gesloten</td><td><code>I1: 0 → 1</code></td><td><code>[I1]</code> is waar als I1 = 1: START is ingedrukt.</td></tr>
        <tr><th>Module · STOP op I2</th><td>Verbreekcontact NC<br>gesloten → open</td><td><code>I2: 1 → 0</code></td><td><code>[I2]</code> is waar als STOP vrij is; die bit geeft de kring vrij.</td></tr>
        <tr><th>Werkblad · START-STOP 2<br>STOP op I1</th><td>Verbreekcontact NC<br>gesloten → open</td><td><code>I1: 1 → 0</code></td><td><code>[I1]</code> is waar zolang STOP vrij is. <code>[/I1]</code> test juist I1 = 0 (zoals in oefening 1).</td></tr>
        <tr><th>Werkblad · START op I2</th><td>Maakcontact NO<br>open → gesloten</td><td><code>I2: 0 → 1</code></td><td><code>[I2]</code> is waar tijdens de START-puls.</td></tr>
      </tbody></table>
    </div>
    <p class="ss-assignment-note"><b>Onthoud het verschil:</b> fysiek NO/NC beschrijft het drukknopcontact in rust. De PLC leest dat als bit 0 of 1. In LAD test <code>[I]</code> op bit 1 en <code>[/I]</code> op bit 0. Een fysiek NC-stopcontact betekent dus niet automatisch dat je in LAD een NC-instructie <code>[/I]</code> moet kiezen.</p>
    <h5 class="ss-assignment-subtitle">Werkbladopdracht · START-STOP 1 en 2</h5>
    <p>Maak van beide laddertekeningen eerst zelf een programma. In beide gevallen is <b>I1 de fysieke STOP met NC-contact</b> en <b>I2 de fysieke START met NO-contact</b>. De twee programma’s verschillen alleen in de LAD-test van I1:</p>
    <div class="ss-assignment-cards">
      <article><span>OEFENING 1 · BIJLAGE</span><h5>Verbreektest op I1</h5><p>In serie staat <code>[/I1]</code>; daarna staan <code>[I2]</code> en het zelfhoudcontact <code>[Q1]</code> parallel, gevolgd door de spoel <code>(Q1)</code>.</p><code>Q1 volgend = NIET I1 EN (I2 OF Q1)</code><small>Voorspel eerst of START kan inschakelen wanneer STOP vrij is.</small></article>
      <article><span>OEFENING 2 · BIJLAGE</span><h5>Maaktest op I1</h5><p>De opbouw is hetzelfde, maar het eerste contact is <code>[I1]</code>. Daarna volgen <code>[I2]</code> en <code>[Q1]</code> parallel naar <code>(Q1)</code>.</p><code>Q1 volgend = I1 EN (I2 OF Q1)</code><small>Voorspel eerst of START kan inschakelen en STOP de zelfhouding verbreekt.</small></article>
    </div>
    <ol class="procedure-list">
      <li>Teken elke schakeling zelf in de vrije LAD-werkplaats verderop: plaats de contacten, de parallelvertakking en de Q1-spoel en verbind ze.</li>
      <li>Stel in de simulator <b>I1 op fysiek NC/verbreekcontact</b> en <b>I2 op fysiek NO/maakcontact</b>. Bij rust horen dan I1 = 1 en I2 = 0. De twee werkblad-presets kiezen die contacttypen al voor je.</li>
      <li>Test de werking: druk I2 (START) kort in en laat los; druk daarna I1 (STOP) in. Noteer wat Q1 doet en beslis of het programma correct werkt.</li>
      <li>Laad pas na je eigen tekening en voorspelling de presets <b>Werkblad START-STOP 1</b> en <b>Werkblad START-STOP 2</b> om je werk te vergelijken. Een preset vervangt het programma dat op dat moment op het raster staat.</li>
    </ol>
    <p class="ss-assignment-footnote">De begeleide FBD-demo direct hieronder start met toewijzing A. De twee werkblad-presets staan in de vrije LAD-werkplaats en gebruiken toewijzing B: STOP → I1 (NC), START → I2 (NO).</p>
  </section>
  ${banner('Bitafspraak van het cursusvoorbeeld','I1 = 1 wanneer S1 NO wordt ingedrukt. I2 = 1 zolang S2 NC gesloten is (STOP los); indrukken opent S2 en zet I2 op 0. M1 volgend = (I1 OF M1) EN I2.','tip','ℹ')}
  ${banner('FBD en LAD, dezelfde werking','B001 = I1 OF M1 · B002 = B001 EN I2 · M1 = B002 · Q1 = M1. In LAD staat [I2] vooraan in serie, gevolgd door de parallelvertakking [I1]/[M1] en de M1-spoel; een tweede netwerk stuurt Q1/H1 vanuit M1.','tip','↔')}
  <h4>5 · Simuleer de werking</h4>
  <p>In rust zijn I1 = 0 (START los) en I2 = 1 (S2 NC gesloten, STOP vrij). Een korte START-puls zet M1 en Q1 aan. Wanneer START wordt losgelaten, houdt M1 zichzelf vast zolang I2 = 1. Druk STOP in: S2 opent, I2 wordt 0 en M1/Q1 vallen af. Laat STOP los: S2 sluit weer en I2 wordt 1, maar M1 blijft uit tot een nieuwe START-puls. De demo simuleert de contactwerking; dit is geen bedradingsinstructie.</p>
  <div class="ss-lab sim-area" id="startStopLab">
    <div class="sim-controls"><button class="sim-btn primary" id="ssStart" type="button">▶ Druk START · S1 / I1</button><button class="sim-btn" id="ssStop" type="button" aria-pressed="false">S2 STOP vrij · NC gesloten · I2 = 1</button><button class="sim-btn" id="ssReset" type="button">↺ Reset demo</button></div>
    <div class="ss-live-fbd" role="group" aria-label="Live FBD: I1 en M1 naar B001 OF, B001 en I2 naar B002 EN, B002 stuurt M1 en M1 stuurt Q1">
      ${fbdRuntimeMarkup({ id: 'ssFbdOr', block: 'B001', symbol: '≥1', name: 'OF', inputs: [{ id: 'I1', label: 'I1 · START' }, { id: 'M1', label: 'M1 · HOUDPAD' }], output: { id: 'B001Q', label: 'B001.Q' } })}
      <span class="ss-live-fbd-arrow" aria-hidden="true">→</span>
      ${fbdRuntimeMarkup({ id: 'ssFbdAnd', block: 'B002', symbol: '&', name: 'EN', inputs: [{ id: 'B001Q', label: 'B001.Q' }, { id: 'I2', label: 'I2 · NC-VRIJGAVE' }], output: { id: 'M1', label: 'M1 / K1' } })}
      <span class="ss-live-fbd-arrow" aria-hidden="true">→</span>
      ${fbdRuntimeMarkup({ id: 'ssFbdOut', block: 'NETWERK 2', symbol: 'M1', name: 'M1 → Q1', inputs: [{ id: 'M1', label: 'M1 / K1' }], output: { id: 'Q1', label: 'Q1 / H1' } })}
    </div>
    <div class="io-grid ss-io-grid"><div class="io-led" id="ssLedI1"><span class="dot"></span><b>I1</b><small>S1 START · NO</small></div><div class="io-led" id="ssLedI2"><span class="dot"></span><b>I2</b><small>S2 STOP · NC-vrijgave</small></div><div class="io-led m" id="ssLedM1"><span class="dot"></span><b>M1</b><small>K1 · zelfhouding</small></div><div class="io-led q" id="ssLedQ1"><span class="dot"></span><b>Q1</b><small>H1 · lamp</small></div></div>
    <div class="demo-status" id="ssStatus" role="status" aria-live="polite">START los: I1 = 0. S2 STOP vrij: NC gesloten, I2 = 1. M1 en Q1 zijn uit.</div>
    <p class="ss-formula"><strong>Oefenmodel:</strong> M1 volgend = (I1 OF M1) EN I2 · Q1 = M1</p>
    <div class="ss-try"><b>Probeer</b><ol><li>Druk START kort in en laat los: I1 wordt 0, maar M1 en Q1 blijven 1 via de M1-zelfhouding.</li><li>Druk STOP in: het NC-contact opent, I2 wordt 0 en M1/Q1 vallen af.</li><li>Laat STOP los: het NC-contact sluit, I2 wordt 1, maar M1 blijft uit tot je opnieuw START indrukt.</li></ol></div>
  </div>
  <h4>6 · Controleer je omzetting</h4>
  ${questionCard('m5-startstop-feedback', 'Waarom staat M1 parallel met START in netwerk 1?', ['M1 neemt het houdpad over zodra de START-puls stopt.', 'M1 voegt een tijdvertraging toe.', 'M1 stuurt rechtstreeks de knop aan.'], 0, 'M1 is de interne zelfhoudmerker. Netwerk 2 gebruikt daarna M1 als contact om Q1 aan te sturen.')}
  ${questionCard('m5-startstop-i2', 'Wat test de LAD-instructie [I2] in dit cursusvoorbeeld?', ['Waar wanneer I2 = 1.', 'Waar wanneer I2 = 0.', 'Het fysieke type van S2.'], 0, 'De standaard LAD-contacttest [I2] is waar bij bitwaarde 1. Hier betekent dat: S2 NC is gesloten en de STOP-vrijgave is actief.')}
  ${questionCard('m5-startstop-fbd', 'Welke formule past bij de FBD- en LAD-opstelling?', ['M1 volgend = (I1 OF M1) EN I2; Q1 = M1', 'Q1 = I1 EN (I2 OF Q1)', 'M1 = I1 OF I2'], 0, 'START of de teruggekoppelde M1 geeft het houdpad; de gesloten S2-NC-kring levert I2 = 1 als vrijgave. De volgende netwerkregel laat Q1 M1 volgen.')}
  <p class="viz-caption">Gebaseerd op de meegeleverde start-stopvoorbeelden voor ladderdiagram en FBD; de oudere software-/toestelstappen zijn geen universele bedradingsinstructie.</p>
`)}
${panel(m5LadSimulatorMarkup('startstop'))}
${fbdCanvasBuilderMarkup('startstop')}
${panel(`
  <h3>Werkblad · beoordeel START-STOP 1 en 2</h3>
  <p>Beantwoord na het natekenen en simuleren de twee vragen. Let vooral op de combinatie van de fysieke contactkeuze en de logische LAD-test.</p>
  ${questionCard('worksheet-startstop-1', 'Oefening 1: I1 is fysiek NC en I2 fysiek NO. Werkt het programma met [/I1] in serie?', ['Ja, want een NC-stopcontact is gesloten in rust.', 'Nee, want [/I1] test I1 = 0 terwijl het fysieke NC-contact in rust I1 = 1 oplevert.'], 1, 'Het ladderpad blijft geblokkeerd wanneer STOP vrij is: de NC-instructie [/I1] wordt niet waar bij I1 = 1. START kan Q1 daardoor niet inschakelen.')}
  ${questionCard('worksheet-startstop-2', 'Oefening 2: dezelfde fysieke contacten, maar nu staat [I1] in serie. Werkt dit programma?', ['Ja. [I1] laat de NC-stopvrijgave door; [I2] start en [Q1] houdt vast.', 'Nee. Een fysiek NC-contact mag nooit met [I1] worden gebruikt.'], 0, 'Bij STOP los is I1 = 1, dus [I1] laat de kring door. I2 = 1 start Q1; het Q1-contact houdt de uitgang vast. STOP opent I1, maakt de bit 0 en verbreekt de kring.')}
  <details class="ss-worksheet-check"><summary>Uitleg en formules · open na je eigen beoordeling</summary><div>
    <p><b>START-STOP 1 werkt niet.</b> Het fysieke I1-NC-contact is in rust gesloten, dus de PLC leest I1 = 1. De getekende LAD-instructie <code>[/I1]</code> test juist op 0 en wordt dan niet waar. De starttak blijft geblokkeerd.</p>
    <p><b>START-STOP 2 werkt.</b> LAD <code>[I1]</code> test op bit 1. In rust is I1 = 1 en I2 = 0; een START-puls maakt I2 = 1 en trekt Q1 aan. Het parallelle <code>[Q1]</code>-contact houdt de uitgang vast na het loslaten van START. STOP opent het fysieke NC-contact, I1 wordt 0 en Q1 valt af.</p>
    <p><b>Vergelijking:</b> oefening 1: <code>Q1 volgend = NIET I1 EN (I2 OF Q1)</code>. Oefening 2: <code>Q1 volgend = I1 EN (I2 OF Q1)</code>.</p>
  </div></details>
`)}
${finish()}`;

function fbdCanvasBuilderMarkup(mode = 'startstop') {
  const isOmkeer = mode === 'omkeer';
  const examplePresetButton = isOmkeer
    ? '<button class="sim-btn primary" type="button" data-fbd-example>↓ Cursusvoorbeeld Links-Rechts</button>'
    : '<button class="sim-btn primary" type="button" data-fbd-preset>↓ Cursusvoorbeeld START-STOP</button>';
  const exampleGuideMarkup = isOmkeer ? `      <details class="fbd-example-guide"><summary>Uitleg bij Links-Rechts</summary><div>
        <p><b>I1 is de vrijgave met verbreekcontact NC.</b> In rust is het contact gesloten en I1 = 1; druk I1 in om het contact te openen en I1 = 0 te maken. B001 maakt NIET I2 en B002 maakt NIET I3. B003 herkent I3 = 1 terwijl I2 = 0; B009 herkent I2 = 1 terwijl I3 = 0.</p>
        <p><b>B005 en B006 zijn de zelfhoudpaden.</b> B005 combineert de aanvraag voor Q1 met de terugkoppeling van Q1. B006 doet hetzelfde voor Q2. B007 = NIET Q2 en B008 = NIET Q1 vormen de onderlinge vergrendeling, zodat Q1 en Q2 niet tegelijk actief worden.</p>
        <p class="fbd-example-equation">Q1 = I1 EN (Q1 OF (I2 EN NIET I3)) EN NIET Q2<br>Q2 = I1 EN (Q2 OF (I3 EN NIET I2)) EN NIET Q1</p>
        <p>Laat I1 los zodat het NC-contact gesloten blijft (I1 = 1) en geef I2 of I3 een puls. De gekozen uitgang blijft via zijn eigen terugkoppeling actief. Druk I1 in om de vrijgave te onderbreken; I1 wordt 0 en de uitgangen schakelen uit.</p>
      </div></details>` : '';
  const modeLead = isOmkeer
    ? 'De Links-Rechts-preset is beschikbaar om de twee richtingsnetwerken en hun vergrendeling te vergelijken.'
    : 'De START-STOP-preset laat de zelfhouding en de STOP-vrijgave zien.';
  return panel(`
    <h3 id="fbdCanvasHeading">Bouw zelf met FBD</h3>
    <p class="lead">Kies functieblokken uit het palet, plaats ze op het raster en verbind uitgangspin → ingangspin. Naast basislogica zijn ook XOR/NAND/NOR, RS/SR-geheugen, flankdetectie, TON/TONR/TOF/TP-timers en CTU/CTD-tellers beschikbaar. PT/PV en het aantal logische ingangen stel je in na selectie van een blok. De simulator voert digitale logica uit; analoge I/O, klok-/weekprogramma’s, communicatie en firmware-specifiek gedrag vallen buiten dit model. ${modeLead} Dit is alleen simulatie, geen bedradingsinstructie en schrijft niets naar een toestel.</p>
    <div class="fbd-canvas-lab sim-area" id="fbdCanvasLab" data-default-example="${mode}">
      <div class="fbd-palette" role="group" aria-label="Plaats een LOGO!-blok op het raster">
        <span class="fbd-palette-title">PLAATS EEN BLOK:</span>
        <div class="fbd-palette-group" role="group" aria-label="Ingangen, merker en uitgangen">
          <span class="fbd-palette-group-title">SIGNALEN</span>
          <button class="fbd-palette-btn" type="button" data-fbd-add="I1"><b>I</b><span data-fbd-role-label="I1">I1 · S1 START</span></button>
          <button class="fbd-palette-btn" type="button" data-fbd-add="I2"><b>I</b><span data-fbd-role-label="I2">I2 · S2 STOP</span></button>
          <button class="fbd-palette-btn" type="button" data-fbd-add="I3"><b>I</b><span data-fbd-role-label="I3">I3 · ingang</span></button>
          <button class="fbd-palette-btn" type="button" data-fbd-add="M"><b>M</b><span>merker</span></button>
          <button class="fbd-palette-btn" type="button" data-fbd-add="Q"><b>Q</b><span>uitgang</span></button>
        </div>
        <div class="fbd-palette-group" role="group" aria-label="Combinatorische logica">
          <span class="fbd-palette-group-title">LOGICA</span>
          <button class="fbd-palette-btn" type="button" data-fbd-add="OR"><b>≥1</b><span>OF</span></button>
          <button class="fbd-palette-btn" type="button" data-fbd-add="AND"><b>&amp;</b><span>EN</span></button>
          <button class="fbd-palette-btn" type="button" data-fbd-add="NOT"><b>1</b><span>NIET</span></button>
          <button class="fbd-palette-btn" type="button" data-fbd-add="XOR"><b>=1</b><span>XOR</span></button>
          <button class="fbd-palette-btn" type="button" data-fbd-add="NAND"><b>&amp;̅</b><span>NAND</span></button>
          <button class="fbd-palette-btn" type="button" data-fbd-add="NOR"><b>≥1̅</b><span>NOR</span></button>
        </div>
        <div class="fbd-palette-group" role="group" aria-label="RS- en SR-geheugenblokken">
          <span class="fbd-palette-group-title">GEHEUGEN</span>
          <button class="fbd-palette-btn" type="button" data-fbd-add="RS"><b>RS</b><span>resetprioriteit</span></button>
          <button class="fbd-palette-btn" type="button" data-fbd-add="SR"><b>SR</b><span>setprioriteit</span></button>
        </div>
        <div class="fbd-palette-group" role="group" aria-label="Timerblokken">
          <span class="fbd-palette-group-title">TIMERS</span>
          <button class="fbd-palette-btn" type="button" data-fbd-add="TON"><b>TON</b><span>inschakelvertraging</span></button>
          <button class="fbd-palette-btn" type="button" data-fbd-add="TONR"><b>TONR</b><span>retentieve inschakelvertraging</span></button>
          <button class="fbd-palette-btn" type="button" data-fbd-add="TOF"><b>TOF</b><span>uitschakelvertraging</span></button>
          <button class="fbd-palette-btn" type="button" data-fbd-add="TP"><b>TP</b><span>pulsgever</span></button>
        </div>
        <div class="fbd-palette-group" role="group" aria-label="Tellerblokken">
          <span class="fbd-palette-group-title">TELLERS</span>
          <button class="fbd-palette-btn" type="button" data-fbd-add="CTU"><b>CTU</b><span>opwaartse teller</span></button>
          <button class="fbd-palette-btn" type="button" data-fbd-add="CTD"><b>CTD</b><span>neerwaartse teller</span></button>
        </div>
        <div class="fbd-palette-group" role="group" aria-label="Flankdetectieblokken">
          <span class="fbd-palette-group-title">FLANKDETECTIE</span>
          <button class="fbd-palette-btn" type="button" data-fbd-add="R_TRIG"><b>R↑</b><span>opgaande flank</span></button>
          <button class="fbd-palette-btn" type="button" data-fbd-add="F_TRIG"><b>F↓</b><span>dalende flank</span></button>
        </div>
      </div>
      <div class="fbd-canvas-actions">
        ${examplePresetButton}
        <button class="sim-btn" type="button" data-fbd-fullscreen aria-pressed="false">⛶ Volledig scherm</button>
        <button class="sim-btn" type="button" data-fbd-reset>↺ Reset simulatie</button>
        <button class="sim-btn" type="button" data-fbd-clear>Wis alles</button>
        <button class="sim-btn" type="button" data-fbd-delete-edge disabled>Verwijder verbinding</button>
        <button class="sim-btn" type="button" data-fbd-check>Controleer schakeling</button>
      </div>
      <div class="fbd-block-settings" data-fbd-config aria-live="polite">
        <b data-fbd-selected-block>Geen blok geselecteerd</b>
        <label data-fbd-preset-wrap hidden><span data-fbd-preset-label>PT · seconden</span><input type="number" data-fbd-parameter min="0.1" max="3600" step="0.1" value="3" disabled></label>
        <label data-fbd-pins-wrap hidden>Logische ingangen <input type="number" data-fbd-pins min="2" max="5" step="1" value="2" disabled></label>
        <small data-fbd-config-help>Selecteer een blok om tijd, telwaarde of het aantal logische ingangen in te stellen.</small>
      </div>
      <p class="fbd-canvas-hint" id="fbdCanvasHint">Klik een functieblok in de balk hierboven om het op het raster te plaatsen.</p>
      <div class="fbd-canvas-scroll">
        <svg class="fbd-canvas-svg" id="fbdCanvasSvg" viewBox="0 0 1040 430" role="img" aria-label="Leeg raster voor het plaatsen en verbinden van LOGO!-functieblokken"></svg>
      </div>
      <div class="fbd-canvas-live">
        <div class="fbd-canvas-inputs" role="group" aria-label="Momentane testsignalen I1 tot en met I3">
          <button class="sim-btn fbd-input-btn" type="button" data-fbd-input="I1" aria-pressed="false" aria-label="I1 ingang niet actief">I1 = 0</button>
          <button class="sim-btn fbd-input-btn" type="button" data-fbd-input="I2" aria-pressed="false" aria-label="I2 ingang niet actief">I2 = 0</button>
          <button class="sim-btn fbd-input-btn" type="button" data-fbd-input="I3" aria-pressed="false" aria-label="I3 ingang niet actief">I3 = 0</button>
        </div>
        <div class="fbd-canvas-status" id="fbdCanvasStatus" role="status" aria-live="polite">Nog geen blokken geplaatst.</div>
      </div>
      ${exampleGuideMarkup}
      <div class="fbd-contact-settings" role="group" aria-label="Kies maak- of verbreekcontact per ingang">
        <div class="fbd-contact-settings-heading"><b>CONTACTTYPE PER INGANG</b><span>De keuze simuleert de fysieke contactwerking en bepaalt de PLC-bit; ze wijzigt niet automatisch de rol van de ingang of je logica.</span></div>
        <label><span data-fbd-role-label="I1">I1 · ${isOmkeer ? 'VRIJGAVE' : 'S1 START'}</span><select data-fbd-contact="I1" aria-label="Contacttype van I1"><option value="NO" ${isOmkeer ? '' : 'selected'}>Maakcontact · NO</option><option value="NC" ${isOmkeer ? 'selected' : ''}>Verbreekcontact · NC</option></select></label>
        <label><span data-fbd-role-label="I2">I2 · ${isOmkeer ? 'AANVRAAG Q1' : 'S2 STOP'}</span><select data-fbd-contact="I2" aria-label="Contacttype van I2"><option value="NO" ${isOmkeer ? 'selected' : ''}>Maakcontact · NO</option><option value="NC" ${isOmkeer ? '' : 'selected'}>Verbreekcontact · NC</option></select></label>
        <label><span data-fbd-role-label="I3">I3 · ${isOmkeer ? 'AANVRAAG Q2' : 'extra ingang'}</span><select data-fbd-contact="I3" aria-label="Contacttype van I3"><option value="NO" selected>Maakcontact · NO</option><option value="NC">Verbreekcontact · NC</option></select></label>
        <p class="fbd-contact-settings-note">${isOmkeer ? 'Links-Rechts: I1 is de fysieke NC-vrijgave (los = 1, ingedrukt = 0); I2 en I3 zijn NO-startknoppen voor Q1 en Q2.' : 'START-STOP: START → I1 NO en STOP → I2 NC. Werkbladvariant: STOP → I1 NC en START → I2 NO; pas dan ook de functielabels en programma-logica aan.'}</p>
      </div>
      <div class="fbd-canvas-instructions">
        <b>Zo bouw je</b>
        <ol>
          <li>Klik op een functieblok in de balk; het blok verschijnt op het raster. Sleep het naar de gewenste plek.</li>
          <li>Selecteer een blok om de instellingen te wijzigen of te verwijderen; aangesloten lijnen verdwijnen mee.</li>
          <li>Klik op een uitgangspin en daarna op een ingangspin om te verbinden. Selecteer een lijn om die te verwijderen.</li>
          <li>Kies per ingang NO of NC. NO geeft I = 0 bij los en I = 1 bij indrukken; NC geeft I = 1 bij los/gesloten en I = 0 bij indrukken/open.</li>
          ${isOmkeer ? `<li>Laad het Links-Rechts-cursusvoorbeeld: I1 is de NC-vrijgave, I2/I3 vragen Q1/Q2 aan en de zelfhoud- en vergrendelblokken houden de richtingen gescheiden.</li>` : `<li>Laad het START-STOP-cursusvoorbeeld: I1 en M1 → B001 OF; B001 en I2 → B002 EN → M1; M1 → Q1. Zo houdt M1 START vast zolang STOP-NC gesloten is.</li>`}
          <li>Timerproef: verbind I1 → TON en TON → Q; stel PT in. TON schakelt vertraagd in, TOF vertraagd uit, TP maakt een puls en TONR bewaart ET tot reset.</li>
          <li>Tellerproef: verbind I1 → CTU-ingang 1 en CTU → Q. Kies PV, geef pulsen en controleer CV; CTD telt vanaf PV omlaag.</li>
        </ol>
      </div>
    </div>
  `);
}


const m24LinksRechtsStatic = `
  <section class="ss-omkeer-example" aria-labelledby="m24OmkeerHeading">
    <div class="ss-omkeer-heading">
      <span>OEFENING · LINKS-RECHTS</span>
      <h4 id="m24OmkeerHeading">Klassieke stuurkring in EPLAN-stijl</h4>
      <p>K1 laat de motor rechtsom draaien; K2 linksom. In de vermogenskring wisselt K2 twee fasen. In de stuurkring zie je STOP-vrijgave, beide startknoppen, zelfhouding en kruisvergrendeling.</p>
    </div>
    <div class="ss-omkeer-scroll" role="region" tabindex="0" aria-label="EPLAN-stijl stuurkring voor Links-Rechts; horizontaal schuiven op een smal scherm">
      <svg class="ss-svg ss-omkeer-svg" viewBox="0 0 860 760" role="img" aria-labelledby="m24OmkeerSvgTitle m24OmkeerSvgDesc">
        <title id="m24OmkeerSvgTitle">Top-down Links-Rechts-stuurkring met S0 STOP, F2-overlastcontact, zelfhouding en vergrendelde contactoren K1 en K2</title>
        <desc id="m24OmkeerSvgDesc">L staat bovenaan en N onderaan. De stroom loopt verticaal door één gemeenschappelijke S0 STOP NC- en F2 95-96 NC-keten. Daarna splitst het schema naar twee verticale stuurkringen. Links vraagt S2 de rechtscontactor K1 aan, met K1-zelfhouding, S3-NC en K2-NC als interlocks. Rechts vraagt S3 de linkscontactor K2 aan, met K2-zelfhouding, S2-NC en K1-NC als interlocks.</desc>
        <text class="ss-omkeer-section-label" x="90" y="28">STUURKRING · STROOMRICHTING BOVEN NAAR BENEDEN</text>
        <text class="ss-eplan-label" x="92" y="48">L</text><text class="ss-eplan-label" x="92" y="742">N</text>
        <line class="ss-eplan-rail" x1="90" y1="58" x2="770" y2="58"/><line class="ss-eplan-rail" x1="90" y1="710" x2="770" y2="710"/>

        <line class="ss-eplan-wire" x1="430" y1="58" x2="430" y2="104"/>
        <path class="ss-eplan-contact" d="M430 104 V116 H448"/><line class="ss-eplan-blade-closed" x1="430" y1="158" x2="448" y2="116"/><line class="ss-eplan-wire" x1="430" y1="158" x2="430" y2="184"/>
        <text class="ss-v-label ss-v-label-right" x="474" y="129"><tspan x="474">S0 · STOP</tspan><tspan x="474" dy="11">NC · I1</tspan></text>
        <path class="ss-eplan-contact" d="M430 184 V196 H448"/><line class="ss-eplan-blade-closed" x1="430" y1="238" x2="448" y2="196"/><line class="ss-eplan-wire" x1="430" y1="238" x2="430" y2="285"/>
        <text class="ss-v-label ss-v-label-right" x="474" y="215"><tspan x="474">F2 · OVERLAST</tspan><tspan x="474" dy="11">95–96 · NC</tspan></text>
        <line class="ss-eplan-wire" x1="260" y1="285" x2="600" y2="285"/><circle class="ss-eplan-junction" cx="260" cy="285" r="4"/><circle class="ss-eplan-junction" cx="600" cy="285" r="4"/>
        <line class="ss-eplan-wire" x1="260" y1="285" x2="260" y2="350"/><line class="ss-eplan-wire" x1="600" y1="285" x2="600" y2="350"/>
        <text class="ss-omkeer-rung-label" x="105" y="328">RECHTS · K1 / Q1</text><text class="ss-omkeer-rung-label" x="680" y="328">LINKS · K2 / Q2</text>

        <line class="ss-eplan-wire" x1="200" y1="350" x2="320" y2="350"/><line class="ss-eplan-wire" x1="200" y1="350" x2="200" y2="375"/><line class="ss-eplan-wire" x1="320" y1="350" x2="320" y2="375"/>
        <line class="ss-eplan-wire" x1="200" y1="375" x2="200" y2="386"/><path class="ss-eplan-contact" d="M200 386 V398 H218"/><line class="ss-eplan-blade-open" x1="184" y1="386" x2="200" y2="425"/><line class="ss-eplan-wire" x1="200" y1="425" x2="200" y2="440"/>
        <text class="ss-v-label ss-v-label-left" x="174" y="397"><tspan x="174">S2 · RECHTS</tspan><tspan x="174" dy="11">NO · I2</tspan></text>
        <line class="ss-eplan-wire" x1="200" y1="440" x2="200" y2="452"/><path class="ss-eplan-contact" d="M200 452 V464 H218"/><line class="ss-eplan-blade-closed" x1="200" y1="500" x2="218" y2="464"/><line class="ss-eplan-wire" x1="200" y1="500" x2="200" y2="535"/>
        <text class="ss-v-label ss-v-label-left" x="174" y="463"><tspan x="174">S3 · LINKS</tspan><tspan x="174" dy="11">NC · /I3</tspan></text>
        <line class="ss-eplan-wire" x1="320" y1="375" x2="320" y2="386"/><path class="ss-eplan-contact" d="M320 386 V398 H338"/><line class="ss-eplan-blade-open" x1="304" y1="386" x2="320" y2="425"/><line class="ss-eplan-wire" x1="320" y1="425" x2="320" y2="535"/>
        <text class="ss-v-label ss-v-label-right" x="346" y="397"><tspan x="346">K1 · NO</tspan><tspan x="346" dy="11">13–14 · HOUD</tspan></text>
        <line class="ss-eplan-wire" x1="200" y1="535" x2="320" y2="535"/><circle class="ss-eplan-junction" cx="200" cy="535" r="4"/><circle class="ss-eplan-junction" cx="320" cy="535" r="4"/><line class="ss-eplan-wire" x1="260" y1="535" x2="260" y2="558"/>
        <path class="ss-eplan-contact" d="M260 558 V570 H278"/><line class="ss-eplan-blade-closed" x1="260" y1="612" x2="278" y2="570"/><line class="ss-eplan-wire" x1="260" y1="612" x2="260" y2="628"/>
        <text class="ss-v-label ss-v-label-right" x="286" y="589"><tspan x="286">K2 · NC</tspan><tspan x="286" dy="11">21–22</tspan></text>
        <text class="ss-eplan-terminal ss-v-terminal" x="260" y="624">A1</text><rect class="ss-eplan-coil" x="238" y="628" width="44" height="42" rx="3"/><text class="ss-omkeer-coil-text" x="260" y="654">K1</text><text class="ss-eplan-terminal ss-v-terminal" x="260" y="683">A2</text><line class="ss-eplan-wire" x1="260" y1="670" x2="260" y2="710"/>
        <text class="ss-omkeer-rung-label" x="292" y="657">Q1 · RECHTS</text>

        <line class="ss-eplan-wire" x1="540" y1="350" x2="660" y2="350"/><line class="ss-eplan-wire" x1="540" y1="350" x2="540" y2="375"/><line class="ss-eplan-wire" x1="660" y1="350" x2="660" y2="375"/>
        <line class="ss-eplan-wire" x1="540" y1="375" x2="540" y2="386"/><path class="ss-eplan-contact" d="M540 386 V398 H558"/><line class="ss-eplan-blade-open" x1="524" y1="386" x2="540" y2="425"/><line class="ss-eplan-wire" x1="540" y1="425" x2="540" y2="440"/>
        <text class="ss-v-label ss-v-label-left" x="514" y="397"><tspan x="514">S3 · LINKS</tspan><tspan x="514" dy="11">NO · I3</tspan></text>
        <line class="ss-eplan-wire" x1="540" y1="440" x2="540" y2="452"/><path class="ss-eplan-contact" d="M540 452 V464 H558"/><line class="ss-eplan-blade-closed" x1="540" y1="500" x2="558" y2="464"/><line class="ss-eplan-wire" x1="540" y1="500" x2="540" y2="535"/>
        <text class="ss-v-label ss-v-label-left" x="514" y="463"><tspan x="514">S2 · RECHTS</tspan><tspan x="514" dy="11">NC · /I2</tspan></text>
        <line class="ss-eplan-wire" x1="660" y1="375" x2="660" y2="386"/><path class="ss-eplan-contact" d="M660 386 V398 H678"/><line class="ss-eplan-blade-open" x1="644" y1="386" x2="660" y2="425"/><line class="ss-eplan-wire" x1="660" y1="425" x2="660" y2="535"/>
        <text class="ss-v-label ss-v-label-right" x="686" y="397"><tspan x="686">K2 · NO</tspan><tspan x="686" dy="11">13–14 · HOUD</tspan></text>
        <line class="ss-eplan-wire" x1="540" y1="535" x2="660" y2="535"/><circle class="ss-eplan-junction" cx="540" cy="535" r="4"/><circle class="ss-eplan-junction" cx="660" cy="535" r="4"/><line class="ss-eplan-wire" x1="600" y1="535" x2="600" y2="558"/>
        <path class="ss-eplan-contact" d="M600 558 V570 H618"/><line class="ss-eplan-blade-closed" x1="600" y1="612" x2="618" y2="570"/><line class="ss-eplan-wire" x1="600" y1="612" x2="600" y2="628"/>
        <text class="ss-v-label ss-v-label-right" x="626" y="589"><tspan x="626">K1 · NC</tspan><tspan x="626" dy="11">21–22</tspan></text>
        <text class="ss-eplan-terminal ss-v-terminal" x="600" y="624">A1</text><rect class="ss-eplan-coil" x="578" y="628" width="44" height="42" rx="3"/><text class="ss-omkeer-coil-text" x="600" y="654">K2</text><text class="ss-eplan-terminal ss-v-terminal" x="600" y="683">A2</text><line class="ss-eplan-wire" x1="600" y1="670" x2="600" y2="710"/>
        <text class="ss-omkeer-rung-label" x="632" y="657">Q2 · LINKS</text>
      </svg>
    </div>
    <div class="ss-omkeer-summary">
      <section class="ss-omkeer-info" aria-label="Vermogenskring en fasewisseling">
        <h5>Vermogenskring · 3 fasen</h5>
        <div class="ss-omkeer-route"><span>L1 · L2 · L3</span>→<span>QF1</span>→<span>K1 / K2</span>→<span>F2</span>→<span>M1</span></div>
        <div class="ss-omkeer-phase-wrap" role="region" tabindex="0" aria-label="Faseverbindingen van de Links-Rechts-omkeerschakeling">
          <table class="ss-omkeer-phase-table"><thead><tr><th>Fase</th><th>K1 · rechts</th><th>K2 · links</th></tr></thead><tbody>
            <tr><th>L1</th><td>U1</td><td>V1</td></tr><tr><th>L2</th><td>V1</td><td>U1</td></tr><tr><th>L3</th><td>W1</td><td>W1</td></tr>
          </tbody></table>
        </div>
        <p>K2 wisselt twee fasen om. QF1 en F2 zijn functionele labels; kies toestellen en instellingen volgens de motorplaat, fabrikantgegevens en de opdracht.</p>
      </section>
      <section class="ss-omkeer-info" aria-label="PLC-toewijzing en logica">
        <h5>Dezelfde werking in de PLC</h5>
        <ul><li><b>I1</b> = STOP-/overlastvrijgave (1 zolang de NC-keten gesloten is).</li><li><b>I2 / I3</b> = START rechts / START links (NO).</li><li><b>Q1 / Q2</b> = contactor K1 rechts / K2 links.</li></ul>
        <code>Q1 = I1 EN (Q1 OF (I2 EN NIET I3)) EN NIET Q2</code>
        <code>Q2 = I1 EN (Q2 OF (I3 EN NIET I2)) EN NIET Q1</code>
      </section>
    </div>
    <p class="ss-omkeer-note"><b>Vergrendeling en veiligheid:</b> de elektrische NC-hulpcontacten en mechanische koppeling voorkomen gelijktijdig aantrekken van K1 en K2. Dit is een EPLAN-stijl leerschets, geen aansluitschema voor een echte installatie; beveiliging, contactorkeuze en bedrading moeten door de leerkracht worden gecontroleerd.</p>
    <div class="ss-omkeer-links"><a href="#ladCanvasBuilder">Verder met Links-Rechts in LAD ↓</a><a href="#fbdCanvasLab">Verder met Links-Rechts in FBD ↓</a></div>
  </section>
`;
const m6LinksRechts = () => `${chapterLine(6, 'LINKS-RECHTS · MOTOROMKEER')}
${panel(m24LinksRechtsStatic)}
${panel(m5LadSimulatorMarkup('omkeer'))}
${fbdCanvasBuilderMarkup('omkeer')}
${finish()}`;


/* LES 8 · paneelbediening en programma invoeren */
const m6 = () => `${chapterLine(7, 'PANEELBEDIENING')}
${panel(`
  <h3>Een programma invoeren: denk in gecontroleerde stappen</h3>
  <p class="lead">De cursus laat zien hoe je met de bediening van het LOGO!-paneel door menu’s navigeert en een programma invoert. De precieze schermen en toetsfuncties hangen af van het toestel en de firmware.</p>
  <ol class="procedure-list">
    <li><b>Identificeer</b> het toestel en open de juiste handleiding; controleer of je het lokale paneel of LOGO! Soft Comfort gebruikt.</li>
    <li><b>Kies de bewerkingsmodus</b> volgens de aanwijzing van de leerkracht en de handleiding.</li>
    <li><b>Plaats de blokken</b> voor de gewenste functie en verbind ingangen, blokken en uitgangen.</li>
    <li><b>Wijs signalen toe</b> zoals I1 of Q1 en stel eventuele blokparameters zorgvuldig in.</li>
    <li><b>Controleer en bewaar</b> het programma; los meldingen op vóór je het laat uitvoeren.</li>
    <li><b>Test veilig</b> met de simulator of een goedgekeurde oefenopstelling. Start een echte installatie alleen na controle.</li>
  </ol>
  <h4>Toetsen en menu’s</h4>
  <p>Pijltjestoetsen, bevestigen en teruggaan zijn op veel apparaten herkenbare bedieningsideeën, maar knoppen, schermen en menunamen zijn niet voor elk model gelijk. Volg daarom de toestelspecifieke cursusinstructie in plaats van een andere uitvoering na te bootsen.</p>
  ${banner('Werkhouding','Wijzigingen aan een echt programma voer je alleen uit met toestemming en volgens de afgesproken STOP/RUN-procedure. Bewaar een controleerbare versie van het oorspronkelijke programma.','tip','✓')}
`)}
${panel(`
  <h3>Checklist: ben ik klaar om te testen?</h3>
  <p>Vink de punten aan die je al hebt gecontroleerd. De teller hieronder is alleen een oefenchecklist; hij bedient geen LOGO!-toestel.</p>
  <div class="checklist" id="programChecklist">
    <label class="check-row"><input type="checkbox"><span>Ik heb het exacte toesteltype en de juiste handleiding vastgesteld.</span></label>
    <label class="check-row"><input type="checkbox"><span>Mijn I/O-adressen en signaalnamen komen overeen met de opdracht.</span></label>
    <label class="check-row"><input type="checkbox"><span>Blokken, verbindingen en eventuele parameters zijn nagekeken.</span></label>
    <label class="check-row"><input type="checkbox"><span>Ik weet hoe ik de oefening veilig test en wie de controle uitvoert.</span></label>
  </div>
  <div class="check-summary" id="checkSummary" role="status">0 van 4 punten gecontroleerd.</div>
`)}
${finish()}`;

/* LES 5 · basisfuncties en de taal van LAD/FBD */
const logicRows = [
  { a: 0, b: 0, and: 0, or: 0, not: 1, nand: 1, nor: 1, xor: 0 },
  { a: 0, b: 1, and: 0, or: 1, not: 1, nand: 1, nor: 0, xor: 1 },
  { a: 1, b: 0, and: 0, or: 1, not: 0, nand: 1, nor: 0, xor: 1 },
  { a: 1, b: 1, and: 1, or: 1, not: 0, nand: 0, nor: 0, xor: 0 }
];
const gateLabels = { AND: 'EN · AND', OR: 'OF · OR', NOT: 'NIET · NOT', NAND: 'NEN · NAND', NOR: 'NOF · NOR', XOR: 'XOF · XOR' };
const gateSymbols = { AND: '&', OR: '≥1', NOT: '1', NAND: '¬&', NOR: '¬≥1', XOR: '=1' };
const evaluateGate = (gate, a, b) => {
  switch (gate) {
    case 'AND': return a && b;
    case 'OR': return a || b;
    case 'NOT': return !a;
    case 'NAND': return !(a && b);
    case 'NOR': return !(a || b);
    case 'XOR': return a !== b;
    default: return false;
  }
};
const evaluateMultiGate = (gate, values) => {
  const signals = values.map(Boolean);
  switch (gate) {
    case 'AND': return signals.length > 0 && signals.every(Boolean);
    case 'OR': return signals.some(Boolean);
    case 'NOT': return !signals[0];
    case 'NAND': return !(signals.length > 0 && signals.every(Boolean));
    case 'NOR': return !signals.some(Boolean);
    case 'XOR': return signals.length === 2 && signals[0] !== signals[1];
    default: return false;
  }
};
const m7 = () => `${chapterLine(4, 'BASISFUNCTIES & NOTATIE')}
${panel(`
  <h3>Zes basisfuncties</h3>
  <p class="lead">Leer eerst de logische functies en hun symbolen. Daarna oefen je met een begeleide simulator en pas vervolgens bouw je zelf programma’s. Bij de waarheidstabel staan alle combinaties van twee digitale ingangen. NIET keert alleen I1 om; de kolom I2 staat erbij zodat alle rijen dezelfde invoervorm hebben.</p>
  <div class="table-wrap"><table class="cmp-table logic-truth-static">
    <thead><tr><th>I1</th><th>I2</th><th>EN</th><th>OF</th><th>NIET I1</th><th>NEN</th><th>NOF</th><th>XOF</th></tr></thead>
    <tbody>${logicRows.map(row => `<tr><td>${row.a}</td><td>${row.b}</td><td>${row.and}</td><td>${row.or}</td><td>${row.not}</td><td>${row.nand}</td><td>${row.nor}</td><td>${row.xor}</td></tr>`).join('')}</tbody>
  </table></div>
  <div class="gate-definitions">
    <div><span class="gate-mark">&amp;</span><b>EN / AND</b><span>1 als alle ingangen 1 zijn.</span></div>
    <div><span class="gate-mark">≥1</span><b>OF / OR</b><span>1 als minstens één ingang 1 is.</span></div>
    <div><span class="gate-mark">1</span><b>NIET / NOT</b><span>Keert één ingang om: 0 wordt 1 en 1 wordt 0. In deze cursus wordt de NIET-poort met een 1 gemarkeerd.</span></div>
    <div><span class="gate-mark">¬&amp;</span><b>NEN / NAND</b><span>Keert de EN-uitkomst om.</span></div>
    <div><span class="gate-mark">¬≥1</span><b>NOF / NOR</b><span>Keert de OF-uitkomst om.</span></div>
    <div><span class="gate-mark">=1</span><b>XOF / XOR</b><span>Bij twee ingangen 1 als I1 en I2 verschillend zijn.</span></div>
  </div>
  <p class="viz-caption">Veelgebruikte FBD-geheugensteunen; exacte pictogrammen kunnen per LOGO!-versie verschillen.</p>
`)}
${panel(`
  <h3>Lees de bouwstenen van FBD en LAD</h3>
  <p class="lead">Een programma bestaat uit logische signalen en opdrachten. De tekening laat zien hoe die signalen worden gecombineerd; een getekende lijn in het programma is geen fysieke bedrading.</p>
  <div class="table-wrap"><table class="cmp-table">
    <thead><tr><th>Weergave</th><th>Element</th><th>Betekenis in dit lesmodel</th></tr></thead>
    <tbody>
      <tr><th>FBD</th><td><code>I1, I2 …</code> · ingangpin</td><td>Een PLC-bit met waarde 0 of 1; die kan naar één of meer functieblokken lopen.</td></tr>
      <tr><th>FBD</th><td><code>B001</code> · functieblok</td><td>Het nummer identificeert het blok. Het symbool of de functienaam (&amp;, ≥1, 1) vertelt of het EN, OF of NIET uitvoert.</td></tr>
      <tr><th>FBD</th><td>Pinnen en verbindingslijnen</td><td>Signalen gaan van links (ingangen) door het blok naar rechts (uitgang) en kunnen een volgend blok of Q/M voeden.</td></tr>
      <tr><th>LAD</th><td><code>[I1]</code> · maaktest</td><td>Waar wanneer de PLC-bit I1 = 1. In serie moeten alle contacttests waar zijn: dat is EN.</td></tr>
      <tr><th>LAD</th><td><code>[/I1]</code> · verbreektest</td><td>Waar wanneer de PLC-bit I1 = 0: een logische NIET-test. Dit is niet automatisch hetzelfde als een fysiek NC-contact.</td></tr>
      <tr><th>LAD</th><td>Parallelpad</td><td>De doorgang is waar als minstens één pad waar is: dat is OF. Een Q- of M-contact in een teruggekoppeld pad kan zelfhouding vormen.</td></tr>
      <tr><th>LAD</th><td><code>(Q1)</code> / <code>(M1)</code> · spoel</td><td>De rung-uitkomst stuurt een uitgang Q aan of schrijft naar een interne merker M. Een contact met dezelfde naam kan die toestand later testen.</td></tr>
    </tbody>
  </table></div>
  <div class="concept-pair">
    <div><span class="concept-symbol">FBD · I → [functieblok] → Q</span><b>Blokken verbinden</b><small>EN <code>&amp;</code>: alle gebruikte ingangen moeten 1 zijn. OF <code>≥1</code>: minstens één ingang moet 1 zijn. NIET <code>1</code>: keert de ingang om. De pinnen tonen waar signalen binnenkomen en weggaan.</small></div>
    <div><span class="concept-symbol">LAD · [I] / [/I] → (Q)</span><b>Netwerken lezen</b><small>Volg de logische voorwaarde van links naar rechts. Serie = EN, parallel = OF, slash = test op 0, en de spoel rechts schrijft de uitkomst naar Q of M.</small></div>
  </div>
  ${banner('Fysiek contact ≠ LAD-instructie','Een NO/NC-keuze beschrijft hoe de echte drukknop in rust werkt en welke PLC-bitwaarde binnenkomt. [I] test bit 1; [/I] test bit 0. Kijk dus eerst naar de bit, niet alleen naar de letters NO of NC.','tip','!')}
`)}
${panel(`
  <h3>LOGO!-logicasimulator</h3>
  <p>Kies een functieblok, zet I1 en I2 op 0 of 1 en vergelijk de live-uitgang met de gemarkeerde rij in de waarheidstabel.</p>
  <div class="logic-lab sim-area" id="logicLab">
    <div class="gate-picker" role="group" aria-label="Kies een logische functie">
      ${Object.entries(gateLabels).map(([key, label], index) => `<button class="sim-btn logic-choice ${index === 0 ? 'primary' : ''}" type="button" data-gate="${key}" aria-pressed="${index === 0}">${label}</button>`).join('')}
    </div>
    <div class="logic-board">
      <div class="logic-inputs">
        <button class="sim-btn input-toggle" id="logicI1" type="button" aria-pressed="false">I1 = 0</button>
        <button class="sim-btn input-toggle" id="logicI2" type="button" aria-pressed="false">I2 = 0</button>
      </div>
      <div class="logic-arrow" aria-hidden="true">→</div>
      ${fbdRuntimeMarkup({ id: 'logicFbd', block: 'B001', symbol: '&', name: 'EN · AND', inputs: ['I1', 'I2'], output: 'Q1' })}
    </div>
    <p id="logicHint" class="lab-hint" role="status">Q1 = I1 EN I2.</p>
    <div class="table-wrap"><table class="cmp-table live-truth-table"><thead><tr><th>I1</th><th>I2</th><th id="liveGateHeading">EN · AND</th></tr></thead><tbody id="liveTruthRows"></tbody></table></div>
  </div>
`)}
${panel(`
  <h3 id="blockBuilderHeading">Bouw zelf met blokken</h3>
  <p>Stel zelf een FBD-programma samen. Verbind elke blokpin met I1–I5 of met de uitgang van een eerder blok. De ingangen hieronder zijn nu <strong>momentane drukknoppen</strong>: houd ingedrukt voor 1 en laat los voor 0. Zo zie je het verschil tussen een korte puls en een opgeslagen merkerwaarde. Gebruik het M1-pulsvoorbeeld of bouw zelf verder.</p>
  <div class="block-chain-sim sim-area" id="blockChainLab">
    <div class="chain-input-panel">
      <div><b>Drukknoppen · I1–I5</b><small>Ingedrukt = 1 · losgelaten = 0. Houd meerdere knoppen tegelijk in voor combinatietests.</small></div>
      <div class="chain-inputs" role="group" aria-label="Momentane drukknopingangen I1 tot en met I5">
        ${['I1','I2','I3','I4','I5'].map(input => `<button class="sim-btn chain-input-toggle" type="button" data-chain-input="${input}" aria-pressed="false" aria-label="${input}, drukknop niet ingedrukt, ingang is 0"><b>${input}</b><small>DRUK</small><strong>0</strong></button>`).join('')}
      </div>
    </div>
    <div class="chain-toolbar"><div><b>Programmaketen</b><span id="chainBlockCount">2 / 5 blokken</span></div><div class="chain-toolbar-actions"><button class="sim-btn" type="button" data-chain-startstop>▶ M1-pulsdemo laden</button><button class="sim-btn primary" type="button" data-chain-add>+ Logisch blok</button></div></div>
    <div class="chain-sequence" id="chainSequence" aria-label="Blokken in signaalvolgorde"></div>
    <p class="chain-equation" id="chainEquation" role="status"></p>
    <div class="chain-overview-panel">
      <div class="chain-overview-head"><b>Programma-overzicht</b><small>Blokken in volgorde; alle ingangssignalen staan per blok vermeld</small></div>
      <div class="chain-overview-scroll"><div class="chain-overview-track" id="chainOverview" role="group" aria-label="Visuele LOGO!-programmaketen met afzonderlijke ingangen voor elk blok"></div></div>
    </div>
    <div class="chain-challenge"><b>Mini-opdracht · drie logische blokken</b><p>Stel B001 in op EN met I1 en I2, B002 op OF met B001.Q en I3, en B003 op NIET met B002.Q. Houd voor de combinatietest I1 en I2 tegelijk ingedrukt; laat los om beide ingangen weer 0 te maken.</p></div>
    <div class="chain-challenge chain-memory-challenge"><b>Puls en merker · M1</b><p>Klik <strong>M1-pulsdemo laden</strong>. Druk I1 kort in en laat los: de RS-uitgang M1 blijft 1, ook wanneer I1 terugvalt naar 0. Druk daarna I3 kort in om de RS-merker te resetten; M1 en Q1 vallen af. I3 is hier een algemene resetpuls, niet het start-stopvoorbeeld uit les 6: daar is I1 = START, I2 = STOP, M1 de zelfhoudmerker en Q1 de afzonderlijke uitgang.</p></div>
    <p class="viz-caption">Dit is een combinatorische leersimulator. De signalen zijn abstract; er wordt niets naar een echt toestel of machine geschreven.</p>
  </div>
`)}
${finish()}`;

/* LES 9 · speciale functies, programma wijzigen en fouten zoeken */
const m8 = () => `${chapterLine(8, 'PROGRAMMA CONTROLEREN')}
${panel(`
  <h3>Speciale functies en programma-aanpassingen</h3>
  <p class="lead">Naast de basispoorten gebruikt een LOGO!-programma functieblokken met geheugen of tijdgedrag. Deze cursus werkt vooral de timers en de set/reset-functie uit. Andere blokken, zoals tellers, volgen dezelfde werkwijze: controleer functie, aansluitingen en parameters.</p>
  <div class="procedure-grid">
    <div><span>01</span><b>Blok toevoegen</b><p>Kies de bedoelde functie en verbind de juiste signalen.</p></div>
    <div><span>02</span><b>Blok wijzigen</b><p>Controleer eerst wat de wijziging doet met de rest van het programma.</p></div>
    <div><span>03</span><b>Blok wissen</b><p>Verwijder alleen het bedoelde blok en herstel daarna eventuele open verbindingen.</p></div>
    <div><span>04</span><b>Opnieuw testen</b><p>Controleer de gewijzigde logica met alle relevante invoercombinaties.</p></div>
  </div>
  <h4>Een melding met “?”</h4>
  <p>Een vraagteken of foutmelding vraagt om onderzoek; het is geen aanwijzing om willekeurig een waarde te kiezen. Noteer de volledige melding, het bloknummer en de stap waarin ze verschijnt. Kijk daarna naar ontbrekende aansluitingen, niet-toegewezen signalen, ongeldige parameters of een onbedoeld gewist blok. De exacte tekst en oplossing kunnen per versie verschillen.</p>
`)}
${panel(`
  <h3>Foutzoeken in een vaste volgorde</h3>
  <ol class="procedure-list">
    <li><b>Beschrijf</b> wat je verwachtte en wat er werkelijk gebeurt.</li>
    <li><b>Volg het signaal</b> van I-ingang via blokken naar Q-uitgang.</li>
    <li><b>Controleer</b> NO/NC-logica, bloknummers, verbindingen en ingestelde parameters.</li>
    <li><b>Verander één ding tegelijk</b> en vergelijk de uitkomst met de waarheidstabel of opdracht.</li>
    <li><b>Bewaar de werkende versie</b> en laat onduidelijke meldingen nakijken.</li>
  </ol>
  ${questionCard('fault-parameter', 'Een timerblok toont een vraagteken bij de parameter. Wat controleer je eerst?', ['De ingestelde tijd en of de vereiste parameter ontbreekt', 'Een willekeurige uitgang om het vraagteken te laten verdwijnen', 'Alle bloknummers wissen'], 0, 'Een timer heeft een geldige, passende parameter nodig. Volg de toestel- of softwaremelding; gok niet.')}
  ${questionCard('fault-q', 'Een gesimuleerde Q1 schakelt niet terwijl je I1 bedient. Wat is een goede eerste stap?', ['Controleer de hele logische verbinding van I1 via het blok naar Q1', 'Verander meteen de bedrading van een echte installatie', 'Verwijder het programma zonder back-up'], 0, 'Volg eerst de logica en controleer de verbindingen, voorwaarden en gekozen uitgang.')}
`)}
${finish()}`;

/* LES 10 · TON en TOF timers */
const m9 = () => `${chapterLine(9, 'TIJDFUNCTIES')}
${panel(`
  <h3>Vertraagd inschakelen en vertraagd uitschakelen</h3>
  <p class="lead">Een timingfunctie reageert niet alleen op de logische waarde, maar ook op hoe lang die waarde aanwezig is. De tijdbasis en instelgrenzen zijn afhankelijk van het toestel en de gebruikte functie.</p>
  <div class="table-wrap"><table class="cmp-table">
    <thead><tr><th>Functie</th><th>Wanneer komt Q aan?</th><th>Wat gebeurt bij I1 = 0?</th></tr></thead>
    <tbody>
      <tr><td><strong>TON · inschakelvertraging</strong></td><td>Pas nadat I1 onafgebroken de ingestelde tijd 1 is geweest.</td><td>De timing wordt teruggezet; Q gaat uit.</td></tr>
      <tr><td><strong>TOF · uitschakelvertraging</strong></td><td>Q komt meteen aan wanneer I1 = 1.</td><td>Q blijft gedurende de ingestelde tijd aan en gaat daarna uit.</td></tr>
    </tbody>
  </table></div>
  <h4>Timingdiagram in woorden</h4>
  <div class="timing-examples">
    <div><b>TON</b><code>I1: 0 ── 1 ───────── 0<br>Q1: 0 ────── 1 ──── 0</code><small>Q volgt pas na de vertraging; een te korte ingangspuls wordt niet doorgegeven.</small></div>
    <div><b>TOF</b><code>I1: 0 ── 1 ────── 0<br>Q1: 0 ── 1 ───────── 0</code><small>Q volgt direct bij inschakelen en valt pas later af.</small></div>
  </div>
  ${banner('Let op','Resetgedrag, retentie, tijdseenheden en exacte parameters kunnen per timerblok en LOGO!-versie verschillen. De simulator hieronder is een leer-model, geen vervanging voor de blokhandleiding.','tip','ℹ')}
`)}
${panel(`
  <h3>Timer-simulator</h3>
  <p>Kies TON of TOF, stel een korte oefentijd in en zet I1 aan of uit. De simulator gebruikt seconden zodat je het gedrag snel kunt zien.</p>
  <div class="timer-lab sim-area" id="timerLab">
    <div class="timer-settings">
      <label for="timerType">Tijdblok</label>
      <select id="timerType"><option value="TON">TON · inschakelvertraging</option><option value="TOF">TOF · uitschakelvertraging</option></select>
      <label for="timerPreset">Oefentijd: <strong><span id="timerPresetValue">3</span> s</strong></label>
      <input id="timerPreset" type="range" min="1" max="8" step="1" value="3">
    </div>
    <div class="sim-controls"><button class="sim-btn primary" id="timerInput" type="button" aria-pressed="false">I1 = 0 · schakelaar</button><button class="sim-btn" id="timerReset" type="button">↺ Reset demo</button><span class="sim-status" id="timerStatus" role="status">Kies een functie en activeer I1.</span></div>
    ${fbdRuntimeMarkup({ id: 'timerFbd', block: 'B001', symbol: 'TON', name: 'Inschakelvertraging', inputs: ['I1'], output: 'Q1', detail: 'PT · 3 s' })}
    <div class="timer-bar"><i id="timerFill"></i><span id="timerReadout">0.0 / 3.0 s</span></div>
  </div>
`)}
${finish()}`;

/* LES 11 · vergrendeling, set/reset en retentie */
const m10 = () => `${chapterLine(10, 'GEHEUGEN & VERGRENDELING')}
${panel(`
  <h3>Houdschakeling, vergrendeling en RS-functie</h3>
  <p class="lead">Een relais kan zichzelf met een hulpcontact vasthouden nadat een startdrukknop wordt losgelaten. In een LOGO!-programma kan een geheugenfunctie dezelfde logische rol vervullen.</p>
  <div class="table-wrap"><table class="cmp-table">
    <thead><tr><th>Begrip</th><th>Wat doet het?</th><th>Wat moet je controleren?</th></tr></thead>
    <tbody>
      <tr><td><strong>Houdrelais / zelfhoud</strong></td><td>Een korte set/start-voorwaarde laat de toestand bestaan tot een reset/stop.</td><td>Hoe start en stop logisch zijn aangesloten.</td></tr>
      <tr><td><strong>RS-blok</strong></td><td>S zet Q op 1; R zet Q op 0.</td><td>In dit lesmodel heeft reset voorrang als S en R tegelijk 1 zijn.</td></tr>
      <tr><td><strong>Retentie</strong></td><td>Een geconfigureerde geheugenfunctie kan een toestand over een herstart bewaren.</td><td>Of het blok en toestel retentie ondersteunen en of dit bewust is ingesteld.</td></tr>
      <tr><td><strong>Onderlinge vergrendeling</strong></td><td>Een actieve richting blokkeert de tegengestelde richting.</td><td>Softwarelogica alleen is geen veiligheidsfunctie voor een echte machine.</td></tr>
    </tbody>
  </table></div>
  <div class="logic-formula"><span>Q<sub>links</sub> = I<sub>links</sub> EN NIET Q<sub>rechts</sub></span><span>Q<sub>rechts</sub> = I<sub>rechts</sub> EN NIET Q<sub>links</sub></span></div>
  ${banner('Veilig ontwerpen','Een LOGO!-programma vervangt niet automatisch een veiligheidsrelais, noodstopcircuit of goedgekeurde elektrische vergrendeling. Echte machinebesturingen vragen een ontwerp en controle volgens de toepasselijke veiligheidsregels.','warn','⚠')}
`)}
${panel(`
  <h3>RS-simulator: set, reset en resetprioriteit</h3>
  <p>Druk op S om Q te zetten, op R om te resetten en op S + R om de prioriteit te testen. De laatste knop simuleert een herstart met of zonder retentie.</p>
  <div class="rs-lab sim-area" id="rsLab">
    <div class="sim-controls"><button class="sim-btn primary" id="rsSet" type="button">S · SET</button><button class="sim-btn danger" id="rsReset" type="button">R · RESET</button><button class="sim-btn" id="rsBoth" type="button">S + R tegelijk</button><button class="sim-btn" id="rsPowerCycle" type="button">⏻ Simuleer herstart</button></div>
    <label class="retentive-choice"><input id="rsRetentive" type="checkbox"><span>Retentie ingeschakeld in deze demo</span></label>
    ${fbdRuntimeMarkup({ id: 'rsFbd', block: 'B001', symbol: 'RS', name: 'Resetprioriteit', inputs: ['S', 'R'], output: 'Q' })}
    <div class="rs-status" id="rsStatus" role="status">Q is 0. Wacht op S of R.</div>
  </div>
`)}
${finish()}`;

/* LES 12 · synthese, waarheidstabel en eindcheck */
const m11 = () => `${chapterLine(11, 'SYNTHESE & ZELFTOETS')}
${panel(`
  <h3>Van schema naar oplossing</h3>
  <p class="lead">Gebruik bij elke synthese dezelfde route: lees de opdracht, benoem signalen, vertaal de contacten naar logica, maak een waarheidstabel en controleer het gedrag per toestand.</p>
  <div class="synthesis-steps">
    <div><span>1</span><b>Lees</b><small>Wat is de gewenste werking?</small></div><div><span>2</span><b>Label</b><small>Welke I-ingangen en Q-uitgang zijn er?</small></div><div><span>3</span><b>Vertaal</b><small>Serie, parallel, NIET of geheugen?</small></div><div><span>4</span><b>Toets</b><small>Klopt elke rij in de waarheidstabel?</small></div>
  </div>
  <h4>Praktijkopdracht op papier of in de simulator</h4>
  <p>Een lamp Q1 mag alleen aan als <strong>I1 én I2</strong> actief zijn. Teken eerst het klassieke serieschema, bouw daarna de EN-logica met blokken en noteer de vier combinaties van I1/I2 met de uitkomst van Q1. Breid je schema vervolgens uit met een geheugenfunctie: S zet de lamp aan en R zet ze uit, met resetprioriteit.</p>
  ${banner('Inleverbaar resultaat','Een gelabeld schema, een LOGO!-blokvoorstelling, een waarheidstabel en een korte beschrijving van wat er gebeurt wanneer S en R tegelijk actief zijn.','info','✎')}
`)}
${panel(`
  <h3>Zelftoets</h3>
  <p>Kies per vraag het beste antwoord. Je krijgt meteen uitleg en kunt de vragen opnieuw proberen.</p>
  ${questionCard('synth-series', 'Twee voorwaarden staan in serie. Welke basisfunctie past daarbij?', ['EN / AND', 'OF / OR', 'XOF / XOR'], 0, 'Bij serie moeten beide voorwaarden waar zijn: dat is EN / AND.')}
  ${questionCard('synth-xor', 'Bij XOF met twee ingangen, wat is Q bij I1 = 1 en I2 = 1?', ['0', '1'], 0, 'XOF is 1 wanneer de twee ingangen verschillend zijn; bij 1 en 1 is de uitkomst 0.')}
  ${questionCard('synth-ton', 'Bij een TON is I1 korter dan de ingestelde tijd 1. Wat gebeurt er in dit lesmodel?', ['Q blijft 0; de timer wordt gereset', 'Q wordt meteen 1', 'Q blijft na het loslaten vertraagd aan'], 0, 'De inschakelvertraging moet onafgebroken aflopen. Een te korte puls zet Q niet aan.')}
  ${questionCard('synth-rs', 'S en R zijn tegelijk 1 op de RS-simulator. Welke toestand wint in dit lesmodel?', ['R · reset, dus Q = 0', 'S · set, dus Q = 1', 'De uitkomst is altijd willekeurig'], 0, 'De gebruikte lesconventie is resetprioriteit: reset wint bij gelijktijdige signalen.')}
  ${questionCard('synth-address', 'Welke aanduiding hoort bij een LOGO!-ingang?', ['I1', 'Q1', 'B001'], 0, 'I staat voor ingang; Q is een uitgang. B001 is hier een voorbeeld van een bloknummer.')}
  ${questionCard('synth-symbol', 'Welke veelgebruikte FBD-aanduiding past bij een OF-blok?', ['≥1', '&', '=1'], 0, '≥1 betekent: minstens één ingang is 1. De exacte pictogramweergave kan per LOGO!-versie verschillen.')}
`)}
${finish()}`;

const pages = [m1, m2, m3, m4, m7, m5, m6LinksRechts, m6, m8, m9, m10, m11];
const navEl = document.getElementById('lessonNav');
const contentEl = document.getElementById('lessonContent');
const sideCount = document.getElementById('sideCount');
const sideBar = document.getElementById('sideBar');

function renderNav() {
  navEl.innerHTML = chapters.map((chapter, index) => `<button type="button" data-i="${index}" class="${index === selected ? 'active' : ''} ${progress[index] ? 'is-done' : ''}" aria-current="${index === selected ? 'step' : 'false'}"><span class="n">${String(index + 1).padStart(2, '0')}</span><span class="t">${chapter}</span><span class="nav-check" aria-hidden="true">${progress[index] ? '✓' : ''}</span></button>`).join('');
  navEl.querySelectorAll('button[data-i]').forEach(button => {
    button.addEventListener('click', () => {
      selected = Number(button.dataset.i);
      render();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  });
}

function updateProgress() {
  const done = chapters.filter((_, index) => Boolean(progress[index])).length;
  sideCount.textContent = `${done} / ${chapters.length}`;
  sideBar.style.width = `${done / chapters.length * 100}%`;
  sideBar.setAttribute('aria-valuenow', String(done));
}

function render() {
  lessonCleanup();
  lessonCleanup = () => {};
  renderNav();
  updateProgress();
  contentEl.innerHTML = pages[selected]();
  const cleanup = bindLesson();
  if (typeof cleanup === 'function') lessonCleanup = cleanup;
  document.getElementById('previous').disabled = selected === 0;
  document.getElementById('next').disabled = selected === chapters.length - 1;
}

document.getElementById('previous').addEventListener('click', () => {
  if (selected > 0) { selected -= 1; render(); window.scrollTo({ top: 0, behavior: 'smooth' }); }
});
document.getElementById('next').addEventListener('click', () => {
  if (selected < chapters.length - 1) { selected += 1; render(); window.scrollTo({ top: 0, behavior: 'smooth' }); }
});
document.getElementById('quickBlockBuilder')?.addEventListener('click', () => {
  selected = 5;
  render();
  requestAnimationFrame(() => {
    document.getElementById('fbdCanvasHeading')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
});
window.addEventListener('pagehide', () => lessonCleanup(), { once: true });

function bindLesson() {
  const complete = document.getElementById('completeChapter');
  if (complete) complete.addEventListener('click', () => {
    progress[selected] = true;
    try { localStorage.setItem(stateKey, JSON.stringify(progress)); } catch (_) { /* local storage kan uitgeschakeld zijn */ }
    render();
  });
  bindQuestions();

  switch (selected) {
    case 0: return bindCoursePdfViewer();
    case 2: bindModeDemo(); break;
    case 3: bindConversionLab(); break;
    case 4: bindLogicLab(); bindBlockChainLab(); break;
    case 5: {
      const ladCleanup = bindOmkeerLadLab('startstop');
      const ladCanvasCleanup = window.bindLadCanvasLab ? window.bindLadCanvasLab() : () => {};
      const stopCleanup = bindStartStopLab();
      const canvasCleanup = bindFbdCanvasLab();
      return () => { ladCleanup(); ladCanvasCleanup(); stopCleanup(); canvasCleanup(); };
    }
    case 6: {
      const ladCleanup = bindOmkeerLadLab('omkeer');
      const ladCanvasCleanup = window.bindLadCanvasLab ? window.bindLadCanvasLab() : () => {};
      const canvasCleanup = bindFbdCanvasLab();
      return () => { ladCleanup(); ladCanvasCleanup(); canvasCleanup(); };
    }
    case 7: bindProgramChecklist(); break;
    case 9: return bindTimerLab();
    case 10: return bindRSLab();
    default: break;
  }
}

function bindQuestions() {
  contentEl.querySelectorAll('.question-card[data-correct]').forEach(card => {
    const feedback = card.querySelector('.fb');
    card.querySelectorAll('button[data-answer]').forEach(button => {
      button.addEventListener('click', () => {
        const chosen = Number(button.dataset.answer);
        const correct = chosen === Number(card.dataset.correct);
        card.querySelectorAll('button[data-answer]').forEach(option => {
          option.classList.remove('correct', 'wrong');
          option.setAttribute('aria-pressed', String(option === button));
        });
        button.classList.add(correct ? 'correct' : 'wrong');
        feedback.textContent = `${correct ? 'Juist. ' : 'Nog niet. '}${card.dataset.explanation}`;
        feedback.className = `fb show ${correct ? 'ok' : 'no'}`;
      });
    });
  });
}

function setLed(id, active) {
  const element = document.getElementById(id);
  if (element) element.classList.toggle('on', Boolean(active));
}
function setToggle(button, value, prefix) {
  if (!button) return;
  button.textContent = `${prefix} = ${value ? 1 : 0}`;
  button.setAttribute('aria-pressed', String(Boolean(value)));
}

function bindModeDemo() {
  const stop = document.getElementById('modeStop');
  const run = document.getElementById('modeRun');
  const input = document.getElementById('modeInput');
  const status = document.getElementById('modeStatus');
  const flow = document.getElementById('modeFlowDemo');
  const inputNode = document.getElementById('modeInputNode');
  const inputState = document.getElementById('modeInputState');
  const programNode = document.getElementById('modeProgramNode');
  const programState = document.getElementById('modeProgramState');
  const inputWire = document.getElementById('modeInputWire');
  const outputWire = document.getElementById('modeOutputWire');
  const outputLamp = document.getElementById('modeOutputLamp');
  const lampState = document.getElementById('modeLampState');
  let running = false;
  let i1 = false;
  const update = () => {
    const q1 = Boolean(running && i1);
    stop.setAttribute('aria-pressed', String(!running));
    run.setAttribute('aria-pressed', String(running));
    setToggle(input, i1, 'I1');
    setLed('modeInputLed', i1);
    setLed('modeOutputLed', q1);
    inputNode.classList.toggle('is-on', i1);
    programNode.classList.toggle('is-running', running);
    inputWire.classList.toggle('is-on', q1);
    outputWire.classList.toggle('is-on', q1);
    outputLamp.classList.toggle('is-on', q1);
    inputState.textContent = `${Number(i1)} · ${i1 ? 'AAN' : 'UIT'}`;
    programState.textContent = running ? 'RUN' : 'STOP';
    lampState.textContent = q1 ? 'AAN' : 'UIT';
    flow.setAttribute('aria-label', `Virtuele signaalweg: I1 = ${Number(i1)}, LOGO! in ${running ? 'RUN' : 'STOP'}, Q1 = ${Number(q1)}.`);
    inputNode.setAttribute('aria-label', `LOGO!-ingang I1 = ${Number(i1)}`);
    programNode.setAttribute('aria-label', `LOGO!-programma staat in ${running ? 'RUN' : 'STOP'}`);
    outputLamp.setAttribute('aria-label', `Uitgang Q1 en lamp zijn ${q1 ? 'aan' : 'uit'}`);
    status.textContent = running
      ? `Demo in RUN: Q1 volgt I1 (${Number(q1)}).`
      : `Demo in STOP: I1 = ${Number(i1)}, maar de software-uitgang wordt niet bijgewerkt.`;
  };
  stop.addEventListener('click', () => { running = false; update(); });
  run.addEventListener('click', () => { running = true; update(); });
  input.addEventListener('click', () => { i1 = !i1; update(); });
  update();
}

function bindConversionLab() {
  const root = document.getElementById('convertLab');
  const button1 = document.getElementById('convertI1');
  const button2 = document.getElementById('convertI2');
  const result = document.getElementById('convertResult');
  let mode = 'AND';
  let i1 = false;
  let i2 = false;
  const update = () => {
    const q = mode === 'AND' ? i1 && i2 : i1 || i2;
    root.querySelectorAll('[data-convert]').forEach(button => {
      const active = button.dataset.convert === mode;
      button.classList.toggle('primary', active);
      button.setAttribute('aria-pressed', String(active));
    });
    setToggle(button1, i1, 'I1'); setToggle(button2, i2, 'I2');
    setFbdRuntimePin('convertFbd', 'I1', i1);
    setFbdRuntimePin('convertFbd', 'I2', i2);
    setFbdRuntimePin('convertFbd', 'Q1', q);
    setFbdRuntimeCore('convertFbd', mode === 'AND' ? '&' : '≥1', mode === 'AND' ? 'Serie · EN' : 'Parallel · OF', q);
    result.textContent = `Formule: Q1 = ${mode === 'AND' ? 'I1 EN I2' : 'I1 OF I2'}`;
  };
  root.querySelectorAll('[data-convert]').forEach(button => button.addEventListener('click', () => { mode = button.dataset.convert; update(); }));
  button1.addEventListener('click', () => { i1 = !i1; update(); });
  button2.addEventListener('click', () => { i2 = !i2; update(); });
  update();
}

function bindCoursePdfViewer() {
  const root = document.getElementById('plcCoursePdfViewer');
  if (!root) return () => {};

  const eventController = new AbortController();
  const pageCount = Math.max(1, Number(root.dataset.pageCount) || 40);
  const pageImage = root.querySelector('[data-course-pdf-image]');
  const pageInput = root.querySelector('[data-course-pdf-page-number]');
  const viewport = root.querySelector('[data-course-pdf-viewport]');
  const status = root.querySelector('[data-course-pdf-status]');
  const previousButton = root.querySelector('[data-course-pdf-prev]');
  const nextButton = root.querySelector('[data-course-pdf-next]');
  const printButton = root.querySelector('[data-course-pdf-print]');
  let pageNumber = 1;
  let printDocument = null;
  let printState = 'idle';
  let printHadBeforeEvent = false;
  let blockedPrintTimer = null;
  let handleBeforePrint = null;
  let handleAfterPrint = null;

  const imagePath = number => `assets/plc/course-pages/page-${String(number).padStart(3, '0')}.webp?v=course-webp-20261211-v1`;
  const showPage = number => {
    const parsed = Number(number);
    if (!Number.isInteger(parsed) || parsed < 1 || parsed > pageCount) {
      if (pageInput) pageInput.value = String(pageNumber);
      if (status) status.textContent = `Kies een paginanummer van 1 tot en met ${pageCount}.`;
      return;
    }
    pageNumber = parsed;
    if (pageImage) {
      pageImage.src = imagePath(pageNumber);
      pageImage.alt = `Pagina ${pageNumber} van ${pageCount} van de Complete TSmartLabs LOGO!-cursus`;
    }
    if (pageInput) pageInput.value = String(pageNumber);
    if (previousButton) previousButton.disabled = pageNumber <= 1;
    if (nextButton) nextButton.disabled = pageNumber >= pageCount;
    if (viewport) {
      viewport.scrollTop = 0;
      viewport.setAttribute('aria-label', `Cursusviewer, pagina ${pageNumber} van ${pageCount}`);
    }
    if (status) status.textContent = `Pagina ${pageNumber} van ${pageCount}. Gebruik Vorige/Volgende of voer een paginanummer in.`;
  };

  const removePrintDocument = () => {
    if (blockedPrintTimer !== null) window.clearTimeout(blockedPrintTimer);
    blockedPrintTimer = null;
    if (handleBeforePrint) window.removeEventListener('beforeprint', handleBeforePrint);
    if (handleAfterPrint) window.removeEventListener('afterprint', handleAfterPrint);
    handleBeforePrint = null;
    handleAfterPrint = null;
    document.body.classList.remove('plc-course-pdf-printing');
    printDocument?.remove();
    printDocument = null;
    printState = 'idle';
    printHadBeforeEvent = false;
    if (printButton?.isConnected) {
      printButton.disabled = false;
      printButton.textContent = 'Afdrukken / bewaar als PDF';
    }
  };

  const preparePrintDocument = async () => {
    if (printState !== 'idle' || !printButton) return;
    printState = 'preparing';
    printButton.disabled = true;
    printButton.textContent = 'Pagina’s laden…';
    if (status) status.textContent = `De ${pageCount} pagina’s worden klaargezet om af te drukken…`;

    printDocument = document.createElement('div');
    printDocument.className = 'plc-course-pdf-print-document';
    printDocument.setAttribute('aria-hidden', 'true');
    printDocument.innerHTML = Array.from({ length: pageCount }, (_, index) => {
      const number = index + 1;
      return `<img class="plc-course-pdf-print-page" src="${imagePath(number)}" width="1190" height="1684" loading="eager" decoding="async" alt="">`;
    }).join('');
    document.body.appendChild(printDocument);

    const images = [...printDocument.querySelectorAll('img')];
    const loaded = await Promise.all(images.map(image => new Promise(resolve => {
      const finish = () => resolve(image.naturalWidth > 0);
      if (image.complete) { finish(); return; }
      image.addEventListener('load', finish, { once: true });
      image.addEventListener('error', finish, { once: true });
      eventController.signal.addEventListener('abort', finish, { once: true });
    })));
    if (eventController.signal.aborted) { removePrintDocument(); return; }

    const loadedCount = loaded.filter(Boolean).length;
    if (loadedCount !== pageCount) {
      removePrintDocument();
      if (status) status.textContent = `Niet alle pagina’s konden worden geladen (${loadedCount}/${pageCount}). Probeer opnieuw of download de originele PDF.`;
      return;
    }
    printState = 'ready';
    printButton.disabled = false;
    printButton.textContent = 'Afdrukken nu';
    if (status) status.textContent = `Alle ${pageCount} pagina’s staan klaar. Klik op ‘Afdrukken nu’ en kies daarna een printer of ‘Opslaan als PDF’.`;
  };

  const printNow = () => {
    if (printState !== 'ready' || !printDocument) return;
    printState = 'printing';
    printButton.disabled = true;
    printHadBeforeEvent = false;
    document.body.classList.add('plc-course-pdf-printing');
    if (status) status.textContent = 'De afdrukdialoog wordt geopend…';
    handleBeforePrint = () => { printHadBeforeEvent = true; };
    handleAfterPrint = () => {
      removePrintDocument();
      if (status) status.textContent = `Pagina ${pageNumber} van ${pageCount}. Gebruik Vorige/Volgende of voer een paginanummer in.`;
    };
    window.addEventListener('beforeprint', handleBeforePrint, { once: true, signal: eventController.signal });
    window.addEventListener('afterprint', handleAfterPrint, { once: true, signal: eventController.signal });
    try {
      window.print();
    } catch (_) {
      removePrintDocument();
      if (status) status.textContent = 'Afdrukken wordt door deze browserweergave geblokkeerd. Download de originele PDF om die vanuit een PDF-app af te drukken.';
      return;
    }
    blockedPrintTimer = window.setTimeout(() => {
      if (printState !== 'printing' || printHadBeforeEvent) return;
      removePrintDocument();
      if (status) status.textContent = 'Deze browserweergave heeft het afdrukvenster geblokkeerd. Download de originele PDF om die vanuit een PDF-app af te drukken.';
    }, 1200);
  };

  previousButton?.addEventListener('click', () => showPage(pageNumber - 1), { signal: eventController.signal });
  nextButton?.addEventListener('click', () => showPage(pageNumber + 1), { signal: eventController.signal });
  pageInput?.addEventListener('change', () => showPage(pageInput.value), { signal: eventController.signal });
  pageInput?.addEventListener('keydown', event => {
    if (event.key !== 'Enter') return;
    event.preventDefault();
    showPage(pageInput.value);
  }, { signal: eventController.signal });
  viewport?.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft' && pageNumber > 1) { event.preventDefault(); showPage(pageNumber - 1); }
    if (event.key === 'ArrowRight' && pageNumber < pageCount) { event.preventDefault(); showPage(pageNumber + 1); }
  }, { signal: eventController.signal });
  printButton?.addEventListener('click', () => {
    if (printState === 'ready') printNow();
    else if (printState === 'idle') preparePrintDocument();
  }, { signal: eventController.signal });

  showPage(1);
  return () => {
    eventController.abort();
    removePrintDocument();
  };
}

function bindOmkeerLadLab(initialMode = 'startstop') {
  const root = document.getElementById('ladOmkeerLab');
  if (!root) return () => {};

  const eventController = new AbortController();
  const state = { mode: initialMode, pressed: { I1: false, I2: false, I3: false }, m1: false, q1: false, q2: false, extraContacts: { ssM1: [], ssQ1: [], q1: [], q2: [] }, extraResults: {}, lastExtraBlock: null, nextExtraId: 1, contactType: 'NO', fullscreen: false, fullscreenBodyOverflow: '' };
  const activePointers = new Map();
  const activeKeys = new Map();
  const pulseTimers = new Set();
  let lastKeyboardEventAt = 0;
  const buttons = [...root.querySelectorAll('[data-lad-input]')];
  const status = root.querySelector('#ladOmkeerStatus');
  const editorStatus = root.querySelector('#ladContactEditorStatus');
  const targetSelect = root.querySelector('#ladBuilderTarget');
  const signalSelect = root.querySelector('#ladBuilderSignal');
  const contactTypeButtons = [...root.querySelectorAll('[data-lad-contact-type]')];
  const addedContactList = root.querySelector('#ladAddedContactList');
  const addedContactPreview = root.querySelector('#ladAddedContactPreview');
  const extraNetworkLabel = root.querySelector('#ladExtraNetworkLabel');
  const extraEquation = root.querySelector('#ladExtraEquation');
  const fullscreenButton = root.querySelector('[data-lad-fullscreen]');
  const modeDefinitions = {
    startstop: {
      heading: 'START-STOP · interactief LAD',
      intro: 'START-STOP · START zit op I1 (fysiek NO, rust = 0) en STOP op I2 (fysiek NC, vrij = 1). De LAD-test [I2] staat vooraan; [I1] START en [M1] zelfhouding staan parallel. M1 stuurt Q1 aan.',
      compareNote: 'De FBD-bouwer hieronder gebruikt dezelfde START-STOP-toewijzing: I1 fysiek NO voor START en I2 fysiek NC als STOP-vrijgave.',
      diagramLabel: 'START-STOP ladderdiagram met M1-zelfhouding en Q1-uitgang',
      resetLabel: '↺ Reset START-STOP',
      inputs: {
        I1: { label: 'I1 · START', contact: 'NO', help: 'Druk kort in · start M1/Q1', role: 'START' },
        I2: { label: 'I2 · STOP', contact: 'NC', help: 'Druk in · NC opent, STOP actief', role: 'STOP' },
        I3: { label: 'I3 · NIET GEBRUIKT', contact: '—', help: 'Niet gebruikt in dit voorbeeld', role: 'niet gebruikt' }
      },
      signalLabels: { I1: 'START · NO', I2: 'STOP-vrijgave · NC' }
    },
    omkeer: {
      heading: 'Links-Rechts · interactief LAD',
      intro: 'Links-Rechts-omkeerschakeling · I1 is de fysieke NC-vrijgave (los = bit 1); I2 vraagt Q1 aan en I3 vraagt Q2 aan. De LAD-contacten testen PLC-bits: [I1] is waar zolang de NC-vrijgave gesloten is.',
      compareNote: 'Laad de Links-Rechts-preset in de FBD-bouwer hieronder en vergelijk I1–I3 en Q1/Q2 met de top-down stuurkring hierboven.',
      diagramLabel: 'Omkeerschakeling in ladderdiagram met Q1- en Q2-vergrendeling',
      resetLabel: '↺ Reset Q1 / Q2',
      inputs: {
        I1: { label: 'I1 · VRIJGAVE', contact: 'NC', help: 'Druk in om de vrijgave te onderbreken', role: 'vrijgave' },
        I2: { label: 'I2 · AANVRAAG Q1', contact: 'NO', help: 'Druk kort in · Q1-richting', role: 'aanvraag Q1' },
        I3: { label: 'I3 · AANVRAAG Q2', contact: 'NO', help: 'Druk kort in · Q2-richting', role: 'aanvraag Q2' }
      },
      signalLabels: { I1: 'NC-vrijgave', I2: 'aanvraag Q1', I3: 'aanvraag Q2' }
    }
  };

  const clearPulseTimers = () => {
    pulseTimers.forEach(timer => window.clearTimeout(timer));
    pulseTimers.clear();
  };
  const getBits = () => state.mode === 'startstop'
    ? { I1: state.pressed.I1, I2: !state.pressed.I2, I3: false }
    : { I1: !state.pressed.I1, I2: state.pressed.I2, I3: state.pressed.I3 };
  const setWire = (id, active) => root.querySelector(`[data-lad-wire="${id}"]`)?.classList.toggle('is-energized', Boolean(active));
  const setContact = (id, closed, flowing) => {
    const contact = root.querySelector(`[data-lad-contact="${id}"]`);
    if (!contact) return;
    contact.classList.toggle('is-closed', Boolean(closed));
    contact.classList.toggle('is-flowing', Boolean(flowing));
  };

  const extraNetworkDefinitions = {
    q1: { modes: ['omkeer'], label: 'Netwerk 1 · Q1-richting', output: 'Q1' },
    q2: { modes: ['omkeer'], label: 'Netwerk 2 · Q2-richting', output: 'Q2' },
    ssM1: { modes: ['startstop'], label: 'Netwerk 1 · M1-zelfhouding', output: 'M1' },
    ssQ1: { modes: ['startstop'], label: 'Netwerk 2 · Q1-uitgang', output: 'Q1' }
  };
  const availableNetworks = mode => Object.entries(extraNetworkDefinitions)
    .filter(([, definition]) => definition.modes.includes(mode))
    .map(([key]) => key);
  const selectedNetwork = () => extraNetworkDefinitions[targetSelect?.value] ? targetSelect.value : (state.mode === 'startstop' ? 'ssM1' : 'q1');
  const signalsFor = (bits, outputs = {}) => ({
    I1: Boolean(bits.I1), I2: Boolean(bits.I2), I3: Boolean(bits.I3),
    M1: Boolean(outputs.M1 ?? state.m1), Q1: Boolean(outputs.Q1 ?? state.q1), Q2: Boolean(outputs.Q2 ?? state.q2)
  });

  function evaluateAddedContacts(network, signalValues, baseEnabled = true) {
    const contacts = state.extraContacts[network] || [];
    let flow = Boolean(baseEnabled);
    const evaluations = contacts.map(contact => {
      const signalValue = Boolean(signalValues[contact.signal]);
      const closed = contact.type === 'NC' ? !signalValue : signalValue;
      const entering = flow;
      flow = Boolean(flow && closed);
      return { ...contact, signalValue, closed, entering, flowing: flow };
    });
    state.extraResults[network] = { baseEnabled: Boolean(baseEnabled), evaluations, passed: flow };
    if (baseEnabled && contacts.length && !flow) {
      const failed = evaluations.find(item => !item.closed);
      if (failed) state.lastExtraBlock = { network, contact: failed };
    }
    return state.extraResults[network];
  }

  function renderExtraContactEditor() {
    if (!targetSelect || !signalSelect || !addedContactList || !addedContactPreview) return;
    const visibleNetworks = availableNetworks(state.mode);
    [...targetSelect.options].forEach(option => {
      const visible = visibleNetworks.includes(option.value);
      option.hidden = !visible;
      option.disabled = !visible;
    });
    if (!visibleNetworks.includes(targetSelect.value)) targetSelect.value = state.mode === 'startstop' ? 'ssM1' : 'q1';

    [...signalSelect.options].forEach(option => {
      const visible = option.value === 'M1'
        ? state.mode === 'startstop'
        : option.value === 'I3' || option.value === 'Q2'
          ? state.mode === 'omkeer'
          : true;
      option.hidden = !visible;
      option.disabled = !visible;
    });
    if (signalSelect.selectedOptions[0]?.hidden) signalSelect.value = 'I1';

    contactTypeButtons.forEach(button => {
      const selected = button.dataset.ladContactType === state.contactType;
      button.classList.toggle('is-selected', selected);
      button.setAttribute('aria-pressed', String(selected));
    });

    const network = selectedNetwork();
    const definition = extraNetworkDefinitions[network];
    const contacts = state.extraContacts[network] || [];
    const result = state.extraResults[network] || { baseEnabled: false, evaluations: [], passed: false };
    const evaluations = result.evaluations || [];
    const signals = signalsFor(getBits());
    if (extraNetworkLabel) extraNetworkLabel.textContent = definition.label;
    const clearButton = root.querySelector('[data-lad-clear-contacts]');
    if (clearButton) clearButton.disabled = contacts.length === 0;
    const addButton = root.querySelector('[data-lad-place-contact]');
    if (addButton) addButton.disabled = contacts.length >= 8;

    if (!contacts.length) {
      addedContactList.innerHTML = '<p class="lad-contact-empty">Nog geen extra contacten geplaatst.</p>';
    } else {
      addedContactList.innerHTML = contacts.map((contact, index) => {
        const evaluation = evaluations[index];
        const contactValue = evaluation ? (evaluation.closed ? 'WAAR · doorgang' : 'ONWAAR · open circuit') : 'wacht op PLC-scan';
        const instruction = contact.type === 'NC' ? `[/${contact.signal}]` : `[${contact.signal}]`;
        return `<article class="lad-added-contact-row">
          <span class="lad-added-contact-index">${index + 1}</span>
          <b class="lad-added-contact-symbol ${evaluation?.closed ? 'is-closed' : ''}">${instruction}</b>
          <small>${contact.type === 'NC' ? 'VERBREEKCONTACT' : 'MAAKCONTACT'} · ${contact.signal} = ${Number(Boolean(signals[contact.signal]))}</small>
          <span class="lad-added-contact-value ${evaluation?.closed ? 'is-closed' : ''}">${contactValue}</span>
          <div class="lad-added-contact-actions">
            <button class="lad-contact-order-button" type="button" data-lad-move-contact="up" data-lad-contact-id="${contact.id}" aria-label="Verplaats contact ${instruction} omhoog" ${index === 0 ? 'disabled' : ''}>↑</button>
            <button class="lad-contact-order-button" type="button" data-lad-move-contact="down" data-lad-contact-id="${contact.id}" aria-label="Verplaats contact ${instruction} omlaag" ${index === contacts.length - 1 ? 'disabled' : ''}>↓</button>
            <button class="lad-contact-order-button is-delete" type="button" data-lad-delete-contact="${contact.id}" aria-label="Verwijder contact ${instruction}">×</button>
          </div>
        </article>`;
      }).join('');
    }

    const activeNetwork = Boolean(result.baseEnabled);
    const rungWidth = Math.max(560, 280 + contacts.length * 112);
    const railLeft = 36;
    const railRight = rungWidth - 38;
    const coilX = railRight - 25;
    const contactStart = 150;
    const contactGap = contacts.length ? Math.min(112, (coilX - contactStart - 75) / contacts.length) : 0;
    let priorX = railLeft;
    const rungParts = contacts.map((contact, index) => {
      const evaluation = evaluations[index] || { closed: false, entering: activeNetwork, flowing: false };
      const x = contactStart + contactGap * index;
      const before = `<line class="lad-added-wire ${evaluation.entering ? 'is-energized' : ''}" x1="${priorX}" y1="76" x2="${x - 12}" y2="76"/>`;
      const bars = `<g class="lad-added-contact ${evaluation.closed ? 'is-closed' : ''} ${evaluation.flowing ? 'is-flowing' : ''}">
        <line class="lad-added-contact-bar" x1="${x - 10}" y1="58" x2="${x - 10}" y2="94"/><line class="lad-added-contact-bar" x1="${x + 10}" y1="58" x2="${x + 10}" y2="94"/>
        ${contact.type === 'NC' ? `<line class="lad-added-contact-slash" x1="${x - 14}" y1="93" x2="${x + 14}" y2="59"/>` : ''}
        <text class="lad-added-contact-label" x="${x}" y="43">${contact.type === 'NC' ? `[/${contact.signal}]` : `[${contact.signal}]`}</text>
        <text class="lad-added-contact-state" x="${x}" y="113">${evaluation.closed ? 'WAAR' : 'ONWAAR'}</text>
      </g>`;
      priorX = x + 12;
      return before + bars;
    }).join('');
    const lastFlow = contacts.length ? Boolean(evaluations[evaluations.length - 1]?.flowing) : activeNetwork;
    const firstWire = contacts.length ? '' : `<line class="lad-added-wire ${activeNetwork ? 'is-energized' : ''}" x1="${railLeft}" y1="76" x2="${coilX - 25}" y2="76"/>`;
    const finalWire = contacts.length ? `<line class="lad-added-wire ${lastFlow ? 'is-energized' : ''}" x1="${priorX}" y1="76" x2="${coilX - 25}" y2="76"/>` : '';
    addedContactPreview.innerHTML = `<svg class="lad-added-rung-svg" viewBox="0 0 ${rungWidth} 145" role="img" aria-label="${contacts.length ? `${contacts.length} extra LAD-contact${contacts.length === 1 ? '' : 'en'} in serie voor ${definition.output}` : `Nog geen extra LAD-contacten voor ${definition.output}`}" xmlns="http://www.w3.org/2000/svg">
      <rect class="lad-added-rung-bg" x="1" y="1" width="${rungWidth - 2}" height="143" rx="6"/>
      <line class="lad-added-rail" x1="${railLeft}" y1="34" x2="${railLeft}" y2="118"/><line class="lad-added-rail" x1="${railRight}" y1="34" x2="${railRight}" y2="118"/>
      ${firstWire}${rungParts}${finalWire}
      <g class="lad-added-coil ${lastFlow ? 'is-on' : ''}"><ellipse cx="${coilX}" cy="76" rx="22" ry="19"/><text x="${coilX}" y="81">${definition.output}</text></g>
      <text class="lad-added-rung-note" x="${railLeft + 5}" y="132">Alle geplaatste contacten staan in serie · PLC-scan toont de logische doorgang</text>
    </svg>`;

    if (extraEquation) {
      const instructions = contacts.map(contact => contact.type === 'NC' ? `NIET ${contact.signal}` : contact.signal);
      const extra = instructions.length ? instructions.join(' EN ') : 'geen';
      extraEquation.textContent = `Extra voorwaarden voor ${definition.label}: ${extra}.${contacts.length ? ' Een verbreekcontact is waar wanneer het bijbehorende PLC-bit 0 is.' : ''}`;
    }
  }

  function describeState(bits) {
    if (state.mode === 'startstop') {
      if (!bits.I2) return 'STOP is ingedrukt: het fysieke NC-contact opent, I2 = 0 en M1/Q1 vallen af. Laat STOP los; M1 blijft uit tot een nieuwe START-puls.';
      if (state.m1 && bits.I1) return 'START is ingedrukt: I1 = 1 en M1/Q1 zijn actief. Laat START los; het [M1]-contact neemt de zelfhouding over.';
      if (state.m1) return 'START is losgelaten (I1 = 0). M1 houdt zichzelf vast via de parallelle [M1]-tak zolang STOP-NC gesloten is (I2 = 1); Q1 volgt M1.';
      if (bits.I1) return 'I1 START = 1, maar de STOP-vrijgave I2 = 0 blokkeert de rung. M1/Q1 blijven uit.';
      return 'Gereed: START los geeft I1 = 0; STOP-NC is gesloten en geeft I2 = 1. Druk START kort in om M1/Q1 in te schakelen.';
    }
    if (!bits.I1) return 'I1 NC is open (bit 0): de vrijgave is onderbroken en Q1/Q2 zijn uit. Laat I1 los en kies daarna een richting.';
    if (state.q1 && bits.I3) return 'Q1 blijft via [Q1] vastgehouden. De tegengestelde aanvraag I3 wordt door [/Q1] geblokkeerd; open I1 NC om te stoppen voordat je Q2 kiest.';
    if (state.q2 && bits.I2) return 'Q2 blijft via [Q2] vastgehouden. De tegengestelde aanvraag I2 wordt door [/Q2] geblokkeerd; open I1 NC om te stoppen voordat je Q1 kiest.';
    if (state.q1) return 'Q1 is actief en houdt zichzelf vast via het parallelcontact [Q1]. De vergrendeling [/Q1] houdt Q2 uit.';
    if (state.q2) return 'Q2 is actief en houdt zichzelf vast via het parallelcontact [Q2]. De vergrendeling [/Q2] houdt Q1 uit.';
    if (bits.I2 && bits.I3) return 'I2 en I3 zijn tegelijk 1. De twee tegengestelde NC-instructies blokkeren beide starttakken; laat één keuze los en druk de gewenste ingang kort in.';
    if (bits.I2) return 'I2 = 1: de Q1-starttak is actief. Q1 wordt vastgehouden via [Q1] zodra de puls eindigt.';
    if (bits.I3) return 'I3 = 1: de Q2-starttak is actief. Q2 wordt vastgehouden via [Q2] zodra de puls eindigt.';
    return 'Gereed: I1 NC is gesloten (bit 1); I2 en I3 zijn los (bit 0). Druk I2 of I3 kort in om Q1 of Q2 te kiezen.';
  }

  function render() {
    const bits = getBits();
    let wireStates;
    let contactStates;
    let junctionStates;
    state.lastExtraBlock = null;

    if (state.mode === 'startstop') {
      const oldM1 = state.m1;
      const oldQ1 = state.q1;
      const baseM1 = Boolean(bits.I2 && (bits.I1 || oldM1));
      const m1Extra = evaluateAddedContacts('ssM1', signalsFor(bits, { M1: oldM1, Q1: oldQ1, Q2: state.q2 }), baseM1);
      state.m1 = Boolean(baseM1 && m1Extra.passed);
      const baseQ1 = state.m1;
      const q1Extra = evaluateAddedContacts('ssQ1', signalsFor(bits, { M1: state.m1, Q1: oldQ1, Q2: state.q2 }), baseQ1);
      state.q1 = Boolean(baseQ1 && q1Extra.passed);
      state.q2 = false;
      const startPath = Boolean(bits.I2 && bits.I1 && m1Extra.passed);
      const sealPath = Boolean(bits.I2 && state.m1);
      const parallelPath = Boolean(startPath || sealPath);
      wireStates = {
        ssR1Feed: true,
        ssR1AfterI2: bits.I2,
        ssR1ToI1: bits.I2,
        ssR1AfterI1: startPath,
        ssR1BranchLeft: bits.I2,
        ssR1SealBefore: bits.I2,
        ssR1SealAfter: Boolean(sealPath && m1Extra.passed),
        ssR1BranchJoin: Boolean(parallelPath && m1Extra.passed),
        ssR1ToCoil: Boolean(parallelPath && m1Extra.passed),
        ssR1AfterCoil: state.m1,
        ssR2Feed: true,
        ssR2AfterM1: state.m1,
        ssR2AfterCoil: state.q1
      };
      contactStates = {
        ssStopI2: [bits.I2, bits.I2],
        ssStartI1: [bits.I1, startPath],
        ssHoldM1: [state.m1, sealPath],
        ssOutputM1: [state.m1, state.m1]
      };
      junctionStates = {
        ssR1Split: bits.I2,
        ssR1SealSplit: bits.I2,
        ssR1Join: parallelPath,
        ssR1SealJoin: parallelPath
      };
    } else {
      state.m1 = false;
      const oldQ1 = state.q1;
      const oldQ2 = state.q2;
      // Beide netwerken lezen de vorige uitgangstoestand; extra LAD-contacten
      // worden als serievoorwaarden vóór elke spoel geëvalueerd.
      const baseQ1 = Boolean(bits.I1 && !oldQ2 && (oldQ1 || (bits.I2 && !bits.I3)));
      const baseQ2 = Boolean(bits.I1 && !oldQ1 && (oldQ2 || (bits.I3 && !bits.I2)));
      const q1Extra = evaluateAddedContacts('q1', signalsFor(bits, { M1: false, Q1: oldQ1, Q2: oldQ2 }), baseQ1);
      const q2Extra = evaluateAddedContacts('q2', signalsFor(bits, { M1: false, Q1: oldQ1, Q2: oldQ2 }), baseQ2);
      state.q1 = Boolean(baseQ1 && q1Extra.passed);
      state.q2 = Boolean(baseQ2 && q2Extra.passed);

      const q1StartPath = Boolean(bits.I1 && bits.I2 && !bits.I3 && q1Extra.passed);
      const q1SealPath = Boolean(bits.I1 && state.q1);
      const q1ParallelPath = Boolean(q1StartPath || q1SealPath);
      const q1AfterInterlock = Boolean(q1ParallelPath && !state.q2);
      const q2StartPath = Boolean(bits.I1 && bits.I3 && !bits.I2 && q2Extra.passed);
      const q2SealPath = Boolean(bits.I1 && state.q2);
      const q2ParallelPath = Boolean(q2StartPath || q2SealPath);
      const q2AfterInterlock = Boolean(q2ParallelPath && !state.q1);

      wireStates = {
        q1Feed: true,
        q1AfterI1: bits.I1,
        q1UpperToI2: bits.I1,
        q1AfterI2: Boolean(bits.I1 && bits.I2),
        q1AfterI3: q1StartPath,
        q1BranchLeft: bits.I1,
        q1SealBefore: bits.I1,
        q1SealAfter: q1SealPath,
        q1BranchJoin: q1ParallelPath,
        q1BeforeInterlock: q1ParallelPath,
        q1AfterInterlock,
        q1CoilAfter: state.q1,
        q2Feed: true,
        q2AfterI1: bits.I1,
        q2UpperToI3: bits.I1,
        q2AfterI3: Boolean(bits.I1 && bits.I3),
        q2AfterI2: q2StartPath,
        q2BranchLeft: bits.I1,
        q2SealBefore: bits.I1,
        q2SealAfter: q2SealPath,
        q2BranchJoin: q2ParallelPath,
        q2BeforeInterlock: q2ParallelPath,
        q2AfterInterlock,
        q2CoilAfter: state.q2
      };
      contactStates = {
        q1I1: [bits.I1, bits.I1],
        q1I2: [bits.I2, Boolean(bits.I1 && bits.I2)],
        q1I3: [!bits.I3, q1StartPath],
        q1Seal: [state.q1, q1SealPath],
        q1Interlock: [!state.q2, q1AfterInterlock],
        q2I1: [bits.I1, bits.I1],
        q2I3: [bits.I3, Boolean(bits.I1 && bits.I3)],
        q2I2: [!bits.I2, q2StartPath],
        q2Seal: [state.q2, q2SealPath],
        q2Interlock: [!state.q1, q2AfterInterlock]
      };
      junctionStates = {
        q1Split: bits.I1,
        q1SealSplit: bits.I1,
        q1Join: q1ParallelPath,
        q1SealJoin: q1ParallelPath,
        q2Split: bits.I1,
        q2SealSplit: bits.I1,
        q2Join: q2ParallelPath,
        q2SealJoin: q2ParallelPath
      };
    }

    Object.entries(wireStates).forEach(([id, active]) => setWire(id, active));
    Object.entries(contactStates).forEach(([id, [closed, flowing]]) => setContact(id, closed, flowing));
    Object.entries(junctionStates).forEach(([id, active]) => {
      root.querySelector(`[data-lad-junction="${id}"]`)?.classList.toggle('is-energized', Boolean(active));
    });

    const definitions = modeDefinitions[state.mode].inputs;
    buttons.forEach(button => {
      const input = button.dataset.ladInput;
      const definition = definitions[input];
      const pressed = Boolean(state.pressed[input]);
      const bit = Number(Boolean(bits[input]));
      const physicalState = definition.contact === 'NC'
        ? (pressed ? 'ingedrukt en open' : 'los en gesloten')
        : (pressed ? 'ingedrukt en gesloten' : 'los en open');
      button.classList.toggle('is-pressed', pressed);
      button.setAttribute('aria-pressed', String(pressed));
      button.setAttribute('aria-label', `${input} ${definition.role}, fysiek ${definition.contact}, ${physicalState}, PLC-bit ${bit}.`);
      const readout = root.querySelector(`#ladBit${input}`);
      if (readout) readout.textContent = definition.contact === 'NC'
        ? `PLC-bit ${input} = ${bit} · NC ${bits[input] ? 'gesloten' : 'open'}`
        : definition.contact === 'NO'
          ? `PLC-bit ${input} = ${bit} · NO ${bits[input] ? 'gesloten' : 'open'}`
          : 'Niet gebruikt in dit voorbeeld';
    });

    for (const input of ['I1', 'I2', 'I3']) {
      const signal = root.querySelector(`#ladSignal${input}`);
      const value = root.querySelector(`#ladSignalValue${input}`);
      if (signal) signal.classList.toggle('is-on', Boolean(bits[input]));
      if (value) value.textContent = String(Number(Boolean(bits[input])));
    }
    for (const [name, active] of [['M1', state.m1], ['Q1', state.q1], ['Q2', state.q2]]) {
      const signal = root.querySelector(`#ladSignal${name}`);
      const value = root.querySelector(`#ladSignalValue${name}`);
      const coil = root.querySelector(`[data-lad-coil="${name}"]`);
      if (signal) signal.classList.toggle('is-on', Boolean(active));
      if (value) value.textContent = String(Number(Boolean(active)));
      if (coil) {
        coil.classList.toggle('is-on', Boolean(active));
        coil.setAttribute('aria-label', `${name}-${name === 'M1' ? 'merker' : 'spoel'}, ${active ? 'aan' : 'uit'}`);
      }
    }
    if (status) {
      if (state.lastExtraBlock) {
        const blocked = state.lastExtraBlock;
        const network = extraNetworkDefinitions[blocked.network];
        const contact = blocked.contact;
        const instruction = contact.type === 'NC' ? `[/${contact.signal}]` : `[${contact.signal}]`;
        status.textContent = `${network.output} is uit: het zelf geplaatste contact ${instruction} op ${network.label} is niet waar (PLC-bit ${contact.signal} = ${Number(Boolean(signalsFor(bits)[contact.signal]))}). Pas de voorwaarden aan of wis dit contact.`;
      } else {
        status.textContent = describeState(bits);
      }
    }
    renderExtraContactEditor();
  }

  function setLadFullscreen(open) {
    if (state.fullscreen === open) return;
    state.fullscreen = open;
    root.classList.toggle('is-fullscreen', open);
    if (open) {
      state.fullscreenBodyOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = state.fullscreenBodyOverflow;
      state.fullscreenBodyOverflow = '';
    }
    if (fullscreenButton) {
      fullscreenButton.setAttribute('aria-pressed', String(open));
      fullscreenButton.textContent = open ? '× Sluit volledig scherm' : '⛶ Volledig scherm';
    }
  }

  function openLadFullscreen() {
    setLadFullscreen(true);
    try {
      const request = root.requestFullscreen?.();
      if (request && typeof request.then === 'function') {
        request.then(() => {
          // Esc kan zijn ingedrukt voordat de native fullscreen-aanvraag klaar was.
          if (!state.fullscreen && document.fullscreenElement === root && document.exitFullscreen) {
            const exit = document.exitFullscreen();
            if (exit && typeof exit.catch === 'function') exit.catch(() => {});
          }
        }).catch(() => {});
      }
    } catch (_) { /* De CSS-weergave blijft als terugval beschikbaar. */ }
  }

  function closeLadFullscreen() {
    const nativeFullscreen = document.fullscreenElement === root;
    setLadFullscreen(false);
    if (nativeFullscreen && document.exitFullscreen) {
      try {
        const exit = document.exitFullscreen();
        if (exit && typeof exit.catch === 'function') exit.catch(() => {});
      } catch (_) { /* De CSS-weergave is al gesloten. */ }
    }
  }

  document.addEventListener('fullscreenchange', () => {
    if (state.fullscreen && document.fullscreenElement !== root) setLadFullscreen(false);
  }, { signal: eventController.signal });
  window.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || !state.fullscreen) return;
    event.preventDefault();
    closeLadFullscreen();
  }, { signal: eventController.signal });

  function configureMode(mode) {
    if (!modeDefinitions[mode]) return;
    clearPulseTimers();
    activePointers.clear();
    activeKeys.clear();
    state.mode = mode;
    root.dataset.ladMode = mode;
    state.pressed = { I1: false, I2: false, I3: false };
    state.m1 = false;
    state.q1 = false;
    state.q2 = false;
    const definition = modeDefinitions[mode];

    const intro = document.getElementById('ladExampleIntro');
    const currentExample = root.querySelector('#ladCurrentExample');
    const compareNote = root.querySelector('#ladFbdCompareNote');
    const diagramScroll = root.querySelector('.lad-diagram-scroll');
    const resetButton = root.querySelector('[data-lad-reset]');
    if (currentExample) currentExample.textContent = definition.heading;
    if (intro) intro.textContent = definition.intro;
    if (compareNote) compareNote.textContent = definition.compareNote;
    if (diagramScroll) diagramScroll.setAttribute('aria-label', `${definition.diagramLabel}; horizontaal schuiven op een smal scherm`);
    if (resetButton) resetButton.textContent = definition.resetLabel;

    root.querySelectorAll('[data-lad-example]').forEach(button => {
      const active = button.dataset.ladExample === mode;
      button.classList.toggle('primary', active);
      button.setAttribute('aria-pressed', String(active));
    });
    root.querySelectorAll('[data-lad-diagram]').forEach(diagram => diagram.toggleAttribute('hidden', diagram.dataset.ladDiagram !== mode));
    root.querySelectorAll('[data-lad-compare]').forEach(row => { row.hidden = row.dataset.ladCompare !== mode; });
    root.querySelectorAll('[data-lad-steps]').forEach(steps => { steps.hidden = steps.dataset.ladSteps !== mode; });
    const conflictPanel = root.querySelector('[data-lad-conflict-panel]');
    if (conflictPanel) conflictPanel.hidden = mode !== 'omkeer';
    const signalVisibility = { I3: mode !== 'startstop', M1: mode === 'startstop', Q2: mode !== 'startstop' };
    Object.entries(signalVisibility).forEach(([name, visible]) => {
      const signal = root.querySelector(`#ladSignal${name}`);
      if (signal) signal.hidden = !visible;
    });
    buttons.forEach(button => {
      const input = button.dataset.ladInput;
      const inputDefinition = definition.inputs[input];
      const card = root.querySelector(`[data-lad-input-card="${input}"]`);
      if (card) card.hidden = input === 'I3' && mode === 'startstop';
      button.disabled = input === 'I3' && mode === 'startstop';
      const title = button.querySelector('.lad-input-button-head b');
      const contact = button.querySelector('.lad-input-button-head span');
      const help = button.querySelector('.lad-input-button-help');
      if (title) title.textContent = inputDefinition.label;
      if (contact) contact.textContent = inputDefinition.contact;
      if (help) help.textContent = inputDefinition.help;
      const signalLabel = root.querySelector(`[data-lad-signal-label="${input}"]`);
      if (signalLabel && definition.signalLabels[input]) signalLabel.textContent = definition.signalLabels[input];
    });
    if (targetSelect) targetSelect.value = mode === 'startstop' ? 'ssM1' : 'q1';
    if (editorStatus) editorStatus.textContent = 'Kies een signaal en een maak- of verbreekinstructie en plaats die op het geselecteerde netwerk.';
    render();
  }

  const releaseMomentaryInput = input => {
    const stillHeld = [...activePointers.values(), ...activeKeys.values()].includes(input);
    if (stillHeld || !state.pressed[input]) return;
    state.pressed[input] = false;
    render();
  };
  const releasePointer = event => {
    const input = activePointers.get(event.pointerId);
    if (!input) return;
    activePointers.delete(event.pointerId);
    releaseMomentaryInput(input);
  };
  const releaseAll = () => {
    activePointers.clear();
    activeKeys.clear();
    const changed = Object.values(state.pressed).some(Boolean);
    state.pressed = { I1: false, I2: false, I3: false };
    if (changed) render();
  };

  buttons.forEach(button => {
    const input = button.dataset.ladInput;
    button.addEventListener('pointerdown', event => {
      if (event.button !== undefined && event.button !== 0) return;
      event.preventDefault();
      activePointers.set(event.pointerId, input);
      try { button.setPointerCapture(event.pointerId); } catch (_) { /* pointer capture is optional */ }
      state.pressed[input] = true;
      render();
    }, { signal: eventController.signal });
    button.addEventListener('pointerup', releasePointer, { signal: eventController.signal });
    button.addEventListener('pointercancel', releasePointer, { signal: eventController.signal });
    button.addEventListener('lostpointercapture', releasePointer, { signal: eventController.signal });
    button.addEventListener('contextmenu', event => event.preventDefault(), { signal: eventController.signal });
    button.addEventListener('keydown', event => {
      if (event.key !== 'Enter' && event.key !== ' ') return;
      event.preventDefault();
      lastKeyboardEventAt = Date.now();
      const key = `${input}:${event.code || event.key}`;
      if (event.repeat || activeKeys.has(key)) return;
      activeKeys.set(key, input);
      state.pressed[input] = true;
      render();
    }, { signal: eventController.signal });
    button.addEventListener('keyup', event => {
      if (event.key !== 'Enter' && event.key !== ' ') return;
      event.preventDefault();
      lastKeyboardEventAt = Date.now();
      activeKeys.delete(`${input}:${event.code || event.key}`);
      releaseMomentaryInput(input);
    }, { signal: eventController.signal });
    button.addEventListener('blur', () => {
      lastKeyboardEventAt = Date.now();
      for (const [key, heldInput] of activeKeys) if (heldInput === input) activeKeys.delete(key);
      releaseMomentaryInput(input);
    }, { signal: eventController.signal });
    // Voor een schermlezer die een synthetische klik verstuurt: korte puls.
    button.addEventListener('click', event => {
      if (event.detail !== 0 || Date.now() - lastKeyboardEventAt < 250) return;
      if ([...activePointers.values(), ...activeKeys.values()].includes(input)) return;
      state.pressed[input] = true;
      render();
      const timer = window.setTimeout(() => {
        pulseTimers.delete(timer);
        releaseMomentaryInput(input);
      }, 180);
      pulseTimers.add(timer);
    }, { signal: eventController.signal });
  });

  window.addEventListener('pointerup', releasePointer, { signal: eventController.signal });
  window.addEventListener('pointercancel', releasePointer, { signal: eventController.signal });
  window.addEventListener('blur', releaseAll, { signal: eventController.signal });
  document.addEventListener('visibilitychange', () => { if (document.hidden) releaseAll(); }, { signal: eventController.signal });
  targetSelect?.addEventListener('change', render, { signal: eventController.signal });
  signalSelect?.addEventListener('change', renderExtraContactEditor, { signal: eventController.signal });
  root.addEventListener('click', event => {
    if (event.target.closest('[data-lad-fullscreen]')) {
      state.fullscreen ? closeLadFullscreen() : openLadFullscreen();
      return;
    }
    const contactTypeButton = event.target.closest('[data-lad-contact-type]');
    if (contactTypeButton) {
      state.contactType = contactTypeButton.dataset.ladContactType === 'NC' ? 'NC' : 'NO';
      renderExtraContactEditor();
      if (editorStatus) editorStatus.textContent = `${state.contactType === 'NC' ? 'Verbreekcontact' : 'Maakcontact'} geselecteerd. Plaats het contact in de gekozen rung.`;
      return;
    }
    if (event.target.closest('[data-lad-place-contact]')) {
      const network = selectedNetwork();
      const contacts = state.extraContacts[network] || (state.extraContacts[network] = []);
      if (contacts.length >= 8) {
        if (editorStatus) editorStatus.textContent = 'Per netwerk kun je maximaal acht extra contacten plaatsen.';
        return;
      }
      const signal = ['I1', 'I2', 'I3', 'M1', 'Q1', 'Q2'].includes(signalSelect.value) ? signalSelect.value : 'I1';
      const contact = { id: state.nextExtraId++, signal, type: state.contactType };
      contacts.push(contact);
      render();
      if (editorStatus) editorStatus.textContent = `${contact.type === 'NC' ? 'Verbreekcontact' : 'Maakcontact'} ${contact.type === 'NC' ? `[/${signal}]` : `[${signal}]`} geplaatst in ${extraNetworkDefinitions[network].label}. Het contact staat in serie en wordt direct gesimuleerd.`;
      return;
    }
    if (event.target.closest('[data-lad-clear-contacts]')) {
      const network = selectedNetwork();
      const removed = (state.extraContacts[network] || []).length;
      state.extraContacts[network] = [];
      render();
      if (editorStatus) editorStatus.textContent = removed ? `De ${removed} extra contacten in ${extraNetworkDefinitions[network].label} zijn gewist.` : 'Er staan geen extra contacten in dit netwerk.';
      return;
    }
    const moveContactButton = event.target.closest('[data-lad-move-contact]');
    if (moveContactButton) {
      const contacts = state.extraContacts[selectedNetwork()] || [];
      const index = contacts.findIndex(contact => String(contact.id) === moveContactButton.dataset.ladContactId);
      const nextIndex = index + (moveContactButton.dataset.ladMoveContact === 'up' ? -1 : 1);
      if (index >= 0 && nextIndex >= 0 && nextIndex < contacts.length) {
        [contacts[index], contacts[nextIndex]] = [contacts[nextIndex], contacts[index]];
        render();
        if (editorStatus) editorStatus.textContent = 'Contactvolgorde aangepast. De PLC-simulatie gebruikt de nieuwe volgorde.';
      }
      return;
    }
    const deleteContactButton = event.target.closest('[data-lad-delete-contact]');
    if (deleteContactButton) {
      const network = selectedNetwork();
      const contacts = state.extraContacts[network] || [];
      const index = contacts.findIndex(contact => String(contact.id) === deleteContactButton.dataset.ladDeleteContact);
      if (index >= 0) {
        const [removed] = contacts.splice(index, 1);
        render();
        if (editorStatus) editorStatus.textContent = `Contact ${removed.type === 'NC' ? `[/${removed.signal}]` : `[${removed.signal}]`} verwijderd.`;
      }
      return;
    }
    const exampleButton = event.target.closest('[data-lad-example]');
    if (exampleButton) {
      configureMode(exampleButton.dataset.ladExample);
      return;
    }
    if (event.target.closest('[data-lad-conflict]')) {
      if (state.mode !== 'omkeer') return;
      if (state.q1 || state.q2) {
        if (status) status.textContent = 'Reset eerst Q1/Q2: een bestaande zelfhouding blijft actief totdat I1 NC wordt geopend.';
        return;
      }
      if (!getBits().I1 || activePointers.size || activeKeys.size) {
        if (status) status.textContent = 'Laat eerst I1, I2 en I3 los zodat I1 NC-bit 1 is en er geen knop wordt vastgehouden.';
        return;
      }
      clearPulseTimers();
      state.pressed.I2 = true;
      state.pressed.I3 = true;
      render();
      const timer = window.setTimeout(() => {
        pulseTimers.delete(timer);
        state.pressed.I2 = false;
        state.pressed.I3 = false;
        render();
      }, 900);
      pulseTimers.add(timer);
      return;
    }
    if (!event.target.closest('[data-lad-reset]')) return;
    clearPulseTimers();
    activePointers.clear();
    activeKeys.clear();
    state.pressed = { I1: false, I2: false, I3: false };
    state.m1 = false;
    state.q1 = false;
    state.q2 = false;
    render();
    if (status) status.textContent = state.mode === 'startstop'
      ? 'Reset: I1 START is los, I2 NC STOP is gesloten en M1/Q1 zijn uit.'
      : 'Reset: I1 NC is gesloten (bit 1), I2/I3 zijn los en Q1/Q2 zijn uit.';
  }, { signal: eventController.signal });

  configureMode(initialMode);
  return () => {
    if (state.fullscreen) closeLadFullscreen();
    eventController.abort();
    clearPulseTimers();
    activePointers.clear();
    activeKeys.clear();
  };
}

function bindStartStopLab() {
  const startButton = document.getElementById('ssStart');
  const stopButton = document.getElementById('ssStop');
  const resetButton = document.getElementById('ssReset');
  const status = document.getElementById('ssStatus');
  let startActive = false;
  let stopPressed = false;
  let m1 = false;
  let pulseTimer = null;

  const clearPulse = () => {
    if (pulseTimer !== null) window.clearTimeout(pulseTimer);
    pulseTimer = null;
  };
  const update = message => {
    const previousM1 = m1;
    const i2 = !stopPressed; // S2 is NC: closed/released = I2 1; pressed/open = I2 0.
    const orBefore = Boolean(startActive || previousM1);
    m1 = Boolean(orBefore && i2);
    const orValue = Boolean(startActive || m1);
    const q1 = m1;

    setFbdRuntimePin('ssFbdOr', 'I1', startActive);
    setFbdRuntimePin('ssFbdOr', 'M1', m1);
    setFbdRuntimePin('ssFbdOr', 'B001Q', orValue);
    setFbdRuntimeCore('ssFbdOr', '≥1', 'OF', orValue);
    setFbdRuntimePin('ssFbdAnd', 'B001Q', orValue);
    setFbdRuntimePin('ssFbdAnd', 'I2', i2);
    setFbdRuntimePin('ssFbdAnd', 'M1', m1);
    setFbdRuntimeCore('ssFbdAnd', '&', 'EN', m1);
    setFbdRuntimePin('ssFbdOut', 'M1', m1);
    setFbdRuntimePin('ssFbdOut', 'Q1', q1);
    setFbdRuntimeCore('ssFbdOut', 'M1', 'M1 → Q1', q1);

    setLed('ssLedI1', startActive);
    setLed('ssLedI2', i2);
    setLed('ssLedM1', m1);
    setLed('ssLedQ1', q1);
    stopButton.setAttribute('aria-pressed', String(stopPressed));
    stopButton.textContent = stopPressed
      ? 'S2 STOP ingedrukt · NC open · I2 = 0'
      : 'S2 STOP vrij · NC gesloten · I2 = 1';
    status.textContent = message || (m1
      ? 'M1 houdt zichzelf vast zolang S2 NC gesloten is (I2 = 1); Q1 volgt M1 in netwerk 2.'
      : stopPressed
        ? 'S2 STOP is ingedrukt: het NC-contact is open, I2 = 0 en M1/Q1 zijn uit.'
        : 'M1 en Q1 zijn uit. S2 NC is gesloten (I2 = 1); druk START (S1 / I1) kort in.');
  };

  startButton.addEventListener('click', () => {
    clearPulse();
    startActive = true;
    update(stopPressed
      ? 'START-puls geblokkeerd: S2 NC is open, I2 = 0 en M1/Q1 blijven uit.'
      : 'START-puls: I1 = 1 en I2 = 1; B001/B002 zetten M1 en Q1 aan.');
    pulseTimer = window.setTimeout(() => {
      pulseTimer = null;
      startActive = false;
      update(stopPressed
        ? 'De START-puls is voorbij, maar S2 NC blijft open: I2 = 0 en M1/Q1 blijven uit.'
        : m1
          ? 'START is losgelaten: I1 = 0; M1 houdt zichzelf vast zolang I2 = 1.'
          : 'De START-puls is voorbij; M1 en Q1 zijn uit.');
    }, 260);
  });
  stopButton.addEventListener('click', () => {
    if (!stopPressed) {
      stopPressed = true;
      startActive = false;
      clearPulse();
      update('STOP ingedrukt: S2 NC opent, I2 = 0 en M1/Q1 vallen af.');
    } else {
      stopPressed = false;
      update('STOP losgelaten: S2 NC sluit, I2 = 1. M1 blijft uit tot een nieuwe START-puls.');
    }
  });
  resetButton.addEventListener('click', () => {
    clearPulse();
    startActive = false;
    stopPressed = false;
    m1 = false;
    update('Demo teruggezet: I1 = 0, S2 NC gesloten en I2 = 1; M1 en Q1 = 0.');
  });
  update('START los: I1 = 0. S2 STOP vrij: NC gesloten, I2 = 1. M1 en Q1 zijn uit.');
  return clearPulse;
}

/* Les 6 · dragbare LOGO!-FBD-canvas met momentane simulatoringangen */
function bindFbdCanvasLab() {
  const root = document.getElementById('fbdCanvasLab');
  const svg = document.getElementById('fbdCanvasSvg');
  if (!root || !svg) return () => {};

  const svgNs = 'http://www.w3.org/2000/svg';
  const eventController = new AbortController();
  const isOmkeerExample = root.dataset.defaultExample === 'omkeer';
  const state = {
    nodes: [], edges: [],
    contacts: isOmkeerExample ? { I1: 'NC', I2: 'NO', I3: 'NO' } : { I1: 'NO', I2: 'NC', I3: 'NO' },
    inputRoles: isOmkeerExample ? { I1: 'VRIJGAVE', I2: 'AANVRAAG Q1', I3: 'AANVRAAG Q2' } : { I1: 'S1 START', I2: 'S2 STOP', I3: 'extra ingang' },
    pressed: { I1: false, I2: false, I3: false },
    inputs: { I1: false, I2: false, I3: false },
    memory: Object.create(null), values: Object.create(null),
    timerStates: Object.create(null), counterStates: Object.create(null), edgeStates: Object.create(null),
    selectedEdge: null, selectedNode: null, pendingSource: null, drag: null,
    fullscreen: false, fullscreenBodyOverflow: '',
    notice: '', hint: 'Klik een functieblok in de balk hierboven om het op het raster te plaatsen.',
    counters: { block: 1, marker: 1, output: 1, I1: 0, I2: 0, I3: 0, edge: 1 }
  };
  const maxNodes = 18;
  const timerTypes = new Set(['TON', 'TONR', 'TOF', 'TP']);
  const counterTypes = new Set(['CTU', 'CTD']);
  const edgeTypes = new Set(['R_TRIG', 'F_TRIG']);
  const latchTypes = new Set(['RS', 'SR']);
  const statefulTypes = new Set(['M', 'Q', ...timerTypes, ...counterTypes, ...edgeTypes, ...latchTypes]);
  const widePinTypes = new Set(['AND', 'OR', 'XOR', 'NAND', 'NOR']);
  const specs = {
    I1: { kind: 'input', label: 'I1', symbol: 'I', sub: 'INGANG', w: 60, h: 80, pins: 0 },
    I2: { kind: 'input', label: 'I2', symbol: 'I', sub: 'INGANG', w: 60, h: 80, pins: 0 },
    I3: { kind: 'input', label: 'I3', symbol: 'I', sub: 'INGANG', w: 60, h: 80, pins: 0 },
    OR: { kind: 'gate', label: 'OF', symbol: '≥1', sub: 'OF · OR', w: 60, h: 80, pins: 2 },
    AND: { kind: 'gate', label: 'EN', symbol: '&', sub: 'EN · AND', w: 60, h: 80, pins: 2 },
    NOT: { kind: 'gate', label: 'NIET', symbol: '1', sub: 'NIET · NOT', w: 60, h: 80, pins: 1 },
    XOR: { kind: 'gate', label: 'XOR', symbol: '=1', sub: 'EXCLUSIEVE OF', w: 72, h: 80, pins: 2 },
    NAND: { kind: 'gate', label: 'NAND', symbol: '&̅', sub: 'NIET EN', w: 72, h: 80, pins: 2 },
    NOR: { kind: 'gate', label: 'NOR', symbol: '≥1̅', sub: 'NIET OF', w: 72, h: 80, pins: 2 },
    RS: { kind: 'memory', label: 'RS', symbol: 'RS', sub: 'RESETPRIORITEIT', w: 72, h: 80, pins: 2 },
    SR: { kind: 'memory', label: 'SR', symbol: 'SR', sub: 'SETPRIORITEIT', w: 72, h: 80, pins: 2 },
    TON: { kind: 'timer', label: 'TON', symbol: 'TON', sub: 'INSCHAKELVERTRAGING', w: 76, h: 80, pins: 1 },
    TONR: { kind: 'timer', label: 'TONR', symbol: 'TONR', sub: 'RETENTIEVE INSCHAKELVERTRAGING', w: 82, h: 80, pins: 2 },
    TOF: { kind: 'timer', label: 'TOF', symbol: 'TOF', sub: 'UITSCHAKELVERTRAGING', w: 76, h: 80, pins: 1 },
    TP: { kind: 'timer', label: 'TP', symbol: 'TP', sub: 'PULSGEVER', w: 72, h: 80, pins: 1 },
    CTU: { kind: 'counter', label: 'CTU', symbol: 'CTU', sub: 'OPWAARTSE TELLER', w: 76, h: 80, pins: 2 },
    CTD: { kind: 'counter', label: 'CTD', symbol: 'CTD', sub: 'NEERWAARTSE TELLER', w: 76, h: 80, pins: 2 },
    R_TRIG: { kind: 'edge', label: 'R-TRIG', symbol: 'R↑', sub: 'OPGAANDE FLANK', w: 76, h: 80, pins: 1 },
    F_TRIG: { kind: 'edge', label: 'F-TRIG', symbol: 'F↓', sub: 'DALENDE FLANK', w: 76, h: 80, pins: 1 },
    M: { kind: 'marker', label: 'MERKER', symbol: 'M', sub: 'GEHEUGEN', w: 60, h: 80, pins: 1 },
    Q: { kind: 'output', label: 'UITGANG', symbol: 'Q', sub: 'UITGANG', w: 60, h: 80, pins: 1 }
  };
  const findNode = id => state.nodes.find(node => node.id === id);
  const getSpec = node => {
    const base = specs[node.type];
    if (!base) return null;
    const withPins = node.pins && node.pins !== base.pins ? { ...base, pins: node.pins } : base;
    const scale = Number(node.scale) > 0 ? Number(node.scale) : 1;
    return scale === 1 ? withPins : { ...withPins, w: withPins.w * scale, h: withPins.h * scale, scale };
  };
  const inputRole = type => state.inputRoles[type] || specs[type]?.sub || type;
  const nodeTag = node => ['I1', 'I2', 'I3'].includes(node.type) ? node.type : node.id;
  const nodeDescription = node => {
    const spec = getSpec(node);
    const signalName = spec.kind === 'input'
      ? ` · ${inputRole(node.type)} · ${state.contacts[node.type] === 'NC' ? 'verbreekcontact NC' : 'maakcontact NO'}`
      : '';
    return `${nodeTag(node)} ${spec.label}${spec.kind === 'gate' ? ' functieblok' : ''}${signalName}`;
  };
  const outputPoint = node => {
    const spec = getSpec(node);
    if (!spec) return null;
    return { x: node.x + spec.w + 8 * (spec.scale || 1), y: node.y + spec.h / 2 };
  };
  const inputPoint = (node, pin) => {
    const spec = getSpec(node);
    if (!spec || spec.pins === 0 || pin < 0 || pin >= spec.pins) return null;
    let y;
    if (spec.pins === 1) y = node.y + spec.h / 2;
    else if (spec.pins === 2) y = node.y + spec.h * 0.37 + pin * spec.h * 0.259;
    else if (spec.pins === 3) y = node.y + spec.h * 0.224 + pin * spec.h * 0.276;
    else y = node.y + spec.h * (0.16 + pin * 0.68 / (spec.pins - 1));
    return { x: node.x - 8 * (spec.scale || 1), y };
  };
  const edgeForInput = (nodeId, pin) => state.edges.find(edge => edge.targetId === nodeId && edge.targetPin === pin);
  function updateInputSignals() {
    for (const name of ['I1', 'I2', 'I3']) {
      // NO closes when pressed; NC is closed at rest and opens when pressed.
      state.inputs[name] = state.contacts[name] === 'NC'
        ? !Boolean(state.pressed[name])
        : Boolean(state.pressed[name]);
    }
  }

  function nodeValue(node, memory, visited = new Set()) {
    if (!node) return false;
    if (node.type === 'I1' || node.type === 'I2' || node.type === 'I3') return Boolean(state.inputs[node.type]);
    // Memory, latches, timers, counters and edge detectors expose their last
    // completed scan value. That snapshot makes feedback predictable.
    if (statefulTypes.has(node.type)) return Boolean(memory[node.id]);
    if (visited.has(node.id)) return false;
    const nextVisited = new Set(visited);
    nextVisited.add(node.id);
    const spec = getSpec(node);
    const values = Array.from({ length: spec.pins }, (_, pin) => inputValue(node, pin, memory, nextVisited));
    if (['AND', 'NAND', 'OR', 'NOR', 'NOT', 'XOR'].includes(node.type)) {
      return window.PlcSimCore.evaluateGate(node.type, values);
    }
    return false;
  }

  function inputValue(node, pin, memory, visited = new Set()) {
    const edge = edgeForInput(node.id, pin);
    if (!edge) return node.type === 'AND' || node.type === 'NAND';
    return nodeValue(findNode(edge.sourceId), memory, visited);
  }

  function scan() {
    const before = { ...state.memory };
    const nextMemory = { ...before };
    const now = performance.now();

    for (const node of state.nodes.filter(item => latchTypes.has(item.type))) {
      const set = inputValue(node, 0, before, new Set());
      const reset = inputValue(node, 1, before, new Set());
      nextMemory[node.id] = window.PlcSimCore.tickBistable(before[node.id], set, reset, node.type === 'SR' ? 'SET' : 'RESET');
    }
    for (const node of state.nodes.filter(item => timerTypes.has(item.type))) {
      const input = inputValue(node, 0, before, new Set());
      const reset = node.type === 'TONR' && inputValue(node, 1, before, new Set());
      state.timerStates[node.id] = window.PlcSimCore.tickTimer(state.timerStates[node.id], node.type, input, node.preset ?? 3, now, reset);
      nextMemory[node.id] = state.timerStates[node.id].q;
    }
    for (const node of state.nodes.filter(item => counterTypes.has(item.type))) {
      const clock = inputValue(node, 0, before, new Set());
      const control = inputValue(node, 1, before, new Set());
      state.counterStates[node.id] = window.PlcSimCore.tickCounter(state.counterStates[node.id], clock, control, node.preset ?? 3, node.type);
      nextMemory[node.id] = state.counterStates[node.id].q;
    }
    for (const node of state.nodes.filter(item => edgeTypes.has(item.type))) {
      const input = inputValue(node, 0, before, new Set());
      const edge = window.PlcSimCore.tickEdge(state.edgeStates[node.id]?.previous, input, node.type);
      state.edgeStates[node.id] = edge;
      nextMemory[node.id] = edge.q;
    }
    for (const node of state.nodes.filter(item => item.type === 'M')) {
      nextMemory[node.id] = inputValue(node, 0, before, new Set());
    }
    // Output feedback uses the prior scan snapshot; marker changes are visible
    // to the output blocks in this scan, matching the existing lesson model.
    const afterMarkers = { ...nextMemory };
    for (const node of state.nodes.filter(item => item.type === 'Q')) {
      nextMemory[node.id] = inputValue(node, 0, afterMarkers, new Set());
    }
    state.memory = nextMemory;
    const values = Object.create(null);
    for (const node of state.nodes) values[node.id] = nodeValue(node, state.memory, new Set());
    state.values = values;
  }

  function edgePath(edge) {
    const source = findNode(edge.sourceId);
    const target = findNode(edge.targetId);
    const start = source && outputPoint(source);
    const end = target && inputPoint(target, edge.targetPin);
    if (!start || !end) return '';
    const fanout = state.edges.filter(candidate => candidate.sourceId === edge.sourceId).length;
    const branch = fanout > 1 ? { x: start.x + (source.type === 'Q' ? 9 : 10), y: start.y } : null;
    const pathStart = branch || start;
    const prefix = branch ? `M ${start.x} ${start.y} L ${branch.x} ${branch.y}` : `M ${start.x} ${start.y}`;
    if (edge.routeY !== undefined) {
      const routeY = Number(edge.routeY);
      const x1 = edge.routeX1 !== undefined ? Number(edge.routeX1) : Math.min(1020, pathStart.x + 19);
      const x2 = edge.routeX2 !== undefined ? Number(edge.routeX2) : Math.max(18, end.x - 19);
      return `${prefix} L ${x1} ${pathStart.y} L ${x1} ${routeY} L ${x2} ${routeY} L ${x2} ${end.y} L ${end.x} ${end.y}`;
    }
    if (pathStart.x < end.x) {
      const middleX = pathStart.x + (end.x - pathStart.x) / 2;
      return `${prefix} L ${middleX} ${pathStart.y} L ${middleX} ${end.y} L ${end.x} ${end.y}`;
    }
    const routeY = Math.min(pathStart.y, end.y) < 88 ? 397 : 34;
    const x1 = Math.min(1020, pathStart.x + 19);
    const x2 = Math.max(18, end.x - 19);
    return `${prefix} L ${x1} ${pathStart.y} L ${x1} ${routeY} L ${x2} ${routeY} L ${x2} ${end.y} L ${end.x} ${end.y}`;
  }

  function renderNode(node) {
    const spec = getSpec(node);
    const active = Boolean(state.values[node.id]);
    const tag = nodeTag(node);
    const scale = spec.scale || 1;
    const inputs = Array.from({ length: spec.pins }, (_, pin) => {
      const point = inputPoint(node, pin);
      const connected = Boolean(edgeForInput(node.id, pin));
      const value = connected && Boolean(inputValue(node, pin, state.memory));
      return `<line class="fbd-terminal${value ? ' is-on' : ''}" x1="${node.x}" y1="${point.y}" x2="${point.x}" y2="${point.y}" data-fbd-terminal-in="${node.id}-${pin}" aria-hidden="true"/>
        <circle class="fbd-pin fbd-pin-in${connected ? ' is-connected' : ''}${value ? ' is-on' : ''}" cx="${point.x}" cy="${point.y}" r="${3.2 * scale}" data-fbd-pin="in" data-node-id="${node.id}" data-pin-index="${pin}" tabindex="0" role="button" aria-label="Ingangspin ${pin + 1} van ${tag}${connected ? ', verbonden' : ', leeg'}"/>`;
    }).join('');
    const out = outputPoint(node);
    const outputPin = out ? `<line class="fbd-terminal fbd-terminal-out${active ? ' is-on' : ''}" x1="${node.x + spec.w}" y1="${out.y}" x2="${out.x}" y2="${out.y}" data-fbd-terminal-out="${node.id}" aria-hidden="true"/>
      <circle class="fbd-pin fbd-pin-out${active ? ' is-on' : ''}${state.pendingSource === node.id ? ' is-pending' : ''}" cx="${out.x}" cy="${out.y}" r="${3.2 * scale}" data-fbd-pin="out" data-node-id="${node.id}" tabindex="0" role="button" aria-label="Uitgangspin van ${tag}"/>` : '';
    const selected = state.selectedNode === node.id;
    const controlX = node.x + spec.w - 1 * scale;
    const controlY = node.y - 2 * scale;
    const deleteControl = selected ? `<g class="fbd-node-delete-control" data-fbd-delete-node="${node.id}" tabindex="0" role="button" aria-label="Verwijder blok ${tag}"><circle cx="${controlX}" cy="${controlY}" r="${6 * scale}"/><text x="${controlX}" y="${controlY}" text-anchor="middle" dominant-baseline="central">×</text></g>` : '';
    let readout = '';
    if (timerTypes.has(node.type)) {
      const timer = state.timerStates[node.id] || { etMs: 0 };
      readout = `<text class="fbd-node-readout" data-fbd-readout="${node.id}" x="${node.x + spec.w / 2}" y="${node.y + spec.h - 7 * scale}" text-anchor="middle">ET ${(timer.etMs / 1000).toFixed(1)} / ${Number(node.preset ?? 3).toFixed(1)} s</text>`;
    } else if (counterTypes.has(node.type)) {
      const counter = state.counterStates[node.id] || { count: node.type === 'CTD' ? Number(node.preset ?? 3) : 0 };
      readout = `<text class="fbd-node-readout" data-fbd-readout="${node.id}" x="${node.x + spec.w / 2}" y="${node.y + spec.h - 7 * scale}" text-anchor="middle">CV ${counter.count} / ${node.preset ?? 3}</text>`;
    } else if (latchTypes.has(node.type)) {
      readout = `<text class="fbd-node-readout" data-fbd-readout="${node.id}" x="${node.x + spec.w / 2}" y="${node.y + spec.h - 7 * scale}" text-anchor="middle">S · R</text>`;
    } else if (edgeTypes.has(node.type)) {
      readout = `<text class="fbd-node-readout" data-fbd-readout="${node.id}" x="${node.x + spec.w / 2}" y="${node.y + spec.h - 7 * scale}" text-anchor="middle">${active ? 'PULS' : 'WACHT'}</text>`;
    }
    const typeClass = `fbd-node-${spec.kind}`;
    return `<g class="fbd-node ${typeClass}${active ? ' is-on' : ''}${selected ? ' is-selected' : ''}${state.drag?.id === node.id ? ' is-dragging' : ''}" data-node-id="${node.id}" data-node-body="true" tabindex="0" role="group" aria-label="${nodeDescription(node)}, signaal ${Number(active)}">
      <text class="fbd-node-id" x="${node.x + spec.w / 2}" y="${node.y - 5 * scale}">${tag}</text>
      <rect class="fbd-node-shell${active ? ' is-on' : ''}" x="${node.x}" y="${node.y}" width="${spec.w}" height="${spec.h}" rx="1.5" data-node-id="${node.id}"/>
      <text class="fbd-node-symbol" x="${node.x + spec.w / 2}" y="${node.y + spec.h / 2 - (readout ? 5 * scale : 0)}" dominant-baseline="central">${spec.symbol}</text>
      ${readout}${inputs}${outputPin}${deleteControl}
    </g>`;
  }

  function getDefaultStatus() {
    if (!state.nodes.length) return 'Nog geen blokken geplaatst.';
    const outputs = state.nodes.filter(node => node.type === 'Q');
    const runtime = state.nodes.filter(node => timerTypes.has(node.type) || counterTypes.has(node.type)).map(node => {
      if (timerTypes.has(node.type)) {
        const timer = state.timerStates[node.id] || { etMs: 0 };
        return `${node.id} ${node.type} · ET ${(timer.etMs / 1000).toFixed(1)}/${Number(node.preset ?? 3).toFixed(1)} s · Q=${Number(state.values[node.id])}`;
      }
      const counter = state.counterStates[node.id] || { count: node.type === 'CTD' ? Number(node.preset ?? 3) : 0 };
      return `${node.id} ${node.type} · CV=${counter.count}/${node.preset ?? 3} · Q=${Number(state.values[node.id])}`;
    });
    const outputText = outputs.length ? outputs.map(node => `${node.id} = ${Number(state.values[node.id])}`).join(' · ') : 'geen Q-uitgang';
    return `${state.nodes.length} blokken geplaatst · ${outputText}${runtime.length ? ` · ${runtime.join(' · ')}` : ''}`;
  }

  function updateInputButtons() {
    root.querySelectorAll('[data-fbd-input]').forEach(button => {
      const name = button.dataset.fbdInput;
      const active = Boolean(state.inputs[name]);
      const pressed = Boolean(state.pressed[name]);
      const contact = state.contacts[name] === 'NC' ? 'verbreekcontact NC' : 'maakcontact NO';
      const contactState = state.contacts[name] === 'NC'
        ? (pressed ? 'contact open' : 'contact gesloten')
        : (pressed ? 'contact gesloten' : 'contact open');
      button.classList.toggle('is-on', active);
      button.classList.toggle('is-pressed', pressed);
      button.setAttribute('aria-pressed', String(pressed));
      button.textContent = `${name} = ${Number(active)}`;
      const physical = `${name} · ${inputRole(name)} ${pressed ? 'ingedrukt' : 'los'}`;
      button.setAttribute('aria-label', `${physical}; ${contact}, ${contactState}; PLC-ingang ${name} = ${Number(active)}. Houd ingedrukt om te bedienen.`);
    });
    root.querySelectorAll('[data-fbd-role-label]').forEach(label => {
      const name = label.dataset.fbdRoleLabel;
      label.textContent = `${name} · ${inputRole(name)}`;
    });
    root.querySelectorAll('[data-fbd-contact]').forEach(select => {
      const name = select.dataset.fbdContact;
      select.value = state.contacts[name] || 'NO';
      select.setAttribute('aria-label', `Contacttype van ${name} · ${inputRole(name)}`);
    });
  }

  function renderBlockConfig() {
    const node = findNode(state.selectedNode);
    const title = root.querySelector('[data-fbd-selected-block]');
    const presetWrap = root.querySelector('[data-fbd-preset-wrap]');
    const presetInput = root.querySelector('[data-fbd-parameter]');
    const pinsWrap = root.querySelector('[data-fbd-pins-wrap]');
    const pinsInput = root.querySelector('[data-fbd-pins]');
    const help = root.querySelector('[data-fbd-config-help]');
    const hasPreset = Boolean(node && (timerTypes.has(node.type) || counterTypes.has(node.type)));
    const hasPins = Boolean(node && widePinTypes.has(node.type));
    if (title) title.textContent = node ? `Geselecteerd: ${nodeTag(node)} · ${specs[node.type].label}` : 'Geen blok geselecteerd';
    if (presetWrap) presetWrap.hidden = !hasPreset;
    if (presetInput) {
      presetInput.disabled = !hasPreset;
      if (hasPreset) {
        const isTimer = timerTypes.has(node.type);
        presetInput.min = isTimer ? '0.1' : '1';
        presetInput.max = isTimer ? '3600' : '999999';
        presetInput.step = isTimer ? '0.1' : '1';
        if (document.activeElement !== presetInput) presetInput.value = String(node.preset ?? 3);
        const label = presetWrap.querySelector('[data-fbd-preset-label]');
        if (label) label.textContent = isTimer ? 'PT · seconden' : 'PV · pulsen';
      }
    }
    if (pinsWrap) pinsWrap.hidden = !hasPins;
    if (pinsInput) {
      pinsInput.disabled = !hasPins;
      if (hasPins) pinsInput.value = String(getSpec(node).pins);
    }
    if (help) {
      if (!node) help.textContent = 'Selecteer een blok om tijd, telwaarde of het aantal logische ingangen in te stellen.';
      else if (timerTypes.has(node.type)) help.textContent = node.type === 'TONR' ? 'Pin 1 = IN, pin 2 = R. ET wordt onthouden wanneer IN 0 is; R wist de opgebouwde tijd.' : 'PT is de ingestelde tijd. ET loopt tijdens de simulatie op; Q wordt actief volgens het gekozen timertype.';
      else if (counterTypes.has(node.type)) help.textContent = node.type === 'CTU' ? 'Pin 1 = telflank; pin 2 = reset. Q wordt 1 zodra CV ≥ PV.' : 'Pin 1 = telflank omlaag; pin 2 = laad PV. Q wordt 1 zodra CV = 0.';
      else if (node.type === 'RS') help.textContent = 'Pin 1 = S (set), pin 2 = R (reset). Bij S en R tegelijk wint reset.';
      else if (node.type === 'SR') help.textContent = 'Pin 1 = S (set), pin 2 = R (reset). Bij S en R tegelijk wint set.';
      else if (edgeTypes.has(node.type)) help.textContent = 'De uitgang geeft één simulatiescan een puls wanneer de ingang de gekozen flank maakt.';
      else if (widePinTypes.has(node.type)) help.textContent = 'Losse EN/NAND-ingangen tellen als 1; losse OF/NOR/XOR-ingangen als 0.';
      else help.textContent = 'Verbind de pinnen; een losse EN-ingang telt als 1 en een losse OF-ingang als 0.';
    }
  }

  // Fast path for simulation scans: patch existing SVG nodes instead of replacing the canvas.
  function updateRenderedSignals() {
    for (const node of state.nodes) {
      const group = svg.querySelector(`.fbd-node[data-node-id="${node.id}"]`);
      if (!group) continue;
      const active = Boolean(state.values[node.id]);
      group.classList.toggle('is-on', active);
      const nodeLabelText = `${nodeDescription(node)}, signaal ${Number(active)}`;
      if (group.getAttribute('aria-label') !== nodeLabelText) group.setAttribute('aria-label', nodeLabelText);
      group.querySelector('.fbd-node-shell')?.classList.toggle('is-on', active);
      for (const pin of group.querySelectorAll('[data-fbd-pin]')) {
        if (pin.dataset.fbdPin === 'in') {
          const pinIndex = Number(pin.dataset.pinIndex);
          const connected = Boolean(edgeForInput(node.id, pinIndex));
          const value = connected && Boolean(inputValue(node, pinIndex, state.memory));
          pin.classList.toggle('is-connected', connected);
          pin.classList.toggle('is-on', value);
          const pinLabel = `Ingangspin ${pinIndex + 1} van ${nodeTag(node)}${connected ? ', verbonden' : ', leeg'}`;
          if (pin.getAttribute('aria-label') !== pinLabel) pin.setAttribute('aria-label', pinLabel);
          svg.querySelector(`[data-fbd-terminal-in="${node.id}-${pinIndex}"]`)?.classList.toggle('is-on', value);
        } else {
          pin.classList.toggle('is-on', active);
          pin.classList.toggle('is-pending', state.pendingSource === node.id);
          svg.querySelector(`[data-fbd-terminal-out="${node.id}"]`)?.classList.toggle('is-on', active);
        }
      }
      const readout = group.querySelector('[data-fbd-readout]');
      if (readout) {
        let text = readout.textContent;
        if (timerTypes.has(node.type)) {
          const timer = state.timerStates[node.id] || { etMs: 0 };
          text = `ET ${(timer.etMs / 1000).toFixed(1)} / ${Number(node.preset ?? 3).toFixed(1)} s`;
        } else if (counterTypes.has(node.type)) {
          const counter = state.counterStates[node.id] || { count: node.type === 'CTD' ? Number(node.preset ?? 3) : 0 };
          text = `CV ${counter.count} / ${node.preset ?? 3}`;
        } else if (edgeTypes.has(node.type)) text = active ? 'PULS' : 'WACHT';
        if (readout.textContent !== text) readout.textContent = text;
      }
    }
    for (const edge of state.edges) {
      const source = findNode(edge.sourceId);
      svg.querySelector(`[data-fbd-edge-visual="${edge.id}"]`)?.classList.toggle('is-on', Boolean(source && state.values[source.id]));
    }
    for (const junction of svg.querySelectorAll('[data-fbd-junction-node]')) {
      junction.classList.toggle('is-on', Boolean(state.values[junction.dataset.fbdJunctionNode]));
    }
  }

  function renderCanvas(rebuildSvg = true) {
    if (rebuildSvg) {
      const edgeMarkup = state.edges.map(edge => {
        const source = findNode(edge.sourceId);
        const active = source && Boolean(state.values[source.id]);
        const d = edgePath(edge);
        return `<path class="fbd-edge-hit" d="${d}" data-fbd-edge-hit="${edge.id}" aria-label="Selecteer verbinding"/>
          <path class="fbd-edge${active ? ' is-on' : ''}${state.selectedEdge === edge.id ? ' is-selected' : ''}" data-fbd-edge-visual="${edge.id}" d="${d}" aria-hidden="true"/>`;
      }).join('');
      const junctionMarkup = state.nodes.map(node => {
        if (state.edges.filter(edge => edge.sourceId === node.id).length < 2) return '';
        const point = outputPoint(node);
        const isOutput = node.type === 'Q';
        const offset = isOutput ? 9 : 10;
        const radius = isOutput ? 2 : 3;
        return `<circle class="fbd-junction${state.values[node.id] ? ' is-on' : ''}" data-fbd-junction-node="${node.id}" cx="${point.x + offset}" cy="${point.y}" r="${radius}" aria-hidden="true"/>`;
      }).join('');
      const nodesMarkup = state.nodes.map(renderNode).join('');
      const startHint = state.pendingSource ? `<text class="fbd-canvas-prompt" x="520" y="22">Kies nu een ingangspin</text>` : '';
      svg.innerHTML = `<defs>
        <pattern id="fbdCanvasDots" width="20" height="20" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.15" fill="#bfc4c7"/></pattern>
      </defs>
      <rect class="fbd-canvas-bg" x="1" y="1" width="1038" height="428" rx="3" fill="url(#fbdCanvasDots)"/>
      <g class="fbd-edges">${edgeMarkup}</g>
      <g class="fbd-junctions">${junctionMarkup}</g>
      ${startHint}<g class="fbd-nodes">${nodesMarkup}</g>`;
      svg.setAttribute('aria-label', state.nodes.length ? `LOGO!-FBD-raster met ${state.nodes.length} geplaatste blokken en ${state.edges.length} verbindingen` : 'Leeg raster voor het plaatsen en verbinden van LOGO!-functieblokken');
    }
    updateRenderedSignals();
    const hint = document.getElementById('fbdCanvasHint');
    const status = document.getElementById('fbdCanvasStatus');
    if (rebuildSvg) {
      const deleteButton = root.querySelector('[data-fbd-delete-edge]');
      if (hint && hint.textContent !== state.hint) hint.textContent = state.hint;
      if (deleteButton) deleteButton.disabled = !state.selectedEdge;
      updateInputButtons();
      renderBlockConfig();
    }
    const statusText = state.notice || getDefaultStatus();
    if (status && status.textContent !== statusText) status.textContent = statusText;
  }

  function resetCounters() {
    state.counters = { block: 1, marker: 1, output: 1, I1: 0, I2: 0, I3: 0, edge: 1 };
  }

  function addNode(type, position) {
    if (!specs[type]) return;
    if (state.nodes.length >= maxNodes) {
      state.notice = `Het raster is vol (maximaal ${maxNodes} blokken). Wis eerst het veld.`;
      renderCanvas();
      return;
    }
    const spec = specs[type];
    let id;
    if (['M', 'Q'].includes(type)) id = type === 'M' ? `M${state.counters.marker++}` : `Q${state.counters.output++}`;
    else if (spec.kind === 'input') id = `${type}-${++state.counters[type]}`;
    else id = `B${String(state.counters.block++).padStart(3, '0')}`;
    const index = state.nodes.length;
    const col = index % 6;
    const row = Math.floor(index / 6);
    const x = position?.x ?? 34 + col * 154;
    const y = position?.y ?? 34 + row * 116;
    const node = {
      id, type,
      ...(widePinTypes.has(type) ? { pins: 2 } : {}),
      ...(timerTypes.has(type) || counterTypes.has(type) ? { preset: 3 } : {}),
      x: Math.max(10, Math.min(1040 - spec.w - 10, x)),
      y: Math.max(24, Math.min(430 - spec.h - 25, y))
    };
    state.nodes.push(node);
    if (statefulTypes.has(type)) state.memory[id] = false;
    if (timerTypes.has(type)) state.timerStates[id] = { q: false, etMs: 0, startedAt: null, prevInput: false, active: false };
    if (counterTypes.has(type)) state.counterStates[id] = { count: type === 'CTD' ? Number(node.preset) : 0, prevClock: false, q: false };
    if (edgeTypes.has(type)) state.edgeStates[id] = { previous: false, q: false };
    state.selectedNode = node.id;
    state.selectedEdge = null;
    state.notice = '';
    state.hint = `${nodeTag(node)} geplaatst. Sleep het blok of verbind de uitgangspin met een ingangspin.`;
    scan();
    renderCanvas();
  }

  function selectCanvasNode(nodeId) {
    const node = findNode(nodeId);
    if (!node) return;
    state.selectedNode = node.id;
    state.selectedEdge = null;
    state.pendingSource = null;
    state.notice = `Blok ${nodeTag(node)} geselecteerd. Klik op het rode × bovenaan het blok om het apart te wissen.`;
    state.hint = `Geselecteerd: ${nodeTag(node)}. Klik op het rode × om alleen dit blok en zijn verbindingen te verwijderen.`;
    renderCanvas();
  }

  function removeCanvasNode(nodeId) {
    const node = findNode(nodeId);
    if (!node) return;
    const before = state.edges.length;
    state.edges = state.edges.filter(edge => edge.sourceId !== nodeId && edge.targetId !== nodeId);
    const removedConnections = before - state.edges.length;
    state.nodes = state.nodes.filter(item => item.id !== nodeId);
    if (statefulTypes.has(node.type)) delete state.memory[nodeId];
    delete state.timerStates[nodeId];
    delete state.counterStates[nodeId];
    delete state.edgeStates[nodeId];
    if (state.pendingSource === nodeId) state.pendingSource = null;
    state.selectedNode = null;
    state.selectedEdge = null;
    state.notice = `Blok ${nodeTag(node)} verwijderd${removedConnections ? `; ${removedConnections} verbonden ${removedConnections === 1 ? 'lijn' : 'lijnen'} ook verwijderd` : ''}.`;
    state.hint = 'Blok verwijderd. Plaats of verbind een ander blok op het raster.';
    scan();
    renderCanvas();
  }

  function hasCombinationalPath(startId, endId, visited = new Set()) {
    const node = findNode(startId);
    if (!node || statefulTypes.has(node.type) || visited.has(startId)) return false;
    if (startId === endId) return true;
    const nextVisited = new Set(visited);
    nextVisited.add(startId);
    return state.edges.some(edge => edge.sourceId === startId && hasCombinationalPath(edge.targetId, endId, nextVisited));
  }

  function connect(sourceId, targetId, targetPin) {
    const source = findNode(sourceId);
    const target = findNode(targetId);
    if (!source || !target || !outputPoint(source) || !inputPoint(target, targetPin)) {
      state.notice = 'Die pinnen kunnen niet met elkaar worden verbonden.';
      return false;
    }
    const sourceHasState = statefulTypes.has(source.type);
    const targetHasState = statefulTypes.has(target.type);
    if (!sourceHasState && !targetHasState && hasCombinationalPath(targetId, sourceId)) {
      state.notice = 'Deze verbinding zou een logische kring zonder geheugen maken. Gebruik een M-merker of Q-uitgang om feedback vast te houden.';
      return false;
    }
    state.edges = state.edges.filter(edge => !(edge.targetId === targetId && edge.targetPin === targetPin));
    const id = `E${state.counters.edge++}`;
    state.edges.push({ id, sourceId, targetId, targetPin });
    state.selectedEdge = null;
    state.selectedNode = null;
    state.pendingSource = null;
    state.notice = '';
    state.hint = `Verbinding gemaakt: ${nodeTag(source)} → ${nodeTag(target)}.`;
    scan();
    return true;
  }

  function handlePin(pin) {
    const nodeId = pin.dataset.nodeId;
    const node = findNode(nodeId);
    if (!node) return;
    state.selectedNode = null;
    state.selectedEdge = null;
    if (pin.dataset.fbdPin === 'out') {
      if (!outputPoint(node)) {
        state.notice = 'Deze uitgangsblok heeft geen doorvoerpin.';
      } else {
        state.pendingSource = node.id;
        state.selectedEdge = null;
        state.selectedNode = null;
        state.notice = '';
        state.hint = `Uitgang ${nodeTag(node)} gekozen. Klik nu op een ingangspin links van een blok.`;
      }
    } else if (state.pendingSource) {
      const ok = connect(state.pendingSource, node.id, Number(pin.dataset.pinIndex));
      if (ok) state.notice = '';
    } else {
      state.notice = 'Kies eerst een uitgangspin aan de rechterkant van een blok.';
      state.hint = 'Klik eerst op een uitgangspin en daarna op een ingangspin.';
    }
    renderCanvas();
  }

  function checkCoursePattern() {
    const i1 = state.nodes.find(node => node.type === 'I1');
    const i2 = state.nodes.find(node => node.type === 'I2');
    const marker = state.nodes.find(node => node.type === 'M');
    const output = state.nodes.find(node => node.type === 'Q');
    const ors = state.nodes.filter(node => node.type === 'OR');
    const ands = state.nodes.filter(node => node.type === 'AND');
    if (!i1 || !i2 || !marker || !output) return false;
    const connected = (source, target, pin) => state.edges.some(edge => edge.sourceId === source.id && edge.targetId === target.id && edge.targetPin === pin);
    return ors.some(or => ands.some(and =>
      connected(i1, or, 0) && connected(marker, or, 1) &&
      connected(or, and, 0) && connected(i2, and, 1) &&
      connected(and, marker, 0) && connected(marker, output, 0)
    ));
  }

  function checkInterlockedPattern() {
    const nodes = Object.fromEntries(state.nodes.map(node => [node.id, node]));
    const expectedTypes = {
      'I1-1': 'I1', 'I2-1': 'I2', 'I3-1': 'I3',
      B001: 'NOT', B002: 'NOT', B003: 'AND', B004: 'AND', B005: 'OR',
      B006: 'OR', B007: 'NOT', B008: 'NOT', B009: 'AND', B010: 'AND', Q1: 'Q', Q2: 'Q'
    };
    if (!Object.entries(expectedTypes).every(([id, type]) => nodes[id]?.type === type)) return false;
    const expectedPins = { B003: 2, B004: 3, B005: 3, B006: 3, B009: 2, B010: 3 };
    if (!Object.entries(expectedPins).every(([id, pins]) => getSpec(nodes[id]).pins === pins)) return false;
    const links = [
      ['I1-1', 'B004', 0], ['I1-1', 'B010', 2], ['I2-1', 'B001', 0], ['I2-1', 'B009', 0],
      ['I3-1', 'B002', 0], ['I3-1', 'B003', 0], ['B001', 'B003', 1], ['B002', 'B009', 1],
      ['B003', 'B006', 1], ['B009', 'B005', 1], ['Q1', 'B005', 0], ['Q2', 'B006', 2],
      ['B005', 'B004', 1], ['B006', 'B010', 1], ['Q2', 'B007', 0], ['B007', 'B004', 2],
      ['Q1', 'B008', 0], ['B008', 'B010', 0], ['B004', 'Q1', 0], ['B010', 'Q2', 0]
    ];
    return links.every(([sourceId, targetId, targetPin]) => state.edges.some(edge => edge.sourceId === sourceId && edge.targetId === targetId && edge.targetPin === targetPin));
  }

  function loadCoursePreset() {
    state.nodes = [
      { id: 'I1-1', type: 'I1', x: 34, y: 71 },
      { id: 'I2-1', type: 'I2', x: 34, y: 278 },
      { id: 'B001', type: 'OR', x: 238, y: 82 },
      { id: 'B002', type: 'AND', x: 530, y: 144 },
      { id: 'M1', type: 'M', x: 720, y: 152 },
      { id: 'Q1', type: 'Q', x: 890, y: 157 }
    ];
    state.edges = [
      { id: 'E1', sourceId: 'I1-1', targetId: 'B001', targetPin: 0 },
      { id: 'E2', sourceId: 'M1', targetId: 'B001', targetPin: 1 },
      { id: 'E3', sourceId: 'B001', targetId: 'B002', targetPin: 0 },
      { id: 'E4', sourceId: 'I2-1', targetId: 'B002', targetPin: 1 },
      { id: 'E5', sourceId: 'B002', targetId: 'M1', targetPin: 0 },
      { id: 'E6', sourceId: 'M1', targetId: 'Q1', targetPin: 0 }
    ];
    state.memory = { M1: false, Q1: false };
    state.timerStates = Object.create(null);
    state.counterStates = Object.create(null);
    state.edgeStates = Object.create(null);
    state.counters = { block: 3, marker: 2, output: 2, I1: 1, I2: 1, I3: 0, edge: 7 };
    state.contacts = { I1: 'NO', I2: 'NC', I3: 'NO' };
    state.inputRoles = { I1: 'S1 START', I2: 'S2 STOP', I3: 'extra ingang' };
    state.pressed = { I1: false, I2: false, I3: false };
    updateInputSignals();
    state.selectedEdge = null;
    state.selectedNode = null;
    state.pendingSource = null;
    state.notice = 'Cursusvoorbeeld geladen: I1 = 1 zolang S1 START (NO) is ingedrukt; I2 = 1 zolang S2 STOP (NC) los is. B001 OF en B002 EN sturen M1; M1 stuurt Q1.';
    state.hint = 'I1 en M1 → B001 OF; B001 en I2 → B002 EN → M1; M1 → Q1. Contactkeuze: I1 NO, I2 NC.';
    scan();
    renderCanvas();
  }

  function loadExamplePreset() {
    state.nodes = [
      { id: 'I1-1', type: 'I1', x: 30, y: 55 },
      { id: 'I2-1', type: 'I2', x: 120, y: 118 },
      { id: 'I3-1', type: 'I3', x: 220, y: 200 },
      { id: 'B001', type: 'NOT', x: 220, y: 300 },
      { id: 'B002', type: 'NOT', x: 340, y: 190 },
      { id: 'B003', type: 'AND', pins: 2, x: 430, y: 290 },
      { id: 'B004', type: 'AND', pins: 3, x: 670, y: 65 },
      { id: 'B005', type: 'OR', pins: 3, x: 550, y: 130 },
      { id: 'B006', type: 'OR', pins: 3, x: 550, y: 270 },
      { id: 'B007', type: 'NOT', x: 940, y: 292 },
      { id: 'B008', type: 'NOT', x: 930, y: 82 },
      { id: 'B009', type: 'AND', pins: 2, x: 430, y: 130 },
      { id: 'B010', type: 'AND', pins: 3, x: 670, y: 285 },
      { id: 'Q1', type: 'Q', x: 790, y: 82 },
      { id: 'Q2', type: 'Q', x: 800, y: 292 }
    ];
    state.edges = [
      { id: 'E1', sourceId: 'I1-1', targetId: 'B004', targetPin: 0 },
      { id: 'E2', sourceId: 'I1-1', targetId: 'B010', targetPin: 2, routeY: 392, routeX1: 108, routeX2: 662 },
      { id: 'E3', sourceId: 'I2-1', targetId: 'B001', targetPin: 0, routeY: 340, routeX1: 198, routeX2: 198 },
      { id: 'E4', sourceId: 'I2-1', targetId: 'B009', targetPin: 0 },
      { id: 'E5', sourceId: 'I3-1', targetId: 'B002', targetPin: 0 },
      { id: 'E6', sourceId: 'I3-1', targetId: 'B003', targetPin: 0, routeY: 285, routeX1: 298, routeX2: 422 },
      { id: 'E7', sourceId: 'B001', targetId: 'B003', targetPin: 1 },
      { id: 'E8', sourceId: 'B002', targetId: 'B009', targetPin: 1 },
      { id: 'E9', sourceId: 'B003', targetId: 'B006', targetPin: 1 },
      { id: 'E10', sourceId: 'B009', targetId: 'B005', targetPin: 1 },
      { id: 'E11', sourceId: 'Q1', targetId: 'B005', targetPin: 0, routeY: 24, routeX1: 867, routeX2: 542 },
      { id: 'E12', sourceId: 'Q2', targetId: 'B006', targetPin: 2, routeY: 410, routeX1: 877, routeX2: 542 },
      { id: 'E13', sourceId: 'B005', targetId: 'B004', targetPin: 1 },
      { id: 'E14', sourceId: 'B006', targetId: 'B010', targetPin: 1 },
      { id: 'E15', sourceId: 'Q2', targetId: 'B007', targetPin: 0 },
      { id: 'E16', sourceId: 'B007', targetId: 'B004', targetPin: 2, routeY: 245, routeX1: 1008, routeX2: 662 },
      { id: 'E17', sourceId: 'Q1', targetId: 'B008', targetPin: 0 },
      { id: 'E18', sourceId: 'B008', targetId: 'B010', targetPin: 0, routeY: 260, routeX1: 998, routeX2: 662 },
      { id: 'E19', sourceId: 'B004', targetId: 'Q1', targetPin: 0 },
      { id: 'E20', sourceId: 'B010', targetId: 'Q2', targetPin: 0 }
    ];
    state.memory = { Q1: false, Q2: false };
    state.values = Object.create(null);
    state.timerStates = Object.create(null);
    state.counterStates = Object.create(null);
    state.edgeStates = Object.create(null);
    state.counters = { block: 11, marker: 1, output: 3, I1: 1, I2: 1, I3: 1, edge: 21 };
    state.contacts = { I1: 'NC', I2: 'NO', I3: 'NO' };
    state.inputRoles = { I1: 'VRIJGAVE', I2: 'KEUZE Q1', I3: 'KEUZE Q2' };
    state.pressed = { I1: false, I2: false, I3: false };
    updateInputSignals();
    state.selectedEdge = null;
    state.selectedNode = null;
    state.pendingSource = null;
    state.notice = 'Links-Rechts geladen: I1 is NC (los/gesloten = 1; ingedrukt/open = 0). I2 en I3 zijn maakcontacten voor Q1 en Q2.';
    state.hint = 'I1 is de NC-vrijgave; B001 = NIET I2; B002 = NIET I3. I2/I3 kiezen Q1/Q2; de uitgangen houden zichzelf vast en vergrendelen elkaar.';
    scan();
    renderCanvas();
  }

  function resetSimulation() {
    activePointers.clear();
    activeKeys.clear();
    state.pressed = { I1: false, I2: false, I3: false };
    updateInputSignals();
    state.memory = Object.create(null);
    state.timerStates = Object.create(null);
    state.counterStates = Object.create(null);
    state.edgeStates = Object.create(null);
    for (const node of state.nodes) {
      if (statefulTypes.has(node.type)) state.memory[node.id] = false;
      if (timerTypes.has(node.type)) state.timerStates[node.id] = { q: false, etMs: 0, startedAt: null, prevInput: false, active: false };
      if (counterTypes.has(node.type)) state.counterStates[node.id] = { count: node.type === 'CTD' ? Number(node.preset ?? 3) : 0, prevClock: false, q: false };
      if (edgeTypes.has(node.type)) state.edgeStates[node.id] = { previous: false, q: false };
    }
    state.notice = 'Simulatie teruggezet; het getekende FBD-programma is behouden.';
    scan();
    renderCanvas();
  }

  function clearCanvas() {
    state.nodes = [];
    state.edges = [];
    state.memory = Object.create(null);
    state.values = Object.create(null);
    state.timerStates = Object.create(null);
    state.counterStates = Object.create(null);
    state.edgeStates = Object.create(null);
    state.pressed = { I1: false, I2: false, I3: false };
    updateInputSignals();
    state.selectedEdge = null;
    state.selectedNode = null;
    state.pendingSource = null;
    state.notice = '';
    state.hint = 'Klik een functieblok in de balk hierboven om het op het raster te plaatsen.';
    resetCounters();
    scan();
    renderCanvas();
  }

  function svgPoint(event) {
    const rect = svg.getBoundingClientRect();
    return { x: (event.clientX - rect.left) * 1040 / rect.width, y: (event.clientY - rect.top) * 430 / rect.height };
  }

  function releaseDrag(event) {
    if (!state.drag || (event?.pointerId !== undefined && event.pointerId !== state.drag.pointerId)) return;
    state.drag = null;
    svg.classList.remove('is-dragging');
    renderCanvas();
  }

  function releaseMomentaryInput(input) {
    const stillHeld = [...activePointers.values(), ...activeKeys.values()].includes(input);
    if (stillHeld || !state.pressed[input]) return;
    state.pressed[input] = false;
    updateInputSignals();
    state.notice = '';
    scan();
    renderCanvas();
  }

  const activePointers = new Map();
  const activeKeys = new Map();
  let lastKeyboardEventAt = 0;
  const releasePointer = event => {
    const input = activePointers.get(event.pointerId);
    if (input) {
      activePointers.delete(event.pointerId);
      releaseMomentaryInput(input);
    }
    releaseDrag(event);
  };
  const releaseAll = () => {
    activePointers.clear();
    activeKeys.clear();
    state.drag = null;
    svg.classList.remove('is-dragging');
    const changed = Object.values(state.pressed).some(Boolean);
    state.pressed = { I1: false, I2: false, I3: false };
    updateInputSignals();
    if (changed) {
      state.notice = '';
      scan();
      renderCanvas();
    }
  };

  root.querySelectorAll('[data-fbd-input]').forEach(button => {
    const input = button.dataset.fbdInput;
    button.addEventListener('pointerdown', event => {
      if (event.button !== undefined && event.button !== 0) return;
      event.preventDefault();
      activePointers.set(event.pointerId, input);
      try { button.setPointerCapture(event.pointerId); } catch (_) { /* pointer capture is optional */ }
      state.pressed[input] = true;
      updateInputSignals();
      state.notice = '';
      scan();
      renderCanvas();
    });
    button.addEventListener('pointerup', releasePointer);
    button.addEventListener('pointercancel', releasePointer);
    button.addEventListener('lostpointercapture', releasePointer);
    button.addEventListener('contextmenu', event => event.preventDefault());
    button.addEventListener('keydown', event => {
      if (event.key !== ' ' && event.key !== 'Enter') return;
      event.preventDefault();
      lastKeyboardEventAt = Date.now();
      const key = `${input}:${event.code || event.key}`;
      if (event.repeat || activeKeys.has(key)) return;
      activeKeys.set(key, input);
      state.pressed[input] = true;
      updateInputSignals();
      state.notice = '';
      scan();
      renderCanvas();
    });
    button.addEventListener('keyup', event => {
      if (event.key !== ' ' && event.key !== 'Enter') return;
      event.preventDefault();
      lastKeyboardEventAt = Date.now();
      activeKeys.delete(`${input}:${event.code || event.key}`);
      releaseMomentaryInput(input);
    });
    button.addEventListener('blur', () => {
      lastKeyboardEventAt = Date.now();
      for (const [key, heldInput] of activeKeys) if (heldInput === input) activeKeys.delete(key);
      releaseMomentaryInput(input);
    });
    // Screen readers may activate a momentary button with a synthetic click.
    button.addEventListener('click', event => {
      if (event.detail !== 0 || Date.now() - lastKeyboardEventAt < 250) return;
      state.pressed[input] = true;
      updateInputSignals();
      state.notice = '';
      scan();
      renderCanvas();
      window.setTimeout(() => releaseMomentaryInput(input), 180);
    });
  });

  root.querySelectorAll('[data-fbd-contact]').forEach(select => {
    select.addEventListener('change', () => {
      const input = select.dataset.fbdContact;
      if (!['I1', 'I2', 'I3'].includes(input)) return;
      state.contacts[input] = select.value === 'NC' ? 'NC' : 'NO';
      updateInputSignals();
      state.notice = '';
      state.hint = `${input} ingesteld als ${state.contacts[input] === 'NC' ? 'verbreekcontact (NC)' : 'maakcontact (NO)'}.`;
      scan();
      renderCanvas();
    });
  });

  function setFullscreen(open) {
    if (state.fullscreen === open) return;
    state.fullscreen = open;
    root.classList.toggle('is-fullscreen', open);
    if (open) {
      state.fullscreenBodyOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = state.fullscreenBodyOverflow;
      state.fullscreenBodyOverflow = '';
    }
    const button = root.querySelector('[data-fbd-fullscreen]');
    if (button) {
      button.setAttribute('aria-pressed', String(open));
      button.textContent = open ? '× Sluit volledig scherm' : '⛶ Volledig scherm';
    }
  }

  function openFullscreen() {
    setFullscreen(true);
    try {
      const request = root.requestFullscreen?.();
      if (request && typeof request.then === 'function') {
        request.then(() => {
          // Esc kan binnenkomen voordat de native fullscreen-aanvraag klaar is.
          if (!state.fullscreen && document.fullscreenElement === root && document.exitFullscreen) {
            const exit = document.exitFullscreen();
            if (exit && typeof exit.catch === 'function') exit.catch(() => {});
          }
        }).catch(() => {});
      }
    } catch (_) { /* de CSS-weergave blijft als terugval beschikbaar */ }
  }

  function closeFullscreen() {
    const nativeFullscreen = document.fullscreenElement === root;
    setFullscreen(false);
    if (nativeFullscreen && document.exitFullscreen) {
      try {
        const exit = document.exitFullscreen();
        if (exit && typeof exit.catch === 'function') exit.catch(() => {});
      } catch (_) { /* de CSS-weergave is al gesloten */ }
    }
  }

  document.addEventListener('fullscreenchange', () => {
    if (state.fullscreen && document.fullscreenElement !== root) setFullscreen(false);
  }, { signal: eventController.signal });
  window.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || !state.fullscreen) return;
    event.preventDefault();
    closeFullscreen();
  }, { signal: eventController.signal });

  root.addEventListener('click', event => {
    if (event.target.closest('[data-fbd-fullscreen]')) {
      state.fullscreen ? closeFullscreen() : openFullscreen();
      return;
    }
    const addButton = event.target.closest('[data-fbd-add]');
    if (addButton) {
      addNode(addButton.dataset.fbdAdd);
      return;
    }
    if (event.target.closest('[data-fbd-preset]')) { loadCoursePreset(); return; }
    if (event.target.closest('[data-fbd-example]')) { loadExamplePreset(); return; }
    if (event.target.closest('[data-fbd-reset]')) { resetSimulation(); return; }
    if (event.target.closest('[data-fbd-clear]')) { clearCanvas(); return; }
    if (event.target.closest('[data-fbd-delete-edge]')) {
      if (state.selectedEdge) {
        state.edges = state.edges.filter(edge => edge.id !== state.selectedEdge);
        state.selectedEdge = null;
        state.notice = 'De geselecteerde verbinding is verwijderd.';
        state.hint = 'Klik op een uitgangspin en daarna op een ingangspin om opnieuw te verbinden.';
        scan();
        renderCanvas();
      }
      return;
    }
    if (event.target.closest('[data-fbd-check]')) {
      const coursePattern = checkCoursePattern();
      const examplePattern = checkInterlockedPattern();
      const contactsOk = state.contacts.I1 === 'NO' && state.contacts.I2 === 'NC';
      state.notice = coursePattern
        ? !contactsOk
          ? 'De verbindingen kloppen. Kies voor dit cursusvoorbeeld I1/S1 START = maakcontact NO en I2/S2 STOP = verbreekcontact NC.'
          : 'Start-stop herkend. Druk START kort in en laat los: M1/Q1 blijven aan zolang S2 NC gesloten is (I2 = 1). Druk STOP in: S2 opent, I2 wordt 0 en M1/Q1 vallen af.'
        : examplePattern
          ? 'Links-Rechts herkend. I1 is NC (los = 1, ingedrukt = 0): laat I1 los, geef I2 of I3 een puls en druk I1 in om de uitgang uit te schakelen.'
          : 'Nog niet helemaal: laad een voorbeeld om de verbindingen te bekijken, of vergelijk je schema met het gekozen voorbeeld.';
      renderCanvas();
      return;
    }
    const deleteNodeButton = event.target.closest('[data-fbd-delete-node]');
    if (deleteNodeButton) {
      removeCanvasNode(deleteNodeButton.dataset.fbdDeleteNode);
      return;
    }
    const edgeHit = event.target.closest('[data-fbd-edge-hit]');
    if (edgeHit) {
      state.selectedEdge = edgeHit.dataset.fbdEdgeHit;
      state.selectedNode = null;
      state.pendingSource = null;
      state.notice = 'Verbinding geselecteerd. Gebruik ‘Verwijder verbinding’ om deze los te maken.';
      state.hint = 'Klik op een uitgangspin en daarna op een ingangspin om opnieuw te verbinden.';
      renderCanvas();
      return;
    }
    const pin = event.target.closest('[data-fbd-pin]');
    if (pin) { handlePin(pin); return; }
    const nodeBody = event.target.closest('[data-node-body]');
    if (nodeBody) { selectCanvasNode(nodeBody.dataset.nodeId); return; }
    if (event.target.classList?.contains('fbd-canvas-bg') && state.selectedNode) {
      state.selectedNode = null;
      state.notice = '';
      renderCanvas();
    }
  });

  root.querySelector('[data-fbd-parameter]')?.addEventListener('change', event => {
    const node = findNode(state.selectedNode);
    if (!node || !(timerTypes.has(node.type) || counterTypes.has(node.type))) return;
    const isTimer = timerTypes.has(node.type);
    const min = isTimer ? 0.1 : 1;
    const max = isTimer ? 3600 : 999999;
    const value = Math.min(max, Math.max(min, Number(event.target.value) || min));
    node.preset = isTimer ? Math.round(value * 10) / 10 : Math.floor(value);
    event.target.value = String(node.preset);
    state.memory[node.id] = false;
    if (isTimer) state.timerStates[node.id] = { q: false, etMs: 0, startedAt: null, prevInput: false, active: false };
    else state.counterStates[node.id] = { count: node.type === 'CTD' ? node.preset : 0, prevClock: false, q: false };
    state.notice = `${node.id} ingesteld op ${node.preset}${isTimer ? ' s' : ' pulsen'}.`;
    scan();
    renderCanvas(false);
  });
  root.querySelector('[data-fbd-pins]')?.addEventListener('change', event => {
    const node = findNode(state.selectedNode);
    if (!node || !widePinTypes.has(node.type)) return;
    const pins = Math.floor(Math.min(5, Math.max(2, Number(event.target.value) || 2)));
    node.pins = pins;
    state.edges = state.edges.filter(edge => edge.targetId !== node.id || edge.targetPin < pins);
    state.notice = `${node.id} heeft nu ${pins} logische ingangen.`;
    scan();
    renderCanvas();
  });

  svg.addEventListener('keydown', event => {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    const deleteControl = event.target.closest('[data-fbd-delete-node]');
    if (deleteControl) {
      event.preventDefault();
      removeCanvasNode(deleteControl.dataset.fbdDeleteNode);
      return;
    }
    const pin = event.target.closest('[data-fbd-pin]');
    if (pin) {
      event.preventDefault();
      handlePin(pin);
      return;
    }
    const nodeBody = event.target.closest('[data-node-body]');
    if (nodeBody) {
      event.preventDefault();
      selectCanvasNode(nodeBody.dataset.nodeId);
    }
  });

  svg.addEventListener('pointerdown', event => {
    if (event.target.closest('[data-fbd-delete-node]')) return;
    const pin = event.target.closest('[data-fbd-pin]');
    if (pin) { event.preventDefault(); return; }
    const body = event.target.closest('[data-node-body]');
    if (!body) return;
    const node = findNode(body.dataset.nodeId);
    if (!node) return;
    event.preventDefault();
    const p = svgPoint(event);
    state.selectedNode = node.id;
    state.selectedEdge = null;
    state.pendingSource = null;
    state.notice = `Blok ${nodeTag(node)} geselecteerd. Klik op het rode × bovenaan het blok om het apart te wissen.`;
    state.hint = `Geselecteerd: ${nodeTag(node)}. Klik op het rode × om alleen dit blok en zijn verbindingen te verwijderen.`;
    state.drag = { id: node.id, pointerId: event.pointerId, dx: p.x - node.x, dy: p.y - node.y };
    try { svg.setPointerCapture(event.pointerId); } catch (_) { /* pointer capture is optional */ }
    svg.classList.add('is-dragging');
    renderCanvas();
  });
  svg.addEventListener('pointermove', event => {
    if (!state.drag || state.drag.pointerId !== event.pointerId) return;
    const node = findNode(state.drag.id);
    if (!node) return;
    const spec = getSpec(node);
    const p = svgPoint(event);
    node.x = Math.max(10, Math.min(1040 - spec.w - 10, p.x - state.drag.dx));
    node.y = Math.max(24, Math.min(430 - spec.h - 25, p.y - state.drag.dy));
    renderCanvas();
  });
  svg.addEventListener('pointerup', releaseDrag);
  svg.addEventListener('pointercancel', releaseDrag);
  window.addEventListener('pointerup', releasePointer, { signal: eventController.signal });
  window.addEventListener('pointercancel', releasePointer, { signal: eventController.signal });
  window.addEventListener('blur', releaseAll, { signal: eventController.signal });
  document.addEventListener('visibilitychange', () => { if (document.hidden) releaseAll(); }, { signal: eventController.signal });

  const simulationInterval = window.setInterval(() => {
    if (!state.nodes.some(node => timerTypes.has(node.type) || edgeTypes.has(node.type))) return;
    scan();
    renderCanvas(false);
  }, 100);
  updateInputSignals();
  scan();
  renderCanvas();
  return () => {
    window.clearInterval(simulationInterval);
    if (state.fullscreen) closeFullscreen();
    eventController.abort();
    releaseAll();
  };
}

function bindProgramChecklist() {
  const checklist = document.getElementById('programChecklist');
  const summary = document.getElementById('checkSummary');
  const update = () => {
    const boxes = Array.from(checklist.querySelectorAll('input[type="checkbox"]'));
    const checked = boxes.filter(box => box.checked).length;
    summary.textContent = `${checked} van ${boxes.length} punten gecontroleerd.${checked === boxes.length ? ' Klaar om de simulatie te bespreken.' : ''}`;
  };
  checklist.addEventListener('change', update);
  update();
}

function bindLogicLab() {
  const root = document.getElementById('logicLab');
  const button1 = document.getElementById('logicI1');
  const button2 = document.getElementById('logicI2');
  const blockName = document.getElementById('logicFbdName');
  const blockSymbol = document.getElementById('logicFbdSymbol');
  const gateHeading = document.getElementById('liveGateHeading');
  const outputValue = document.getElementById('logicFbdValueQ1');
  const output = document.getElementById('logicFbdPinQ1');
  const hint = document.getElementById('logicHint');
  const truthRows = document.getElementById('liveTruthRows');
  let gate = 'AND';
  let i1 = false;
  let i2 = false;
  const evaluate = (a, b) => evaluateGate(gate, a, b);
  const update = () => {
    const q = evaluate(i1, i2);
    const usesI2 = gate !== 'NOT';
    setToggle(button1, i1, 'I1'); setToggle(button2, i2, 'I2');
    button2.disabled = !usesI2;
    button2.setAttribute('aria-label', usesI2 ? `I2 = ${Number(i2)}` : 'I2 wordt niet gebruikt door de NIET-functie');
    root.querySelectorAll('[data-gate]').forEach(button => {
      const active = button.dataset.gate === gate;
      button.classList.toggle('primary', active);
      button.setAttribute('aria-pressed', String(active));
    });
    blockSymbol.textContent = gateSymbols[gate];
    blockName.textContent = gateLabels[gate];
    gateHeading.textContent = gateLabels[gate];
    outputValue.textContent = String(Number(q));
    output.classList.toggle('is-on', q);
    setFbdRuntimePin('logicFbd', 'I1', i1);
    setFbdRuntimePin('logicFbd', 'I2', i2, !usesI2);
    setFbdRuntimePin('logicFbd', 'Q1', q);
    setFbdRuntimeCore('logicFbd', gateSymbols[gate], gateLabels[gate], q);
    hint.textContent = gate === 'NOT' ? 'Formule: Q1 = NIET I1. I2 wordt niet gebruikt.' : `Formule: Q1 = ${gateLabels[gate]}(I1, I2).`;
    truthRows.innerHTML = logicRows.map(row => {
      const rowOutput = Number(evaluate(Boolean(row.a), Boolean(row.b)));
      const active = row.a === Number(i1) && row.b === Number(i2);
      return `<tr class="${active ? 'current-row' : ''}" ${active ? 'aria-current="true"' : ''}><td>${row.a}</td><td>${row.b}</td><td>${rowOutput}</td></tr>`;
    }).join('');
  };
  root.querySelectorAll('[data-gate]').forEach(button => button.addEventListener('click', () => { gate = button.dataset.gate; update(); }));
  button1.addEventListener('click', () => { i1 = !i1; update(); });
  button2.addEventListener('click', () => { if (gate !== 'NOT') { i2 = !i2; update(); } });
  update();
}

function bindBlockChainLab() {
  const root = document.getElementById('blockChainLab');
  const sequence = document.getElementById('chainSequence');
  const overview = document.getElementById('chainOverview');
  const blockCount = document.getElementById('chainBlockCount');
  const equation = document.getElementById('chainEquation');
  const inputNames = ['I1', 'I2', 'I3', 'I4', 'I5'];
  const inputs = Object.fromEntries(inputNames.map(input => [input, false]));
  const chainGateLabels = { ...gateLabels, RS: 'RS · merker (resetprioriteit)' };
  const chainGateSymbols = { ...gateSymbols, RS: 'RS' };
  const blocks = [
    { id: 'B001', gate: 'AND', inputs: ['I1', 'I2'] },
    { id: 'B002', gate: 'OR', inputs: ['B001.Q', 'I3'] }
  ];
  let nextBlockNumber = 3;
  const maxBlocks = 5;
  const optionMarkup = (options, selected, labels = {}) => options.map(value =>
    `<option value="${value}"${value === selected ? ' selected' : ''}>${esc(labels[value] || value)}</option>`
  ).join('');
  const minInputsFor = gate => gate === 'NOT' ? 1 : 2;
  const maxInputsFor = gate => gate === 'NOT' ? 1 : gate === 'XOR' || gate === 'RS' ? 2 : 4;
  const allowedSourcesFor = index => [
    ...inputNames,
    ...blocks.slice(0, index).map(block => `${block.id}.Q`)
  ];
  const defaultSource = (available, alreadyUsed = []) => available.find(source => !alreadyUsed.includes(source)) || available[0];
  const outputNameFor = block => block.marker || `${block.id}.Q`;
  const sourceLabelFor = source => {
    const sourceBlock = blocks.find(block => `${block.id}.Q` === source);
    return sourceBlock && sourceBlock.marker ? `${source} · ${sourceBlock.marker}` : source;
  };
  const normalizeConnections = () => {
    blocks.forEach((block, index) => {
      const allowed = allowedSourcesFor(index);
      const minimum = minInputsFor(block.gate);
      const maximum = maxInputsFor(block.gate);
      const normalized = [];
      (Array.isArray(block.inputs) ? block.inputs : []).slice(0, maximum).forEach(source => {
        normalized.push(allowed.includes(source) ? source : defaultSource(allowed, normalized));
      });
      while (normalized.length < minimum) normalized.push(defaultSource(allowed, normalized));
      block.inputs = normalized;
    });
  };

  const render = () => {
    normalizeConnections();
    const trace = [];
    const signalValues = { ...inputs };
    blocks.forEach((block, index) => {
      const values = block.inputs.map(source => Boolean(signalValues[source]));
      let outputValue;
      if (block.gate === 'RS') {
        const setSignal = Boolean(values[0]);
        const resetSignal = Boolean(values[1]);
        block.memory = resetSignal ? false : setSignal ? true : Boolean(block.memory);
        outputValue = Boolean(block.memory);
      } else {
        outputValue = Boolean(evaluateMultiGate(block.gate, values));
      }
      const step = { block, index, values, outputValue };
      trace.push(step);
      signalValues[`${block.id}.Q`] = outputValue;
    });
    const finalBlock = trace[trace.length - 1].block;
    const q1 = trace[trace.length - 1].outputValue;

    const start = `<div class="chain-node chain-start"><small>BRONSIGNALEN</small><b>I1–I5</b></div>`;
    const cards = trace.map((step, index) => {
      const allowed = allowedSourcesFor(index);
      const sourceLabels = Object.fromEntries(allowed.map(source => [source, sourceLabelFor(source)]));
      const gateOptions = optionMarkup(Object.keys(chainGateLabels), step.block.gate, chainGateLabels);
      const ports = step.block.inputs.map((source, inputIndex) => {
        const portName = step.block.gate === 'RS' ? ['SET · S', 'RESET · R'][inputIndex] : `INGANG ${String.fromCharCode(65 + inputIndex)}`;
        return `<div class="chain-port-row">
          <label><span>${portName}</span><select data-chain-source="${step.block.id}" data-chain-input-index="${inputIndex}">${optionMarkup(allowed, source, sourceLabels)}</select><small class="chain-port-value ${step.values[inputIndex] ? 'is-on' : ''}" aria-label="${esc(sourceLabelFor(source))} = ${Number(step.values[inputIndex])}"><span>WAARDE</span><b>${Number(step.values[inputIndex])}</b></small></label>
          <button class="chain-icon-btn chain-port-remove" type="button" data-chain-remove-input="${step.block.id}" data-chain-input-index="${inputIndex}" aria-label="Verwijder ingang ${portName} van ${step.block.id}" ${step.block.inputs.length <= minInputsFor(step.block.gate) ? 'disabled' : ''}>×</button>
        </div>`;
      }).join('');
      const maxInputs = maxInputsFor(step.block.gate);
      const addPortControl = step.block.gate === 'NOT'
        ? '<small class="chain-input-limit">NIET heeft één ingang.</small>'
        : step.block.inputs.length < maxInputs
          ? `<button class="sim-btn chain-add-input" type="button" data-chain-add-input="${step.block.id}">+ Ingang toevoegen</button>`
          : `<small class="chain-input-limit">${step.block.gate === 'XOR' ? 'XOF gebruikt hier twee ingangen.' : step.block.gate === 'RS' ? 'RS gebruikt SET en RESET.' : `Maximum ${maxInputs} ingangen.`}</small>`;
      return `${index > 0 ? `<div class="chain-link" aria-hidden="true">↓ <span>VOLGEND BLOK · ${step.block.id}</span></div>` : ''}
        <article class="chain-block-card ${step.block.gate === 'RS' ? 'chain-memory-block' : ''} ${step.outputValue ? 'is-on' : ''}">
          <header class="chain-block-header">
            <div class="chain-block-title"><span>${step.block.id}${step.block.marker ? ` · ${esc(step.block.marker)}` : ''}</span><small>${step.block.gate === 'RS' ? 'MERKERBLOK' : 'FUNCTIEBLOK'}</small></div>
            <span class="chain-block-symbol" aria-hidden="true">${esc(chainGateSymbols[step.block.gate])}</span>
            <div class="chain-block-actions">
              <button class="chain-icon-btn" type="button" data-chain-move="up" data-chain-index="${index}" aria-label="Verplaats ${step.block.id} omhoog" ${index === 0 ? 'disabled' : ''}>↑</button>
              <button class="chain-icon-btn" type="button" data-chain-move="down" data-chain-index="${index}" aria-label="Verplaats ${step.block.id} omlaag" ${index === blocks.length - 1 ? 'disabled' : ''}>↓</button>
              <button class="chain-icon-btn chain-delete-btn" type="button" data-chain-delete="${step.block.id}" aria-label="Verwijder ${step.block.id}" ${blocks.length <= 1 ? 'disabled' : ''}>×</button>
            </div>
          </header>
          <div class="chain-config"><label>Functie<select data-chain-gate="${step.block.id}">${gateOptions}</select></label><span class="chain-config-hint">Kies de logische functie voor dit blok.</span></div>
          <div class="chain-input-list">${ports}</div>
          <div class="chain-input-controls">${addPortControl}</div>
          <div class="chain-block-output ${step.outputValue ? 'is-on' : ''}"><span>UITGANG · ${esc(outputNameFor(step.block))}</span><b>${Number(step.outputValue)}</b><small>${step.outputValue ? 'AAN' : 'UIT'}</small></div>
        </article>`;
    }).join('');
    const output = `<div class="chain-link" aria-hidden="true">↓ <span>${esc(outputNameFor(finalBlock))} → Q1</span></div><div class="chain-node chain-end ${q1 ? 'is-on' : ''}"><small>SIMULATIE-UITGANG</small><b>Q1 = ${Number(q1)}</b></div>`;
    sequence.innerHTML = `${start}${cards}${output}`;

    const overviewBlocks = trace.map(step => {
      const inputLines = step.block.inputs.map((source, index) => {
        const pinLabel = step.block.gate === 'RS' ? ['SET · S', 'RESET · R'][index] : `INGANG ${String.fromCharCode(65 + index)}`;
        return `<span class="chain-overview-pin ${step.values[index] ? 'is-on' : ''}" aria-label="${esc(pinLabel)} ${esc(sourceLabelFor(source))} is ${Number(step.values[index])}"><small>${esc(pinLabel)} · ${esc(sourceLabelFor(source))}</small><b>${Number(step.values[index])}</b></span>`;
      }).join('');
      return `<span class="chain-overview-arrow" aria-hidden="true">→</span>
        <article class="chain-overview-block ${step.outputValue ? 'is-on' : ''}">
          <div class="chain-overview-block-head"><b>${step.block.id}${step.block.marker ? ` · ${esc(step.block.marker)}` : ''}</b><span>${esc(chainGateSymbols[step.block.gate])}</span></div>
          <strong>${esc(chainGateLabels[step.block.gate])}</strong>
          <div class="chain-overview-inputs">${inputLines}</div>
          <div class="chain-overview-output ${step.outputValue ? 'is-on' : ''}"><span>UITGANG · ${esc(outputNameFor(step.block))}</span><b>${Number(step.outputValue)}</b></div>
        </article>`;
    }).join('');
    const inputBank = `<div class="chain-overview-terminal"><small>INGANGEN</small><div class="chain-overview-signal-bank">${inputNames.map(name => `<span class="${inputs[name] ? 'is-on' : ''}" aria-label="${name} = ${Number(inputs[name])}"><b>${name}</b><strong>${Number(inputs[name])}</strong></span>`).join('')}</div></div>`;
    overview.innerHTML = `${inputBank}${overviewBlocks}<span class="chain-overview-arrow" aria-hidden="true">→</span><div class="chain-overview-terminal chain-overview-end ${q1 ? 'is-on' : ''}"><small>UITGANG</small><b>Q1 = ${Number(q1)}</b></div>`;

    blockCount.textContent = `${blocks.length} / ${maxBlocks} blokken`;
    root.querySelector('[data-chain-add]').disabled = blocks.length >= maxBlocks;
    root.querySelectorAll('[data-chain-input]').forEach(button => {
      const input = button.dataset.chainInput;
      const value = Boolean(inputs[input]);
      const liveValue = button.querySelector('strong');
      const actionHint = button.querySelector('small');
      if (liveValue) liveValue.textContent = String(Number(value));
      if (actionHint) actionHint.textContent = value ? 'LOS' : 'DRUK';
      button.classList.toggle('is-on', value);
      button.setAttribute('aria-pressed', String(value));
      button.setAttribute('aria-label', `${input}, drukknop ${value ? 'ingedrukt' : 'niet ingedrukt'}, ingang is ${Number(value)}`);
    });
    const formula = trace.map(step => {
      const op = (chainGateLabels[step.block.gate] || step.block.gate).split(' · ')[0];
      const args = step.block.inputs.join(', ');
      const resultName = step.block.marker ? ` → ${step.block.marker}` : '';
      return `${step.block.id} ${op}(${args})${resultName}`;
    });
    formula.push('Q1');
    equation.textContent = formula.join('  →  ');
  };

  const activePointers = new Map();
  const activeKeys = new Map();
  const inputIsHeld = input => [...activePointers.values(), ...activeKeys.values()].includes(input);
  const setMomentaryInput = (input, pressed) => {
    if (!(input in inputs) || Boolean(inputs[input]) === Boolean(pressed)) return;
    inputs[input] = Boolean(pressed);
    render();
  };
  const releasePointer = event => {
    const input = activePointers.get(event.pointerId);
    if (!input) return;
    activePointers.delete(event.pointerId);
    if (!inputIsHeld(input)) setMomentaryInput(input, false);
  };
  const releaseMomentaryInputs = () => {
    activePointers.clear();
    activeKeys.clear();
    let changed = false;
    inputNames.forEach(input => {
      if (inputs[input]) { inputs[input] = false; changed = true; }
    });
    if (changed) render();
  };

  root.querySelectorAll('[data-chain-input]').forEach(button => {
    const input = button.dataset.chainInput;
    button.addEventListener('pointerdown', event => {
      if (event.button !== undefined && event.button !== 0) return;
      activePointers.set(event.pointerId, input);
      try { button.setPointerCapture(event.pointerId); } catch {}
      setMomentaryInput(input, true);
    });
    button.addEventListener('pointerup', releasePointer);
    button.addEventListener('pointercancel', releasePointer);
    button.addEventListener('lostpointercapture', releasePointer);
    button.addEventListener('contextmenu', event => event.preventDefault());
    button.addEventListener('keydown', event => {
      if (event.key !== ' ' && event.key !== 'Enter') return;
      event.preventDefault();
      const key = `${input}:${event.code || event.key}`;
      if (event.repeat || activeKeys.has(key)) return;
      activeKeys.set(key, input);
      setMomentaryInput(input, true);
    });
    button.addEventListener('keyup', event => {
      if (event.key !== ' ' && event.key !== 'Enter') return;
      event.preventDefault();
      const key = `${input}:${event.code || event.key}`;
      activeKeys.delete(key);
      if (!inputIsHeld(input)) setMomentaryInput(input, false);
    });
    button.addEventListener('blur', () => {
      for (const [key, heldInput] of activeKeys) if (heldInput === input) activeKeys.delete(key);
      if (!inputIsHeld(input)) setMomentaryInput(input, false);
    });
  });
  window.addEventListener('pointerup', releasePointer);
  window.addEventListener('pointercancel', releasePointer);
  window.addEventListener('blur', releaseMomentaryInputs);
  document.addEventListener('visibilitychange', () => { if (document.hidden) releaseMomentaryInputs(); });

  root.addEventListener('click', event => {
    if (event.target.closest('[data-chain-startstop]')) {
      releaseMomentaryInputs();
      blocks.splice(0, blocks.length, { id: 'B001', gate: 'RS', marker: 'M1', memory: false, inputs: ['I1', 'I3'] });
      nextBlockNumber = 2;
      render();
      return;
    }
    if (event.target.closest('[data-chain-add]')) {
      if (blocks.length < maxBlocks) {
        const id = `B${String(nextBlockNumber++).padStart(3, '0')}`;
        const available = allowedSourcesFor(blocks.length);
        const previousOutput = `${blocks[blocks.length - 1].id}.Q`;
        const preferredExtra = ['I2', 'I3', 'I4', 'I5'][blocks.length % 4];
        const extra = available.includes(preferredExtra) && preferredExtra !== previousOutput
          ? preferredExtra : defaultSource(available, [previousOutput]);
        blocks.push({ id, gate: 'AND', inputs: [previousOutput, extra] });
        render();
      }
      return;
    }
    const addInputButton = event.target.closest('[data-chain-add-input]');
    if (addInputButton) {
      const block = blocks.find(item => item.id === addInputButton.dataset.chainAddInput);
      if (block && block.inputs.length < maxInputsFor(block.gate)) {
        const index = blocks.indexOf(block);
        block.inputs.push(defaultSource(allowedSourcesFor(index), block.inputs));
        render();
      }
      return;
    }
    const removeInputButton = event.target.closest('[data-chain-remove-input]');
    if (removeInputButton) {
      const block = blocks.find(item => item.id === removeInputButton.dataset.chainRemoveInput);
      const inputIndex = Number(removeInputButton.dataset.chainInputIndex);
      if (block && block.inputs.length > minInputsFor(block.gate)) {
        block.inputs.splice(inputIndex, 1);
        render();
      }
      return;
    }
    const removeBlockButton = event.target.closest('[data-chain-delete]');
    if (removeBlockButton && blocks.length > 1) {
      const index = blocks.findIndex(item => item.id === removeBlockButton.dataset.chainDelete);
      if (index >= 0) blocks.splice(index, 1);
      render();
      return;
    }
    const moveButton = event.target.closest('[data-chain-move]');
    if (moveButton) {
      const index = Number(moveButton.dataset.chainIndex);
      const nextIndex = index + (moveButton.dataset.chainMove === 'up' ? -1 : 1);
      if (nextIndex >= 0 && nextIndex < blocks.length) {
        [blocks[index], blocks[nextIndex]] = [blocks[nextIndex], blocks[index]];
        render();
      }
    }
  });
  root.addEventListener('change', event => {
    const target = event.target;
    if (target.matches('[data-chain-gate]')) {
      const block = blocks.find(item => item.id === target.dataset.chainGate);
      if (!block) return;
      block.gate = target.value;
      if (block.gate === 'RS') {
        block.marker = block.marker || `M${block.id.slice(-1)}`;
        block.memory = Boolean(block.memory);
      } else {
        delete block.marker;
        delete block.memory;
      }
      normalizeConnections();
      render();
      return;
    }
    if (target.matches('[data-chain-source]')) {
      const block = blocks.find(item => item.id === target.dataset.chainSource);
      if (!block) return;
      block.inputs[Number(target.dataset.chainInputIndex)] = target.value;
      render();
    }
  });
  render();
}

function bindTimerLab() {
  const modeSelect = document.getElementById('timerType');
  const preset = document.getElementById('timerPreset');
  const presetValue = document.getElementById('timerPresetValue');
  const inputButton = document.getElementById('timerInput');
  const status = document.getElementById('timerStatus');
  const readout = document.getElementById('timerReadout');
  const fill = document.getElementById('timerFill');
  const modeLabel = document.getElementById('timerFbdName');
  let mode = modeSelect.value;
  let i1 = false;
  let q1 = false;
  let startedAt = null;
  let offStartedAt = null;
  let tofCompleted = false;

  const durationMs = () => Number(preset.value) * 1000;
  const resetState = () => { i1 = false; q1 = false; startedAt = null; offStartedAt = null; tofCompleted = false; update(); };
  const setInput = next => {
    const now = performance.now();
    i1 = next;
    if (mode === 'TON') {
      if (i1) { if (!q1 && startedAt === null) startedAt = now; }
      else { q1 = false; startedAt = null; }
    } else if (i1) {
      q1 = true;
      offStartedAt = null;
      tofCompleted = false;
    } else if (q1 && offStartedAt === null) {
      offStartedAt = now;
      tofCompleted = false;
    }
    update();
  };
  const update = () => {
    const duration = durationMs();
    const now = performance.now();
    let elapsed = 0;
    if (mode === 'TON') {
      if (i1 && !q1 && startedAt !== null) elapsed = Math.min(duration, Math.max(0, now - startedAt));
      if (i1 && startedAt !== null && now - startedAt >= duration) { q1 = true; startedAt = null; elapsed = duration; }
      if (i1 && q1) elapsed = duration;
    } else if (i1) {
      elapsed = 0;
    } else if (q1 && offStartedAt !== null) {
      elapsed = Math.min(duration, Math.max(0, now - offStartedAt));
      if (now - offStartedAt >= duration) {
        q1 = false;
        offStartedAt = null;
        tofCompleted = true;
        elapsed = duration;
      }
    } else if (tofCompleted) {
      elapsed = duration;
    }
    setToggle(inputButton, i1, 'I1');
    inputButton.textContent = `I1 = ${Number(i1)} · schakelaar`;
    setFbdRuntimePin('timerFbd', 'I1', i1);
    setFbdRuntimePin('timerFbd', 'Q1', q1);
    const timerActive = mode === 'TON' ? Boolean(startedAt !== null || q1) : Boolean(q1 || offStartedAt !== null);
    modeLabel.textContent = mode === 'TON' ? 'Inschakelvertraging' : 'Uitschakelvertraging';
    setFbdRuntimeCore('timerFbd', mode, modeLabel.textContent, timerActive, `PT · ${preset.value} s`);
    presetValue.textContent = preset.value;
    fill.style.width = `${Math.min(100, Math.max(0, elapsed / duration * 100))}%`;
    readout.textContent = `${(elapsed / 1000).toFixed(1)} / ${(duration / 1000).toFixed(1)} s`;
    if (mode === 'TON') {
      status.textContent = !i1 ? 'TON klaar; activeer de ingang om de vertraging te starten.' : q1 ? 'De inschakelvertraging is afgelopen.' : 'De inschakelvertraging loopt.';
    } else {
      status.textContent = i1 ? 'De uitgang is direct ingeschakeld; bij loslaten start de vertraging.' : q1 ? 'De uitgang houdt vast tijdens de uitschakelvertraging.' : 'De uitschakelvertraging is afgelopen.';
    }
  };

  inputButton.addEventListener('click', () => setInput(!i1));
  document.getElementById('timerReset').addEventListener('click', resetState);
  modeSelect.addEventListener('change', () => { mode = modeSelect.value; resetState(); });
  preset.addEventListener('input', resetState);
  const interval = window.setInterval(update, 80);
  update();
  return () => window.clearInterval(interval);
}

function bindRSLab() {
  let q = false;
  let s = false;
  let r = false;
  let pulseTimer = null;
  const status = document.getElementById('rsStatus');
  const retentive = document.getElementById('rsRetentive');
  const update = message => {
    setFbdRuntimePin('rsFbd', 'S', s);
    setFbdRuntimePin('rsFbd', 'R', r);
    setFbdRuntimePin('rsFbd', 'Q', q);
    setFbdRuntimeCore('rsFbd', 'RS', 'Resetprioriteit', q);
    if (message) status.textContent = message;
  };
  const applyInputs = (nextS, nextR, message) => {
    if (pulseTimer !== null) window.clearTimeout(pulseTimer);
    s = nextS;
    r = nextR;
    if (r) q = false;
    else if (s) q = true;
    update(message);
    pulseTimer = window.setTimeout(() => {
      pulseTimer = null;
      s = false;
      r = false;
      update();
    }, 350);
  };
  document.getElementById('rsSet').addEventListener('click', () => applyInputs(true, false, 'S-puls: de RS-merker is gezet en blijft vast tot reset.'));
  document.getElementById('rsReset').addEventListener('click', () => applyInputs(false, true, 'R-puls: reset heeft de geheugenuitgang gewist.'));
  document.getElementById('rsBoth').addEventListener('click', () => applyInputs(true, true, 'S en R tegelijk: in dit lesmodel wint resetprioriteit.'));
  document.getElementById('rsPowerCycle').addEventListener('click', () => {
    if (pulseTimer !== null) window.clearTimeout(pulseTimer);
    pulseTimer = null;
    s = false;
    r = false;
    if (!retentive.checked) q = false;
    update(retentive.checked ? `Herstart-demo: retentie is aangevinkt, dus de geheugenwaarde blijft ${Number(q)}.` : 'Herstart-demo zonder retentie: de geheugenwaarde is teruggezet naar 0.');
  });
  update('Q is 0. Wacht op S of R.');
  return () => { if (pulseTimer !== null) window.clearTimeout(pulseTimer); };
}

render();
if (initialBuilderPreview) {
  requestAnimationFrame(() => document.getElementById('fbdCanvasHeading')?.scrollIntoView({ block: 'start' }));
}
