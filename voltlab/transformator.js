/* TSmartLabs · Module 29 · de ideale transformator */
'use strict';

const TF_CHAPTERS = [
  'Wat doet een transformator?',
  'Wisselende flux & inductie',
  'Windingen & spanning',
  'Stroom, vermogen & energie',
  'Simulator · ideale transformator',
  'Belasting & impedantie',
  'Ideaal model & echte trafo',
  'Veelvoorkomende fouten',
  'Veelgestelde vragen',
  'Kennistest & samenvatting'
];
const TF_PROGRESS_KEY = 'tsm-transformator-progress-v1';
const TF_N = TF_CHAPTERS.length;
let tfDone = {};
try { tfDone = JSON.parse(localStorage.getItem(TF_PROGRESS_KEY) || '{}') || {}; } catch (error) { tfDone = {}; }
let tfPage = 0;
let tfQuizAnswers = {};
let tfQuizChecked = {};
let tfAnimationFrame = null;
let tfAnimationPlaying = false;
let tfAnimationReduced = Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
const tf$ = (selector, scope = document) => scope.querySelector(selector);
const tf$$ = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));

function tfIntro(index, title, lead, label = 'TRANSFORMATOR') {
  return `<div class="panel"><div class="chapter-line"><span>ONDERDEEL ${String(index + 1).padStart(2, '0')} / ${TF_N}</span><span class="label">${label}</span></div><h2>${title}</h2><p class="lead">${lead}</p></div>`;
}
function tfFinish() {
  return `<label class="finish"><input type="checkbox" id="finishChapter" ${tfDone[tfPage] ? 'checked' : ''}> <span>Ik heb dit onderdeel doorgenomen</span></label>`;
}
function tfNote(title, html, warning = false) {
  return `<div class="tf-callout ${warning ? 'tf-callout--warn' : ''}"><span class="tf-callout-mark" aria-hidden="true">${warning ? '!' : 'i'}</span><div><strong>${title}</strong><br>${html}</div></div>`;
}
function tfFormula(label, formula, detail = '') {
  return `<div class="tf-formula"><span class="tf-formula-label">${label}</span><div class="tf-formula-main">${formula}</div>${detail ? `<p>${detail}</p>` : ''}</div>`;
}
function tfStaticTransformerDiagram(prefix, className) {
  const primaryTurns = Array.from({ length: 7 }, (_, index) => `<ellipse class="tf-static-turn tf-static-turn--primary" stroke="url(#${prefix}CopperGradient)" cx="312" cy="${138 + index * 12}" rx="34" ry="7"/>`).join('');
  const secondaryTurns = Array.from({ length: 4 }, (_, index) => `<ellipse class="tf-static-turn tf-static-turn--secondary" stroke="url(#${prefix}TealGradient)" cx="488" cy="${156 + index * 12}" rx="34" ry="7"/>`).join('');
  return `<svg class="${className} tf-static-transformer" viewBox="0 0 800 370" role="img" aria-labelledby="${prefix}Title ${prefix}Desc">
    <title id="${prefix}Title">Ideale transformator met primaire en secundaire winding</title>
    <desc id="${prefix}Desc">Een donkere labvisualisatie met een wisselspanningsbron, een gelamelleerde kern, koperen primaire winding, turquoise secundaire winding en de veranderende kernflux.</desc>
    <defs>
      <linearGradient id="${prefix}CoreGradient" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#718475"/><stop offset=".45" stop-color="#405548"/><stop offset="1" stop-color="#718274"/></linearGradient>
      <linearGradient id="${prefix}CopperGradient" x1="0" x2="1"><stop offset="0" stop-color="#ffd08a"/><stop offset=".42" stop-color="#ee985b"/><stop offset="1" stop-color="#a9533b"/></linearGradient>
      <linearGradient id="${prefix}TealGradient" x1="0" x2="1"><stop offset="0" stop-color="#a2f2d1"/><stop offset=".5" stop-color="#58c2a5"/><stop offset="1" stop-color="#2e716d"/></linearGradient>
      <radialGradient id="${prefix}Glow"><stop offset="0" stop-color="#8fbd70" stop-opacity=".22"/><stop offset="1" stop-color="#8fbd70" stop-opacity="0"/></radialGradient>
      <pattern id="${prefix}Grid" width="28" height="28" patternUnits="userSpaceOnUse"><path d="M28 0H0V28" fill="none" stroke="#d8efda" stroke-opacity=".05"/></pattern>
      <filter id="${prefix}Shadow" x="-30%" y="-30%" width="160%" height="170%"><feDropShadow dx="0" dy="6" stdDeviation="8" flood-color="#000" flood-opacity=".4"/></filter>
      <marker id="${prefix}Arrow" markerWidth="9" markerHeight="9" refX="7" refY="4.5" orient="auto"><path d="M0 0 9 4.5 0 9z" fill="#ff8b72"/></marker>
    </defs>
    <rect class="tf-static-bg" width="800" height="370"/>
    <rect width="800" height="370" fill="url(#${prefix}Grid)"/>
    <ellipse cx="400" cy="178" rx="310" ry="180" fill="url(#${prefix}Glow)"/>
    <text class="tf-static-core-kicker" x="400" y="28">GEDEELDE MAGNETISCHE KERN</text>
    <path class="tf-static-core" fill="url(#${prefix}CoreGradient)" filter="url(#${prefix}Shadow)" d="M284 42H516V306H284Z M345 103H455V245H345Z"/>
    <rect class="tf-static-core-inner" x="345" y="103" width="110" height="142" rx="3"/>
    <g class="tf-static-lamination" aria-hidden="true"><path d="M295 58H505 M295 70H505 M295 82H505 M295 94H505 M295 254H505 M295 266H505 M295 278H505 M295 290H505"/><path d="M296 112V236 M308 112V236 M320 112V236 M332 112V236 M468 112V236 M480 112V236 M492 112V236 M504 112V236"/></g>
    <path class="tf-static-core-highlight" d="M284 42H516V306H284Z M345 103H455V245H345Z"/>
    <path class="tf-static-flux" marker-end="url(#${prefix}Arrow)" d="M360 73H440"/><path class="tf-static-flux tf-static-flux--side" d="M484 120V228"/><path class="tf-static-flux" marker-end="url(#${prefix}Arrow)" d="M440 275H360"/><path class="tf-static-flux tf-static-flux--side" d="M316 228V120"/>
    <text class="tf-static-phi" x="400" y="166">Φ(t)</text><text class="tf-static-window" x="400" y="188">KERNFLUX</text>
    <path class="tf-static-wire tf-static-wire--primary" stroke="url(#${prefix}CopperGradient)" d="M94 160H184V138H280 M280 210H184V196H94"/>
    <path class="tf-static-wire tf-static-wire--secondary" stroke="url(#${prefix}TealGradient)" d="M520 156H660V154 M660 210V201H520"/>
    <circle class="tf-static-node tf-static-node--primary" cx="184" cy="138" r="4"/><circle class="tf-static-node tf-static-node--primary" cx="184" cy="210" r="4"/>
    <circle class="tf-static-source" cx="67" cy="178" r="27"/><text class="tf-static-source-mark" x="67" y="187">~</text><text class="tf-static-kicker" x="67" y="137">BRON</text>
    <text class="tf-static-value tf-static-value--primary" x="184" y="151">V₁ · AC</text>
    <text class="tf-static-kicker" x="660" y="135">BELASTING</text><text class="tf-static-value tf-static-value--secondary" x="600" y="146">V₂</text>
    <rect class="tf-static-load" x="642" y="154" width="36" height="56" rx="7"/><text class="tf-static-load-mark" x="660" y="186">R<tspan baseline-shift="sub" font-size="10">L</tspan></text>
    <g class="tf-static-coil-glow" aria-hidden="true">${primaryTurns.replace(/tf-static-turn--primary/g, 'tf-static-turn--glow-primary')}${secondaryTurns.replace(/tf-static-turn--secondary/g, 'tf-static-turn--glow-secondary')}</g>
    <g aria-hidden="true">${primaryTurns}${secondaryTurns}</g>
    <text class="tf-static-coil-title tf-static-coil-title--primary" x="312" y="128">PRIMAIR</text><text class="tf-static-coil-title tf-static-coil-title--secondary" x="488" y="128">SECUNDAIR</text>
    <text class="tf-static-turns tf-static-turns--primary" x="312" y="333">N₁ · PRIMAIR</text><text class="tf-static-turns tf-static-turns--secondary" x="488" y="333">N₂ · SECUNDAIR</text>
    <text class="tf-static-foot" x="400" y="355">ELEKTRISCH GESCHEIDEN · LUSSEN SCHEMATISCH</text>
  </svg>`;
}
function tfMiniDiagram() {
  return tfStaticTransformerDiagram('tfMini', 'tf-diagram-static');
}

const tfPages = [
  () => `${tfIntro(0, 'Wat doet een transformator?', 'Een transformator draagt energie over tussen twee elektrische kringen via een veranderend magnetisch veld. We beginnen met een ideaal model: duidelijk, rekenbaar en zonder verliezen.')}
    <section class="panel">
      <div class="tf-hero-grid">
        <div class="tf-hero-copy"><span class="tf-eyebrow">PRIMAIR → MAGNETISCHE KOPPELING → SECUNDAIR</span><h3>Spanning veranderen.<br>Vermogen niet laten ontstaan.</h3><p>Wisselspanning aan de primaire winding veroorzaakt een veranderende magnetische flux in de kern. Diezelfde veranderende flux wekt spanning op in de secundaire winding. De windingen zijn elektrisch van elkaar geïsoleerd; de energieoverdracht verloopt magnetisch.</p><div class="tf-label-row"><span class="tf-pill"><i></i> Primaire winding · N₁</span><span class="tf-pill tf-pill--secondary"><i></i> Secundaire winding · N₂</span><span class="tf-pill tf-pill--flux"><i></i> Gemeenschappelijke flux · Φ</span></div></div>
        <div class="tf-hero-art tf-hero-art--photo"><img class="tf-hero-photo" src="assets/transformator-windingen.jpg" alt="Open transformator met duidelijk zichtbare koperen primaire winding links en turquoise secundaire winding rechts rond een gelamelleerde kern." loading="eager" decoding="async"></div>
      </div>
      ${tfMiniDiagram()}
      <div class="tf-objectives"><div class="tf-objective"><span>01 / VERKLAREN</span><strong>Hoe veranderende flux spanning induceert.</strong></div><div class="tf-objective"><span>02 / BEREKENEN</span><strong>Hoe windingen, spanning en stroom samenhangen.</strong></div><div class="tf-objective"><span>03 / ONDERZOEKEN</span><strong>Waar het ideale model afwijkt van een echte transformator.</strong></div></div>
      ${tfNote('Ideaal betekent: een vereenvoudigd model', 'We nemen perfecte magnetische koppeling, geen weerstand of kernverlies en 100% rendement aan. Dat is handig om de verhoudingen te leren — echte toestellen hebben verliezen en een maximaal VA-vermogen.')}
      <p class="tf-source">Leerdoel: gebruik de simulator om één grootheid tegelijk te veranderen en voorspel eerst wat er gebeurt. De module is in eigen woorden uitgewerkt, met <a href="https://makersdeck.com/toolkit/transformer" target="_blank" rel="noopener noreferrer">MakersDeck · Transformer Playground</a> als inhoudelijke inspiratie.</p>
    </section>${tfFinish()}` ,

  () => `${tfIntro(1, 'Wisselende flux & inductie', 'Een transformator werkt doordat de magnetische flux verandert. De kern brengt die flux van de primaire winding naar de secundaire winding.')}
    <section class="panel"><h3 class="tf-section-heading">Van wisselspanning naar geïnduceerde spanning</h3><div class="tf-math-steps"><div class="tf-math-step"><div><strong>Wisselstroom in de primaire winding</strong><p>De wisselspanning veroorzaakt een wisselende stroom. Daardoor verandert het magnetisch veld rond de winding.</p></div></div><div class="tf-math-step"><div><strong>Veranderende flux in de kern</strong><p>De ijzeren kern biedt een gedeelde magnetische weg. De flux Φ verandert voortdurend van grootte en keert elke halve periode van richting om.</p></div></div><div class="tf-math-step"><div><strong>Spanning in de secundaire winding</strong><p>Volgens de inductiewet wekt een veranderende flux een spanning op in elke winding die daardoor wordt omvat.</p></div></div></div>
      ${tfFormula('Inductiewet · kwalitatief', 'u<sub>ind</sub> = −N · dΦ/dt', 'N is het aantal windingen. Het minteken verwijst naar de wet van Lenz: de geïnduceerde werking verzet zich tegen de verandering die haar veroorzaakt.')}
      <div class="tf-two-col"><article class="tf-card tf-card--primary"><span class="tf-eyebrow">WISSELSPANNING</span><h4>De flux blijft veranderen</h4><p>Bij AC keert de stroom periodiek om. De flux verandert mee en er wordt voortdurend spanning geïnduceerd — ook als de secundaire kring open is. Zonder belasting is er in het ideale model wel spanning, maar geen secundaire stroom.</p></article><article class="tf-card tf-card--core"><span class="tf-eyebrow">GELIJKSPANNING</span><h4>Na de inschakelovergang geen blijvende inductie</h4><p>Een constante DC-stroom geeft na de korte overgang een vrijwel constante flux. Dan wordt er geen blijvende secundaire spanning geïnduceerd. De primaire winding kan veel stroom trekken en oververhitten: sluit een transformator niet zomaar op DC aan.</p></article></div>
      ${tfNote('Denk eraan', 'Het is de <strong>verandering</strong> van flux die spanning induceert — niet enkel het bestaan van een magneetveld.', true)}
    </section>${tfFinish()}`,

  () => `${tfIntro(2, 'Windingen & spanning', 'De verhouding tussen het aantal primaire en secundaire windingen bepaalt hoeveel spanning de ideale transformator afgeeft.')}
    <section class="panel"><h3 class="tf-section-heading">Dezelfde flux per winding</h3><p class="tf-copy">Beide windingen koppelen aan dezelfde veranderende kernflux. Meer windingen betekent dat de totale geïnduceerde spanning over die winding groter is. Daarom volgt de spanningsverhouding de windingverhouding:</p>
      ${tfFormula('Ideale spanningsverhouding', 'V₂ / V₁ = N₂ / N₁', 'V₁ en V₂ zijn hier effectieve wisselspanningen (RMS); N₁ en N₂ zijn aantallen windingen.')}
      <div class="tf-two-col"><article class="tf-card tf-card--primary"><h4>Stap omlaag</h4><p>Als <strong>N₂ &lt; N₁</strong>, dan is <strong>V₂ &lt; V₁</strong>. Voorbeeld: N₁ = 1000, N₂ = 100 en V₁ = 230 V → V₂ = 23 V.</p></article><article class="tf-card tf-card--secondary"><h4>Stap omhoog</h4><p>Als <strong>N₂ &gt; N₁</strong>, dan is <strong>V₂ &gt; V₁</strong>. Voorbeeld: N₁ = 100, N₂ = 1000 en V₁ = 230 V → V₂ = 2300 V.</p></article></div>
      <div class="tf-example-grid"><div class="tf-example"><small>VOORBEELD / VERHOUDING 10 : 1</small><strong>230 V → 23 V</strong><p>De secundaire winding heeft één tiende van het aantal windingen: N₂/N₁ = 100/1000 = 0,1.</p></div><div class="tf-example"><small>VOORBEELD / VERHOUDING 1 : 10</small><strong>24 V → 240 V</strong><p>De secundaire winding heeft tien keer zoveel windingen: N₂/N₁ = 1000/100 = 10.</p></div></div>
      ${tfNote('Zet de indices juist', 'Voor V₂/V₁ gebruik je N₂/N₁ — dezelfde volgorde: secundair gedeeld door primair. Schrijf de bekende waarden eerst onder hun juiste index voordat je invult.')}
    </section>${tfFinish()}`,

  () => `${tfIntro(3, 'Stroom, vermogen & energie', 'Als de ideale transformator spanning verlaagt, kan hij stroom verhogen. De ideale transformator maakt geen vermogen bij: hij ruilt spanning en stroom om.')}
    <section class="panel"><h3 class="tf-section-heading">Stroomverhouding is omgekeerd</h3>${tfFormula('Ideale stroomverhouding', 'I₂ / I₁ = N₁ / N₂', 'Bij een grotere secundaire spanning is de secundaire stroom bij hetzelfde overgedragen vermogen kleiner. De stroomverhouding staat dus omgekeerd aan de spanningsverhouding.')}
      ${tfFormula('Vermogen blijft gelijk in het ideale model', 'P₁ = P₂ &nbsp; → &nbsp; V₁ · I₁ = V₂ · I₂', 'Voor een zuiver ohmse belasting geldt P = V<sub>rms</sub> · I<sub>rms</sub>. Bij een wisselstroombelasting met faseverschil moet je actief vermogen en schijnbaar vermogen uit elkaar houden.')}
      <div class="tf-example"><small>REKENVOORBEELD / IDEALE 10 : 1-STAP-OMLAAG</small><strong>230 V, 10 W aan de secundaire zijde</strong><p>V₂ = 23 V. Dan is I₂ = P/V₂ = 10/23 ≈ 0,435 A. Aan de primaire zijde is I₁ = P/V₁ = 10/230 ≈ 0,0435 A. De secundaire stroom is tien keer zo groot, terwijl de spanning tien keer zo klein is.</p></div>
      <div class="tf-two-col"><article class="tf-card"><h4>Primair vermogen</h4><p>P₁ = V₁ · I₁. De bron levert de energie die aan de belasting wordt overgedragen.</p></article><article class="tf-card tf-card--secondary"><h4>Secundair vermogen</h4><p>P₂ = V₂ · I₂. In het ideale model is P₂ exact gelijk aan P₁; in een echte transformator is P₂ kleiner.</p></article></div>
      ${tfNote('Stroom neemt toe, maar niet gratis', 'Een grotere uitgangsstroom gaat samen met een lagere uitgangsspanning. Een transformator kan spanning omzetten, maar geen extra energie of vermogen maken.')}
    </section>${tfFinish()}`,

  () => `${tfIntro(4, 'Simulator · ideale transformator', 'Pas windingen, primaire spanning en belasting aan. Voorspel eerst de uitkomst; daarna zie je de spanningen, stromen, het vermogen en de veranderende fluxrichting.')}
    <section class="panel"><p class="tf-copy">Start met 1000 primaire windingen, 100 secundaire windingen en 230 V<sub>rms</sub>. De belasting is hier een <strong>constante-vermogenslast</strong>: P<sub>L</sub> blijft op de gekozen waarde en I₂ = P<sub>L</sub>/V₂.</p><p class="tf-copy">Bij vaste frequentie (hier 50 Hz) en dezelfde kern schaalt de flux ongeveer met <strong>V₁/N₁</strong>. N₂ en de belasting bepalen in dit ideale model niet de fluxamplitude; ze veranderen wel de secundaire spanning of stroom. De pijlen zijn vertraagd en alleen kwalitatief.</p>${tfSimulatorMarkup()}
      ${tfNote('Grenzen van de simulatie', 'De kern, isolatie, verzadiging, temperatuur, frequentiegedrag en werkelijke verliezen worden niet berekend. De intensiteit van de fluxweergave is kwalitatief; V₁/N₁ is alleen een <em>relatieve</em> fluxmaat bij vaste 50 Hz en dezelfde kern. Dit is geen toestelkeuze of veiligheidsadvies.', true)}
    </section>${tfFinish()}`,

  () => `${tfIntro(5, 'Belasting & impedantie', 'Een transformator verandert niet alleen spanning en stroom. De belasting aan de secundaire zijde lijkt aan de primaire zijde een andere impedantie te hebben.')}
    <section class="panel"><h3 class="tf-section-heading">Impedantie schaalt met het kwadraat</h3>${tfFormula('Impedantie gezien aan de primaire zijde', 'Z<sub>in</sub> = (N₁ / N₂)² · Z<sub>L</sub>', 'Z<sub>L</sub> is de belastingimpedantie aan de secundaire zijde; Z<sub>in</sub> is de equivalente impedantie die de bron primair ziet. Dit is een ideale, AC- en frequentie-afhankelijke benadering.')}
      <div class="tf-example"><small>VOORBEELD / 10 : 1-VERHOUDING</small><strong>8 Ω aan secundair → 800 Ω gezien aan primair</strong><p>De verhouding is 10. Het kwadraat is 10² = 100. Dus Z<sub>in</sub> = 100 × 8 Ω = 800 Ω — niet 80 Ω.</p></div>
      <div class="tf-quick-check"><h4>Probeer zelf</h4><p>Een ideale transformator heeft N₁/N₂ = 5. Aan de secundaire zijde is Z<sub>L</sub> = 4 Ω. Welke equivalente impedantie ziet de primaire zijde?</p><label class="tf-eyebrow" for="tfQuickAnswer">JOUW ANTWOORD IN OHM</label><input type="number" id="tfQuickAnswer" min="0" step="1" inputmode="decimal" aria-label="Antwoord in ohm"><button type="button" class="tf-action" id="tfQuickCheck">Controleer</button><p class="tf-feedback" id="tfQuickFeedback" aria-live="polite"></p></div>
      ${tfNote('Niet elke belasting is een vaste weerstand', 'In deze module rekent de simulator met vast vermogen. Bij een vaste weerstand verandert het opgenomen vermogen mee met de secundaire spanning: P = V₂²/R. De belasting en het gekozen model bepalen dus welke grootheden constant blijven.')}
    </section>${tfFinish()}`,

  () => `${tfIntro(6, 'Ideaal model & echte transformator', 'Een ideale transformator helpt om de verhoudingen te begrijpen. Een echte transformator heeft verliezen, een maximale belasting en een toegelaten werkgebied.')}
    <section class="panel"><div class="tf-two-col"><article class="tf-card tf-card--core"><span class="tf-eyebrow">IDEAAL REKENMODEL</span><h4>Wat nemen we aan?</h4><p>Geen koperweerstand, geen lekflux, geen kernverlies en perfecte koppeling. Het rendement is daardoor 100% en bij nullast is de primaire stroom in dit model nul.</p></article><article class="tf-card tf-card--primary"><span class="tf-eyebrow">ECHTE TRANSFORMATOR</span><h4>Wat gebeurt er in werkelijkheid?</h4><p>Wikkelingsweerstand veroorzaakt warmteverlies (I²R). De kern heeft hysterese- en wervelstroomverliezen; een deel van de flux koppelt niet beide windingen. De nullaststroom is niet nul.</p></article></div>
      <h3 class="tf-section-heading">Let op de typeplaat en de eenheden</h3><table class="tf-equation-table"><thead><tr><th>Grootheid</th><th>Wat betekent ze?</th><th>Eenheid</th></tr></thead><tbody><tr><td>S = V · I</td><td>Schijnbaar vermogen dat samenhangt met spanning en stroom.</td><td>VA</td></tr><tr><td>P = V · I · cos φ</td><td>Actief vermogen bij sinusvormige spanning en stroom; de arbeidsfactor telt mee.</td><td>W</td></tr><tr><td>η = P<sub>uit</sub>/P<sub>in</sub></td><td>Rendement: welk deel van het opgenomen actieve vermogen nuttig wordt overgedragen.</td><td>%</td></tr><tr><td>f</td><td>De transformator verandert de frequentie niet. De kern en windingen zijn wel ontworpen voor een bepaald spannings- en frequentiegebied.</td><td>Hz</td></tr></tbody></table>
      <div class="tf-two-col"><article class="tf-card"><h4>Waarom VA en niet alleen W?</h4><p>De stroom verwarmt de windingen, ook als een deel van de stroom reactief is. Daarom staat de maximale schijnbare belasting vaak in VA op het typeplaatje. W is niet altijd gelijk aan VA.</p></article><article class="tf-card tf-card--secondary"><h4>Inschakelstroom</h4><p>Bij het inschakelen kan kortstondig een hoge stroom ontstaan, onder meer door het inschakelmoment en eventuele restflux. Beveiliging en inschakeling horen bij een passend ontwerp en de fabrikantgegevens.</p></article></div><div class="tf-example"><small>RENDEMENT IN DE PRAKTIJK</small><strong>Een echte transformator haalt nooit exact 100%</strong><p>Goed ontworpen 50/60-Hz-transformatoren kunnen, afhankelijk van type en belasting, grofweg 95–99% rendement halen. Dit is geen garantie of ontwerpwaarde: controleer altijd het typeplaatje en de datasheet.</p></div>
      ${tfNote('Veiligheid', 'Een transformator maakt spanning niet automatisch veilig. Ook een lage secundaire spanning kan bij hoge stroom, verkeerde aansluitingen of onvoldoende isolatie gevaarlijk zijn. Laat echte opstellingen beoordelen en uitvoeren volgens de school- en veiligheidsafspraken.', true)}
    </section>${tfFinish()}`,

  () => `${tfIntro(7, 'Veelvoorkomende fouten', 'Open elke kaart, lees eerst de denkfout en controleer dan hoe je de redenering herstelt.')}
    <section class="panel"><div class="tf-mistakes">
      <details class="tf-mistake"><summary>1. De windingverhouding omgekeerd invullen</summary><div class="tf-mistake-body">Voor <strong>V₂/V₁</strong> gebruik je <strong>N₂/N₁</strong>. De indices moeten in dezelfde volgorde staan. Noteer eerst welke winding primair en secundair is.</div></details>
      <details class="tf-mistake"><summary>2. Denken dat spanning én stroom tegelijk stijgen</summary><div class="tf-mistake-body">In een ideaal model blijft vermogen gelijk. Als de spanning groter wordt, wordt de stroom bij hetzelfde vermogen kleiner. De stroomverhouding is omgekeerd aan de spanningsverhouding.</div></details>
      <details class="tf-mistake"><summary>3. De impedantie lineair omzetten</summary><div class="tf-mistake-body">Impedantie schaalt met het <strong>kwadraat</strong> van de windingverhouding. Bij 10:1 is de factor 100, niet 10.</div></details>
      <details class="tf-mistake"><summary>4. Een gewone transformator op gelijkspanning zetten</summary><div class="tf-mistake-body">Na de inschakelovergang verandert de flux niet voortdurend meer. Er wordt dan geen blijvende secundaire spanning geïnduceerd; de primaire stroom kan gevaarlijk oplopen. Gebruik uitsluitend de spanning en voeding waarvoor het toestel bedoeld is.</div></details>
      <details class="tf-mistake"><summary>5. Denken dat een onbelaste transformator geen spanning heeft</summary><div class="tf-mistake-body">Een open secundaire winding kan nog steeds een geïnduceerde spanning hebben. Er loopt idealiter geen secundaire stroom. Een <em>echte</em> transformator trekt ook onbelast primaire magnetiseringsstroom en heeft kernverlies.</div></details>
      <details class="tf-mistake"><summary>6. De VA-waarde gelijkstellen aan het aantal watt</summary><div class="tf-mistake-body">VA is schijnbaar vermogen; W is actief vermogen. Bij een arbeidsfactor kleiner dan 1 kan de belasting voor hetzelfde aantal watt meer stroom en dus meer VA vragen. Respecteer het typeplaatje.</div></details>
      <details class="tf-mistake"><summary>7. Denken dat de transformator vermogen maakt</summary><div class="tf-mistake-body">Een ideale transformator ruilt spanning en stroom om; hij maakt geen energie. In een echte transformator is het nuttige uitgangsvermogen kleiner dan het opgenomen vermogen door verliezen.</div></details>
      <details class="tf-mistake"><summary>8. Vergeten dat frequentie en ontwerp bij elkaar horen</summary><div class="tf-mistake-body">Een transformator verandert de frequentie niet en is ontworpen voor een bepaald spannings- en frequentiegebied. Een verkeerde V/f-verhouding kan de kern overbelasten; gebruik geen toestel buiten de fabrikantgegevens.</div></details>
    </div>${tfNote('Een goede controle', 'Controleer na elke berekening de eenheden, de richting van de omzetting en of het vermogen logisch blijft.')}
    </section>${tfFinish()}`,

  () => `${tfIntro(8, 'Veelgestelde vragen', 'Korte antwoorden op vragen die vaak ontstaan bij het leren over transformatoren.')}
    <section class="panel"><div class="tf-faq-list">
      <details class="tf-faq"><summary>Hoe beïnvloedt het aantal windingen de uitgangsspanning?</summary><div class="tf-faq-body">De ideale verhouding is <strong>V₂/V₁ = N₂/N₁</strong>. Heeft de secundaire winding een tiende van het aantal primaire windingen, dan is de secundaire spanning een tiende van de primaire spanning.</div></details>
      <details class="tf-faq"><summary>Verandert een transformator het vermogen?</summary><div class="tf-faq-body">Een ideale transformator behoudt het vermogen: <strong>V₁I₁ = V₂I₂</strong>. Als de spanning omlaag gaat, kan de stroom omhoog. Een echte transformator verliest een deel van het opgenomen vermogen als warmte en kernverlies.</div></details>
      <details class="tf-faq"><summary>Waarom werkt een gewone transformator niet op vaste gelijkspanning?</summary><div class="tf-faq-body">Er is een <strong>veranderende magnetische flux</strong> nodig om secundaire spanning te induceren. Na de korte overgang is DC vrijwel constant; daardoor is er geen blijvende transformatorspanning en kan de primaire winding oververhitten.</div></details>
      <details class="tf-faq"><summary>Wat betekent impedantie die naar de primaire zijde wordt getransformeerd?</summary><div class="tf-faq-body">De ideale ingangsimpendantie is <strong>Z<sub>in</sub> = (N₁/N₂)² Z<sub>L</sub></strong>. Een 10:1-verhouding maakt een belasting van 8 Ω aan secundair gelijk aan 800 Ω gezien aan primair.</div></details>
      <details class="tf-faq"><summary>Verandert de frequentie door de transformator?</summary><div class="tf-faq-body">Nee. Een transformator verandert in normale werking de spannings- en stroomverhouding, niet de frequentie. Hij moet wel passen bij de opgegeven frequentie en spanning.</div></details>
      <details class="tf-faq"><summary>Loopt er stroom als de secundaire zijde open is?</summary><div class="tf-faq-body">In het ideale model is de secundaire stroom nul en is de primaire stroom ook nul. Een echte transformator neemt onbelast toch een kleine magnetiseringsstroom op en heeft kernverliezen.</div></details>
      <details class="tf-faq"><summary>Wat is inschakelstroom?</summary><div class="tf-faq-body">Dat is een korte stroompiek bij het inschakelen. De grootte hangt onder meer af van het inschakelmoment, de restflux en het transformatorontwerp. Het is een reden om de passende fabrikantgegevens en beveiliging te volgen.</div></details>
      <details class="tf-faq"><summary>Kan ik een hogere uitgangsspanning veilig aanraken als de stroom laag is?</summary><div class="tf-faq-body">Nee. Een transformator biedt geen automatische garantie op veilige aanraking. Behandel elke echte elektrische opstelling volgens de geldende veiligheidsregels en de instructies van de leerkracht.</div></details>
    </div>${tfNote('Kort samengevat', 'Een veranderende flux induceert spanning; de windingverhouding bepaalt de spanningsverhouding; stroom verandert omgekeerd; alleen het ideale model heeft exact 100% rendement.')}
    </section>${tfFinish()}`,

  () => `${tfIntro(9, 'Kennistest & samenvatting', 'Kies per vraag één antwoord en druk op “Controleer”. Bekijk na elke vraag de uitleg — fouten zijn een kans om je redenering bij te stellen.')}
    <section class="panel"><div id="tfQuiz" aria-live="polite"></div><div class="tf-summary-grid"><div class="tf-summary-item"><strong>Spanning:</strong> V₂/V₁ = N₂/N₁</div><div class="tf-summary-item"><strong>Stroom:</strong> I₂/I₁ = N₁/N₂</div><div class="tf-summary-item"><strong>Ideaal vermogen:</strong> V₁I₁ = V₂I₂</div><div class="tf-summary-item"><strong>Impedantie:</strong> Z<sub>in</sub> = (N₁/N₂)²Z<sub>L</sub></div></div>
      ${tfNote('Klaar?', 'Je kan nu het effect van de windingverhouding voorspellen, het ideale model met een simulator onderzoeken en veelvoorkomende misverstanden herkennen.')}
      <p class="tf-finish-note">De digitale simulator is alleen een didactisch ideaal model. Gebruik echte transformatoren uitsluitend volgens de typeplaat, fabrikantgegevens en begeleiding van je leerkracht.</p>
    </section>${tfFinish()}`
];

function tfSimulatorMarkup() {
  return `<div class="tf-sim-shell" id="tfSimulator">
    <div class="tf-sim-top">
      <div class="tf-sim-title-group"><span>VIRTUEEL LAB / IDEAAL MODEL</span><h3>De transformator in beweging</h3><p>Volg de flux door de kern en zie wat de windingverhouding doet.</p></div>
      <div class="tf-sim-actions"><button type="button" class="tf-fullscreen-button" id="tfFullscreen" aria-pressed="false" aria-label="Simulator op groot scherm weergeven"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M7 3H3v4M3 3l5 5M13 3h4v4m0-4-5 5M3 13v4h4m-4 0 5-5m9-1v4h-4m4 0-5-5"/></svg><span>Groot scherm</span></button><button type="button" class="tf-motion-button" id="tfMotion" aria-pressed="false">Animatie starten</button></div>
    </div>
    <div class="tf-sim-stage">
      <div class="tf-stage-meta"><span><i></i> WISSELSPANNING · 50 Hz</span><span>Flux vertraagd weergegeven · veeg horizontaal op mobiel</span></div>
      <div class="tf-sim-visual" id="tfDiagramViewport" role="region" tabindex="0" aria-label="Transformatorvisualisatie. Op smalle schermen kan je horizontaal door de tekening schuiven.">
        <svg id="tfDiagram" viewBox="0 0 1120 520" role="img" aria-labelledby="tfDiagramTitle tfDiagramDesc">
          <title id="tfDiagramTitle">Ideale transformator met primaire en secundaire windingen</title>
          <desc id="tfDiagramDesc">Een wisselspanningsbron voedt de koperen primaire winding. De veranderende flux loopt door de gelamelleerde kern en wekt spanning op in de turquoise secundaire winding. De windingen zijn elektrisch gescheiden.</desc>
          <defs>
            <linearGradient id="tfCoreGradient" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#718475"/><stop offset=".45" stop-color="#405548"/><stop offset="1" stop-color="#718274"/></linearGradient>
            <radialGradient id="tfFieldGlow"><stop offset="0" stop-color="#8fbd70" stop-opacity=".23"/><stop offset="1" stop-color="#8fbd70" stop-opacity="0"/></radialGradient>
            <linearGradient id="tfCopperGradient" x1="0" x2="1"><stop offset="0" stop-color="#ffd08a"/><stop offset=".42" stop-color="#ee985b"/><stop offset="1" stop-color="#a9533b"/></linearGradient>
            <linearGradient id="tfTealGradient" x1="0" x2="1"><stop offset="0" stop-color="#a2f2d1"/><stop offset=".5" stop-color="#58c2a5"/><stop offset="1" stop-color="#2e716d"/></linearGradient>
            <pattern id="tfGridPattern" width="32" height="32" patternUnits="userSpaceOnUse"><path d="M32 0H0V32" fill="none" stroke="#d8efda" stroke-opacity=".045" stroke-width="1"/></pattern>
            <filter id="tfSoftGlow" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="7"/></filter>
            <filter id="tfCoreShadow" x="-30%" y="-30%" width="160%" height="170%"><feDropShadow dx="0" dy="8" stdDeviation="11" flood-color="#000" flood-opacity=".42"/></filter>
            <marker id="tfArrow" markerWidth="10" markerHeight="10" refX="8" refY="5" orient="auto"><path d="M0 0 10 5 0 10z" fill="#ff8b72"/></marker>
          </defs>
          <rect width="1120" height="520" fill="url(#tfGridPattern)"/>
          <ellipse cx="560" cy="264" rx="390" ry="245" fill="url(#tfFieldGlow)"/>
          <text class="tf-core-kicker" x="560" y="58">GEDEELDE MAGNETISCHE KERN</text>
          <path class="tf-core" filter="url(#tfCoreShadow)" d="M390 82H730V438H390Z M480 155H640V365H480Z"/>
          <rect class="tf-core-inner" x="480" y="155" width="160" height="210" rx="4"/>
          <g class="tf-lamination" aria-hidden="true">
            <path d="M401 98H719 M401 110H719 M401 122H719 M401 134H719 M401 146H719 M401 374H719 M401 386H719 M401 398H719 M401 410H719 M401 422H719"/>
            <path d="M402 166V354 M414 166V354 M426 166V354 M438 166V354 M450 166V354 M462 166V354 M658 166V354 M670 166V354 M682 166V354 M694 166V354 M706 166V354 M718 166V354"/>
          </g>
          <path class="tf-core-highlight" d="M390 82H730V438H390Z M480 155H640V365H480Z"/>
          <path id="tfFluxTop" class="tf-flux" d="M465 120H655"/><path id="tfFluxRight" class="tf-flux tf-flux--side" d="M685 174V346"/><path id="tfFluxBottom" class="tf-flux" d="M655 400H465"/><path id="tfFluxLeft" class="tf-flux tf-flux--side" d="M435 346V174"/>
          <text class="tf-flux-label" x="560" y="242">Φ(t)</text>
          <text class="tf-svg-window-label" x="560" y="267">KERNFLUX</text>
          <text id="tfSvgRatio" class="tf-svg-ratio" x="560" y="309">N₁ / N₂ = 10,00</text>
          <path id="tfPrimaryWires" class="tf-wire tf-wire--primary" d="M158 258H245V226H388 M388 334H245V302H158"/>
          <path id="tfSecondaryWires" class="tf-wire tf-wire--secondary" d="M732 262H885V238 M885 322V298H732"/>
          <g class="tf-wire-nodes"><circle id="tfPrimaryNodeTop" cx="245" cy="226" r="5"/><circle id="tfPrimaryNodeBottom" cx="245" cy="334" r="5"/><circle cx="885" cy="238" r="4"/><circle cx="885" cy="322" r="4"/></g>
          <circle class="tf-source-circle" cx="120" cy="280" r="38"/><text class="tf-source-mark" x="120" y="292">~</text>
          <text class="tf-svg-kicker" x="120" y="210" text-anchor="middle">BRON</text>
          <text id="tfSvgV1" class="tf-svg-value tf-svg-value--primary" x="252" y="245" text-anchor="middle">V₁ = 230,00 V RMS</text>
          <text class="tf-svg-kicker" x="885" y="210" text-anchor="middle">BELASTING</text>
          <text id="tfSvgV2" class="tf-svg-value tf-svg-value--secondary" x="807" y="245" text-anchor="middle">V₂ = 23,00 V</text>
          <rect class="tf-load-box" x="866" y="238" width="38" height="84" rx="8"/><text class="tf-load-mark" x="885" y="280">R<tspan baseline-shift="sub" font-size="10">L</tspan></text>
          <g id="tfPrimaryHalo" class="tf-halo tf-halo--primary"></g><g id="tfSecondaryHalo" class="tf-halo tf-halo--secondary"></g>
          <g id="tfPrimaryCoil"></g><g id="tfSecondaryCoil"></g>
          <text class="tf-svg-coil-title tf-svg-coil-title--primary" x="435" y="180" text-anchor="middle">PRIMAIRE</text>
          <text class="tf-svg-coil-title tf-svg-coil-title--secondary" x="685" y="180" text-anchor="middle">SECUNDAIR</text>
          <text id="tfSvgN1" class="tf-svg-number" x="435" y="454" text-anchor="middle">N₁ · 1.000 windingen</text>
          <text id="tfSvgI1" class="tf-svg-current tf-svg-current--primary" x="435" y="474" text-anchor="middle">I₁ · 43,48 mA</text>
          <text id="tfSvgN2" class="tf-svg-number" x="685" y="454" text-anchor="middle">N₂ · 100 windingen</text>
          <text id="tfSvgI2" class="tf-svg-current tf-svg-current--secondary" x="685" y="474" text-anchor="middle">I₂ · 434,78 mA</text>
          <text id="tfSvgStep" class="tf-svg-step" x="560" y="504" text-anchor="middle">STAP OMLAAG · ELEKTRISCH GESCHEIDEN</text>
        </svg>
      </div>
      <div class="tf-stage-legend"><span><i class="tf-legend-dot tf-legend-dot--flux"></i> Flux keert elke halve periode om</span><span><i class="tf-legend-dot tf-legend-dot--primary"></i> Primaire stroom</span><span><i class="tf-legend-dot tf-legend-dot--secondary"></i> Secundaire stroom</span><span class="tf-stage-legend-note">Lussen zijn schematisch, niet één-op-één op schaal.</span></div>
    </div>
    <section class="tf-controls-zone" aria-labelledby="tfControlsTitle">
      <div class="tf-controls-head"><div><span class="tf-section-kicker">BEDIENING</span><h4 id="tfControlsTitle">Verander één grootheid per keer</h4><p>Voorspel eerst de uitkomst. Kijk daarna hoe de verhouding en het bedrijfspunt veranderen.</p></div>
        <div class="tf-presets" role="group" aria-label="Kies een voorbeeldinstelling"><button class="tf-preset" type="button" data-tf-preset="down" aria-pressed="true">10 : 1 · omlaag</button><button class="tf-preset" type="button" data-tf-preset="up" aria-pressed="false">1 : 10 · omhoog</button><button class="tf-preset" type="button" data-tf-preset="equal" aria-pressed="false">1 : 1</button><button class="tf-preset" type="button" data-tf-preset="noLoad" aria-pressed="false">Nullast</button></div>
      </div>
      <div class="tf-control-grid">
        <div class="tf-control"><label for="tfN1">Primaire windingen <b>N₁</b></label><output id="tfN1Out" for="tfN1">1.000</output><input id="tfN1" type="range" min="100" max="2000" step="50" value="1000" aria-describedby="tfN1Hint"><span class="tf-control-hint" id="tfN1Hint">100–2.000 windingen</span></div>
        <div class="tf-control"><label for="tfN2">Secundaire windingen <b>N₂</b></label><output id="tfN2Out" for="tfN2">100</output><input id="tfN2" type="range" min="50" max="2000" step="50" value="100" aria-describedby="tfN2Hint"><span class="tf-control-hint" id="tfN2Hint">50–2.000 windingen</span></div>
        <div class="tf-control"><label for="tfV1">Primaire spanning <b>V₁ · RMS</b></label><output id="tfV1Out" for="tfV1">230 V</output><input id="tfV1" type="range" min="10" max="400" step="1" value="230" aria-describedby="tfV1Hint"><span class="tf-control-hint" id="tfV1Hint">10–400 V wisselspanning · 50 Hz</span></div>
        <div class="tf-control"><label for="tfPower">Belastingsvermogen <b>P<sub>L</sub></b></label><output id="tfPowerOut" for="tfPower">10 W</output><input id="tfPower" type="range" min="0" max="100" step="1" value="10" aria-describedby="tfPowerHint"><span class="tf-control-hint" id="tfPowerHint">0 W = nullast in het ideale model</span></div>
      </div>
      <p class="tf-model-assumption"><strong>Lastmodel:</strong> het ingestelde vermogen blijft constant; I₂ = P<sub>L</sub>/V₂ en de equivalente R<sub>L</sub> verandert mee. De berekening neemt een zuiver ohmse belasting aan (cos φ = 1).</p>
    </section>
    <section class="tf-results-zone" aria-labelledby="tfResultsTitle">
      <div class="tf-results-heading"><div><span class="tf-section-kicker">LIVE UITKOMST</span><h4 id="tfResultsTitle">Wat gebeurt er in dit bedrijfspunt?</h4></div><span id="tfDirection" class="tf-direction-badge">STAP OMLAAG</span></div>
      <div class="tf-output-columns">
        <section class="tf-output-panel tf-output-panel--primary" aria-labelledby="tfPrimaryResultsHeading">
          <div class="tf-output-heading"><span class="tf-output-icon tf-output-icon--primary" aria-hidden="true">01</span><div><h5 id="tfPrimaryResultsHeading">Primaire zijde</h5><p>Ingang · bronzijde</p></div><span class="tf-output-side-tag tf-output-side-tag--primary">PRIMAIR</span></div>
          <div class="tf-result-grid">
            <div class="tf-result tf-result--primary"><span>SPANNING</span><strong id="tfV1Result">230,00 V</strong><small>V₁</small></div>
            <div class="tf-result tf-result--primary"><span>STROOM</span><strong id="tfI1Result">43,48 mA</strong><small>I₁</small></div>
            <div class="tf-result"><span>VERMOGEN IN</span><strong id="tfP1Result">10,00 W</strong><small>P₁</small></div>
            <div class="tf-result"><span>PRIMAIR GEZIEN</span><strong id="tfZInResult">5,29 kΩ</strong><small>Z<sub>in</sub></small></div>
          </div>
        </section>
        <section class="tf-output-panel tf-output-panel--secondary" aria-labelledby="tfSecondaryResultsHeading">
          <div class="tf-output-heading"><span class="tf-output-icon tf-output-icon--secondary" aria-hidden="true">02</span><div><h5 id="tfSecondaryResultsHeading">Secundaire zijde</h5><p>Uitgang · belastingzijde</p></div><span class="tf-output-side-tag tf-output-side-tag--secondary">SECUNDAIR</span></div>
          <div class="tf-result-grid">
            <div class="tf-result tf-result--secondary"><span>SPANNING</span><strong id="tfV2Result">23,00 V</strong><small>V₂</small></div>
            <div class="tf-result tf-result--secondary"><span>STROOM</span><strong id="tfI2Result">434,78 mA</strong><small>I₂</small></div>
            <div class="tf-result"><span>VERMOGEN UIT</span><strong id="tfP2Result">10,00 W</strong><small>P₂</small></div>
            <div class="tf-result"><span>EQUIVALENTE BELASTING</span><strong id="tfRLoadResult">52,90 Ω</strong><small>R<sub>L</sub></small></div>
          </div>
        </section>
      </div>
      <div class="tf-shared-strip">
        <div class="tf-shared-heading"><span class="tf-section-kicker">GEMEENSCHAPPELIJK</span><h5>Verhouding & flux</h5><p>Grootheden die beide zijden met elkaar verbinden.</p></div>
        <div class="tf-shared-grid">
          <div class="tf-result tf-result--shared"><span>WINDINGVERHOUDING</span><strong id="tfRatioResult">10,00</strong><small>N₁ / N₂</small></div>
          <div class="tf-result tf-result--shared"><span>RELATIEVE FLUXMAAT</span><strong id="tfFluxResult">0,230 V/winding</strong><small>V₁ / N₁</small></div>
        </div>
      </div>
      <div class="tf-sim-bottom-grid"><div class="tf-derivation"><b>ZO KOM JE AAN DE UITKOMST</b><p id="tfDeriveV2"></p><p id="tfDeriveI2"></p><p id="tfDeriveI1"></p><p id="tfDerivePower"></p></div><p class="tf-sim-warning" id="tfLoadWarning" aria-live="polite"><strong>Modelgrens.</strong> Kernverzadiging, draadweerstand, lekflux, temperatuur en verliezen worden niet doorgerekend. V₁/N₁ is alleen een relatieve fluxmaat bij dezelfde kern en vaste 50 Hz. Geen toestelkeuze of veiligheidsadvies.</p></div>
    </section>
  </div>`;
}
function tfFormatNumber(value, digits = 2) {
  return Number(value).toLocaleString('nl-BE', { minimumFractionDigits: digits, maximumFractionDigits: digits });
}
function tfFormatTurns(value) {
  return Math.round(value).toLocaleString('nl-BE');
}
function tfFormatVoltage(value) {
  if (value > 0 && value < 1) return `${tfFormatNumber(value * 1000, value < 0.1 ? 2 : 1)} mV`;
  if (value >= 1000) return `${tfFormatNumber(value / 1000)} kV`;
  return `${tfFormatNumber(value)} V`;
}
function tfFormatCurrent(value) {
  if (value === 0) return '0,00 A';
  if (value < 0.001) return `${tfFormatNumber(value * 1e6, 2)} µA`;
  if (value < 1) return `${tfFormatNumber(value * 1000, 2)} mA`;
  if (value >= 1000) return `${tfFormatNumber(value / 1000)} kA`;
  return `${tfFormatNumber(value)} A`;
}
function tfFormatPower(value) {
  if (value >= 1000) return `${tfFormatNumber(value / 1000)} kW`;
  return `${tfFormatNumber(value)} W`;
}
function tfFormatResistance(value) {
  if (value === null || !Number.isFinite(value)) return '—';
  if (value >= 1000) return `${tfFormatNumber(value / 1000)} kΩ`;
  if (value > 0 && value < 1) return `${tfFormatNumber(value * 1000)} mΩ`;
  return `${tfFormatNumber(value)} Ω`;
}
function tfNice(value) {
  return Number(value).toLocaleString('nl-BE', { maximumFractionDigits: 3 });
}
function tfCoilYBounds(count) {
  const spacing = 12;
  const centerY = 280;
  const top = centerY - ((count - 1) * spacing) / 2;
  return { top, bottom: top + (count - 1) * spacing, spacing };
}
function tfCoilTurns(count, centerX, colorClass) {
  const { top, spacing } = tfCoilYBounds(count);
  return Array.from({ length: count }, (_, index) => `<ellipse class="tf-turn ${colorClass}" cx="${centerX}" cy="${(top + index * spacing).toFixed(1)}" rx="45" ry="9"/>`).join('');
}
function tfSymbolicTurns(n1, n2) {
  const ratio = Math.max(n1, n2) / Math.min(n1, n2);
  const larger = Math.min(12, 7 + Math.floor(Math.log2(ratio)));
  const smaller = Math.max(4, Math.round(larger / Math.sqrt(ratio)));
  return n1 >= n2 ? { primary: larger, secondary: smaller } : { primary: smaller, secondary: larger };
}
function tfSetSvgPath(id, d) {
  const path = tf$(`#${id}`);
  if (path) path.setAttribute('d', d);
}
function tfSetFluxVisual(wave, state) {
  const forward = wave >= 0;
  tfSetSvgPath('tfFluxTop', forward ? 'M465 120H655' : 'M655 120H465');
  tfSetSvgPath('tfFluxRight', forward ? 'M685 174V346' : 'M685 346V174');
  tfSetSvgPath('tfFluxBottom', forward ? 'M655 400H465' : 'M465 400H655');
  tfSetSvgPath('tfFluxLeft', forward ? 'M435 346V174' : 'M435 174V346');
  const baseline = 230 / 1000;
  const relative = Math.min(1, Math.sqrt(state.fluxPerTurn / baseline));
  const opacity = (0.12 + 0.76 * relative * Math.abs(wave)).toFixed(2);
  tf$$('.tf-flux').forEach(path => path.style.opacity = opacity);
  const maxCurrent = Math.max(state.i1, state.i2, 1e-12);
  const instant = Math.abs(wave);
  const pOpacity = state.i1 === 0 ? 0.08 : 0.12 + 0.78 * (state.i1 / maxCurrent) * instant;
  const sOpacity = state.i2 === 0 ? 0.08 : 0.12 + 0.78 * (state.i2 / maxCurrent) * instant;
  const primary = tf$('#tfPrimaryHalo');
  const secondary = tf$('#tfSecondaryHalo');
  if (primary) primary.style.opacity = pOpacity.toFixed(2);
  if (secondary) secondary.style.opacity = sOpacity.toFixed(2);
}
function tfStopAnimation() {
  tfAnimationPlaying = false;
  if (tfAnimationFrame !== null) cancelAnimationFrame(tfAnimationFrame);
  tfAnimationFrame = null;
}
function tfStartAnimation() {
  const button = tf$('#tfMotion');
  if (!button || tfAnimationPlaying) return;
  tfAnimationPlaying = true;
  button.textContent = 'Animatie pauzeren';
  button.setAttribute('aria-pressed', 'true');
  const animate = timestamp => {
    if (!tfAnimationPlaying || !tf$('#tfSimulator')) return;
    const state = tfCurrentSimulatorState;
    if (state) tfSetFluxVisual(Math.sin(timestamp * 0.0018), state);
    tfAnimationFrame = requestAnimationFrame(animate);
  };
  tfAnimationFrame = requestAnimationFrame(animate);
}
let tfCurrentSimulatorState = null;
function tfPauseAnimation() {
  tfStopAnimation();
  const button = tf$('#tfMotion');
  if (button) {
    button.textContent = 'Animatie hervatten';
    button.setAttribute('aria-pressed', 'false');
  }
}
function tfSyncFullscreenButton() {
  const host = tf$('#tfSimulator');
  const button = tf$('#tfFullscreen');
  if (!button) return;
  const active = Boolean(host && (document.fullscreenElement === host || host.classList.contains('tf-sim-expanded')));
  const label = active ? 'Scherm sluiten' : 'Groot scherm';
  const text = tf$('span', button);
  if (text) text.textContent = label;
  button.setAttribute('aria-pressed', String(active));
  button.setAttribute('aria-label', active ? 'Groot-schermweergave sluiten' : 'Simulator op groot scherm weergeven');
}
function tfSetFullscreenFallback(open) {
  const host = tf$('#tfSimulator');
  if (!host) return;
  host.classList.toggle('tf-sim-expanded', open);
  document.body.classList.toggle('tf-sim-expanded', open);
  tfSyncFullscreenButton();
}
async function tfToggleFullscreen() {
  const host = tf$('#tfSimulator');
  if (!host) return;
  if (document.fullscreenElement === host) {
    if (document.exitFullscreen) await document.exitFullscreen();
    return;
  }
  if (host.classList.contains('tf-sim-expanded')) {
    tfSetFullscreenFallback(false);
    return;
  }
  if (host.requestFullscreen && document.fullscreenEnabled !== false) {
    try {
      await host.requestFullscreen();
      return;
    } catch (error) {
      // Fall back to a viewport-filling presentation if the browser blocks fullscreen.
    }
  }
  tfSetFullscreenFallback(true);
}
function tfUpdateCoils(state) {
  const groups = tfSymbolicTurns(state.n1, state.n2);
  const primaryHalo = tf$('#tfPrimaryHalo');
  const secondaryHalo = tf$('#tfSecondaryHalo');
  const primaryCoil = tf$('#tfPrimaryCoil');
  const secondaryCoil = tf$('#tfSecondaryCoil');
  const primaryBounds = tfCoilYBounds(groups.primary);
  const secondaryBounds = tfCoilYBounds(groups.secondary);
  if (primaryHalo) primaryHalo.innerHTML = tfCoilTurns(groups.primary, 435, 'tf-halo--primary');
  if (secondaryHalo) secondaryHalo.innerHTML = tfCoilTurns(groups.secondary, 685, 'tf-halo--secondary');
  if (primaryCoil) primaryCoil.innerHTML = tfCoilTurns(groups.primary, 435, 'tf-turn--primary');
  if (secondaryCoil) secondaryCoil.innerHTML = tfCoilTurns(groups.secondary, 685, 'tf-turn--secondary');
  tfSetSvgPath('tfPrimaryWires', `M158 258H245V${primaryBounds.top.toFixed(1)}H388 M388 ${primaryBounds.bottom.toFixed(1)}H245V302H158`);
  tfSetSvgPath('tfSecondaryWires', `M732 ${secondaryBounds.top.toFixed(1)}H885V238 M885 322V${secondaryBounds.bottom.toFixed(1)}H732`);
  tf$('#tfPrimaryNodeTop').setAttribute('cy', primaryBounds.top.toFixed(1));
  tf$('#tfPrimaryNodeBottom').setAttribute('cy', primaryBounds.bottom.toFixed(1));
  tf$('#tfSvgN1').textContent = `N₁ · ${tfFormatTurns(state.n1)} windingen`;
  tf$('#tfSvgN2').textContent = `N₂ · ${tfFormatTurns(state.n2)} windingen`;
  tf$('#tfSvgV1').textContent = `V₁ = ${tfFormatVoltage(state.v1)} RMS`;
  tf$('#tfSvgV2').textContent = `V₂ = ${tfFormatVoltage(state.v2)}`;
  tf$('#tfSvgI1').textContent = `I₁ · ${tfFormatCurrent(state.i1)}`;
  tf$('#tfSvgI2').textContent = `I₂ · ${tfFormatCurrent(state.i2)}`;
  tf$('#tfSvgRatio').textContent = `N₁ / N₂ = ${tfFormatNumber(state.turnsRatio)}`;
  const direction = state.direction === 'step-up' ? 'STAP OMHOOG' : state.direction === 'step-down' ? 'STAP OMLAAG' : '1 : 1';
  const directionBadge = tf$('#tfDirection');
  directionBadge.textContent = direction;
  directionBadge.classList.toggle('tf-direction-badge--up', state.direction === 'step-up');
  directionBadge.classList.toggle('tf-direction-badge--down', state.direction === 'step-down');
  tf$('#tfSvgStep').textContent = `${direction} · ELEKTRISCH GESCHEIDEN`;
  const presetValues = {
    down: { tfN1: 1000, tfN2: 100, tfV1: 230, tfPower: 10 },
    up: { tfN1: 100, tfN2: 1000, tfV1: 24, tfPower: 10 },
    equal: { tfN1: 500, tfN2: 500, tfV1: 24, tfPower: 10 },
    noLoad: { tfN1: 1000, tfN2: 100, tfV1: 230, tfPower: 0 }
  };
  tf$$('[data-tf-preset]').forEach(button => {
    const values = presetValues[button.dataset.tfPreset];
    const selected = Boolean(values) && Object.entries(values).every(([id, value]) => Number(tf$(`#${id}`).value) === value);
    button.setAttribute('aria-pressed', String(selected));
  });
}
function tfUpdateSimulator() {
  const host = tf$('#tfSimulator');
  if (!host || !window.TSMTransformerMath) return;
  const n1 = Number(tf$('#tfN1').value);
  const n2 = Number(tf$('#tfN2').value);
  const v1 = Number(tf$('#tfV1').value);
  const pLoad = Number(tf$('#tfPower').value);
  const state = window.TSMTransformerMath.calculateIdealTransformer({ n1, n2, v1, pLoad });
  tfCurrentSimulatorState = state;
  tf$('#tfN1Out').textContent = tfFormatTurns(n1);
  tf$('#tfN2Out').textContent = tfFormatTurns(n2);
  tf$('#tfV1Out').textContent = `${tfFormatNumber(v1)} V`;
  tf$('#tfPowerOut').textContent = `${tfFormatNumber(pLoad, 0)} W`;
  tf$('#tfV1Result').textContent = tfFormatVoltage(state.v1);
  tf$('#tfV2Result').textContent = tfFormatVoltage(state.v2);
  tf$('#tfI1Result').textContent = tfFormatCurrent(state.i1);
  tf$('#tfI2Result').textContent = tfFormatCurrent(state.i2);
  tf$('#tfP1Result').textContent = tfFormatPower(state.pIn);
  tf$('#tfP2Result').textContent = tfFormatPower(state.pOut);
  tf$('#tfRatioResult').textContent = tfFormatNumber(state.turnsRatio);
  tf$('#tfFluxResult').textContent = `${tfFormatNumber(state.fluxPerTurn, state.fluxPerTurn < 0.1 ? 3 : 2)} V/winding`;
  tf$('#tfRLoadResult').textContent = tfFormatResistance(state.rLoad);
  tf$('#tfZInResult').textContent = tfFormatResistance(state.zIn);
  tfUpdateCoils(state);
  const n1Text = tfFormatTurns(n1);
  const n2Text = tfFormatTurns(n2);
  const powerText = tfFormatPower(pLoad);
  tf$('#tfDeriveV2').textContent = `V₂ = V₁ × (N₂/N₁) = ${tfFormatNumber(v1)} × (${n2Text}/${n1Text}) = ${tfFormatVoltage(state.v2)}`;
  tf$('#tfDeriveI2').textContent = pLoad === 0 ? 'I₂ = 0 A bij nullast in het ideale model.' : `I₂ = Pᴸ/V₂ = ${powerText}/${tfFormatNumber(state.v2)} V = ${tfFormatCurrent(state.i2)}`;
  tf$('#tfDeriveI1').textContent = pLoad === 0 ? 'I₁ = 0 A bij nullast in het ideale model.' : `I₁ = I₂ × (N₂/N₁) = ${tfFormatCurrent(state.i2)} × (${n2Text}/${n1Text}) = ${tfFormatCurrent(state.i1)}`;
  tf$('#tfDerivePower').textContent = `Controle: P₁ = ${tfFormatVoltage(state.v1)} × ${tfFormatCurrent(state.i1)} ≈ ${tfFormatPower(state.pIn)}; P₂ = ${tfFormatVoltage(state.v2)} × ${tfFormatCurrent(state.i2)} ≈ ${tfFormatPower(state.pOut)}.`;
  tfSetFluxVisual(0.65, state);
}
function tfInitSimulator() {
  const host = tf$('#tfSimulator');
  if (!host) return;
  tfStopAnimation();
  const controls = ['tfN1', 'tfN2', 'tfV1', 'tfPower'].map(id => tf$(`#${id}`));
  controls.forEach(input => input.addEventListener('input', tfUpdateSimulator));
  const presets = {
    down: { tfN1: 1000, tfN2: 100, tfV1: 230, tfPower: 10 },
    up: { tfN1: 100, tfN2: 1000, tfV1: 24, tfPower: 10 },
    equal: { tfN1: 500, tfN2: 500, tfV1: 24, tfPower: 10 },
    noLoad: { tfN1: 1000, tfN2: 100, tfV1: 230, tfPower: 0 }
  };
  tf$$('[data-tf-preset]', host).forEach(button => button.addEventListener('click', () => {
    const values = presets[button.dataset.tfPreset];
    if (!values) return;
    Object.entries(values).forEach(([id, value]) => { tf$(`#${id}`).value = value; });
    tfUpdateSimulator();
  }));
  tf$('#tfMotion').addEventListener('click', () => tfAnimationPlaying ? tfPauseAnimation() : tfStartAnimation());
  tf$('#tfFullscreen').addEventListener('click', tfToggleFullscreen);
  tfSyncFullscreenButton();
  tfUpdateSimulator();
  const motionButton = tf$('#tfMotion');
  if (tfAnimationReduced) {
    motionButton.textContent = 'Animatie starten';
    motionButton.setAttribute('aria-pressed', 'false');
  } else {
    tfStartAnimation();
  }
}

function tfInitQuickCheck() {
  const button = tf$('#tfQuickCheck');
  if (!button) return;
  button.addEventListener('click', () => {
    const value = Number(tf$('#tfQuickAnswer').value);
    const feedback = tf$('#tfQuickFeedback');
    feedback.classList.remove('good', 'bad');
    if (!Number.isFinite(value)) {
      feedback.textContent = 'Vul eerst een getal in.';
      feedback.classList.add('bad');
      return;
    }
    if (Math.abs(value - 100) < 0.001) {
      feedback.textContent = 'Juist: 5² × 4 Ω = 25 × 4 Ω = 100 Ω.';
      feedback.classList.add('good');
    } else {
      feedback.textContent = 'Nog niet. Kwadrateer eerst de verhouding 5 en vermenigvuldig daarna met 4 Ω.';
      feedback.classList.add('bad');
    }
  });
  tf$('#tfQuickAnswer').addEventListener('keydown', event => {
    if (event.key === 'Enter') { event.preventDefault(); button.click(); }
  });
}

const tfQuiz = [
  { q: '1. N₁ = 800, N₂ = 200 en V₁ = 230 V. Wat is de ideale secundaire spanning?', options: ['57,5 V', '920 V', '4,0 V', '230 V'], answer: 0, why: 'V₂ = V₁ × N₂/N₁ = 230 × 200/800 = 57,5 V.' },
  { q: '2. Een ideaal model levert 23 V aan een resistieve last van 10 W. Hoe groot is I₂ ongeveer?', options: ['43,5 mA', '435 mA', '2,3 A', '10 A'], answer: 1, why: 'I₂ = P/V₂ = 10/23 ≈ 0,435 A = 435 mA.' },
  { q: '3. Als N₂ twee keer zo groot wordt als N₁, wat gebeurt er ideaal met V₂?', options: ['V₂ wordt de helft van V₁.', 'V₂ blijft gelijk aan V₁.', 'V₂ wordt twee keer V₁.', 'De frequentie verdubbelt.'], answer: 2, why: 'V₂/V₁ = N₂/N₁ = 2. De transformator verandert de frequentie niet.' },
  { q: '4. N₁/N₂ = 10 en Zᴸ = 8 Ω. Welke impedantie ziet primair?', options: ['80 Ω', '800 Ω', '18 Ω', '0,8 Ω'], answer: 1, why: 'Zᵢₙ = (10)² × 8 Ω = 100 × 8 Ω = 800 Ω.' },
  { q: '5. Wat gebeurt er na de inschakelovergang bij constante DC op de primaire zijde?', options: ['De secundaire frequentie wordt nul, maar een hoge AC-spanning blijft.', 'De flux blijft vrijwel constant: er is geen blijvende inductiespanning en de primaire winding kan oververhitten.', 'De transformator verdubbelt automatisch het vermogen.', 'De secundaire spanning verandert in wisselspanning.'], answer: 1, why: 'Transformatiewerking vraagt veranderende flux. Vaste DC veroorzaakt na de overgang geen blijvende geïnduceerde secundaire spanning.' }
];
function tfInitQuiz() {
  const host = tf$('#tfQuiz');
  if (!host) return;
  host.innerHTML = tfQuiz.map((item, questionIndex) => `<article class="tf-quiz-question" data-tf-question="${questionIndex}"><h4>${item.q}</h4><div class="tf-quiz-options" role="group" aria-label="Antwoorden bij vraag ${questionIndex + 1}">${item.options.map((option, optionIndex) => `<button class="tf-quiz-option ${tfQuizAnswers[questionIndex] === optionIndex ? 'selected' : ''}" type="button" data-tf-choice="${optionIndex}" aria-pressed="${tfQuizAnswers[questionIndex] === optionIndex}">${option}</button>`).join('')}</div><div class="tf-quiz-actions"><button class="tf-action" type="button" data-tf-check>Controleer</button><span class="tf-quiz-result ${tfQuizChecked[questionIndex] ? (tfQuizAnswers[questionIndex] === item.answer ? 'good' : 'bad') : ''}" data-tf-result aria-live="polite">${tfQuizChecked[questionIndex] ? (tfQuizAnswers[questionIndex] === item.answer ? `Juist. ${item.why}` : `Niet juist. ${item.why}`) : ''}</span></div></article>`).join('') + '<p class="tf-quiz-result" id="tfQuizScore" aria-live="polite"></p>';
  tf$$('[data-tf-question]', host).forEach(question => {
    const index = Number(question.dataset.tfQuestion);
    tf$$('[data-tf-choice]', question).forEach(button => button.addEventListener('click', () => {
      tfQuizAnswers[index] = Number(button.dataset.tfChoice);
      delete tfQuizChecked[index];
      tf$$('[data-tf-choice]', question).forEach(choice => {
        const selected = Number(choice.dataset.tfChoice) === tfQuizAnswers[index];
        choice.classList.toggle('selected', selected);
        choice.setAttribute('aria-pressed', String(selected));
      });
      tf$('[data-tf-result]', question).textContent = '';
      tf$('[data-tf-result]', question).classList.remove('good', 'bad');
      tfUpdateQuizScore();
    }));
    tf$('[data-tf-check]', question).addEventListener('click', () => {
      const result = tf$('[data-tf-result]', question);
      result.classList.remove('good', 'bad');
      if (!Object.prototype.hasOwnProperty.call(tfQuizAnswers, index)) {
        result.textContent = 'Kies eerst een antwoord.';
        result.classList.add('bad');
        return;
      }
      tfQuizChecked[index] = true;
      const correct = tfQuizAnswers[index] === tfQuiz[index].answer;
      result.textContent = `${correct ? 'Juist.' : 'Niet juist.'} ${tfQuiz[index].why}`;
      result.classList.add(correct ? 'good' : 'bad');
      tfUpdateQuizScore();
    });
  });
  tfUpdateQuizScore();
}
function tfUpdateQuizScore() {
  const score = tf$('#tfQuizScore');
  if (!score) return;
  const checked = Object.keys(tfQuizChecked).length;
  if (!checked) { score.textContent = 'Je hebt nog geen antwoorden gecontroleerd.'; return; }
  const correct = Object.keys(tfQuizChecked).filter(index => tfQuizAnswers[index] === tfQuiz[Number(index)].answer).length;
  score.textContent = `${correct} juist van ${checked} gecontroleerde vraag${checked === 1 ? '' : 'en'}.`;
}

function tfPersistProgress() {
  try { localStorage.setItem(TF_PROGRESS_KEY, JSON.stringify(tfDone)); return true; }
  catch (error) { alert('De voortgang kon niet worden bewaard. Controleer of lokale opslag in je browser is toegestaan.'); return false; }
}
function tfUpdateProgress() {
  const count = TF_CHAPTERS.filter((_, index) => tfDone[index]).length;
  const percent = Math.round((count / TF_N) * 100);
  tf$('#sideCount').textContent = `${count} / ${TF_N}`;
  tf$('#rightCount').textContent = `${percent}%`;
  tf$('#sideBar').style.width = `${percent}%`;
  tf$('#rightBar').style.width = `${percent}%`;
}
function tfRender() {
  tfStopAnimation();
  document.title = `${TF_CHAPTERS[tfPage]} · De ideale transformator | TSmartLabs`;
  tf$('#lessonNav').innerHTML = TF_CHAPTERS.map((title, index) => `<button type="button" class="${index === tfPage ? 'active' : ''}" data-chapter="${index}" ${index === tfPage ? 'aria-current="step"' : ''}><span class="number">${String(index + 1).padStart(2, '0')}</span><span>${title}</span><span class="navcheck">${tfDone[index] ? '✓' : ''}</span></button>`).join('');
  tf$('#lessonContent').innerHTML = tfPages[tfPage]();
  const lessonLayout = tf$('.lesson-layout');
  if (lessonLayout) lessonLayout.classList.toggle('series-mode', tfPage === 4);
  tfUpdateProgress();
  tf$('#finishChapter').addEventListener('change', event => {
    const previous = tfDone[tfPage];
    tfDone[tfPage] = event.target.checked;
    if (!tfPersistProgress()) { tfDone[tfPage] = previous; event.target.checked = Boolean(previous); return; }
    const mark = tf$(`#lessonNav button[data-chapter="${tfPage}"] .navcheck`);
    if (mark) mark.textContent = tfDone[tfPage] ? '✓' : '';
    tfUpdateProgress();
  });
  tf$('#prev').disabled = tfPage === 0;
  tf$('#next').textContent = tfPage === TF_N - 1 ? 'Terug naar dashboard →' : 'Volgend onderdeel →';
  if (tfPage === 4) tfInitSimulator();
  if (tfPage === 5) tfInitQuickCheck();
  if (tfPage === 9) tfInitQuiz();
}
function tfGo(index) {
  if (index < 0 || index >= TF_N) return;
  tfPage = index;
  tfRender();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

tf$('#lessonNav').addEventListener('click', event => {
  const button = event.target.closest('[data-chapter]');
  if (button) tfGo(Number(button.dataset.chapter));
});
tf$('#lessonContent').addEventListener('click', event => {
  const button = event.target.closest('[data-go]');
  if (button) tfGo(Number(button.dataset.go));
});
tf$('#prev').addEventListener('click', () => tfGo(tfPage - 1));
tf$('#next').addEventListener('click', () => {
  if (tfPage === TF_N - 1) window.location.href = tf$('.back').getAttribute('href');
  else tfGo(tfPage + 1);
});
tf$('#menuBtn').addEventListener('click', () => tf$('#sidebar').classList.toggle('open'));
document.addEventListener('click', event => {
  if (window.innerWidth <= 800 && !event.target.closest('#sidebar') && !event.target.closest('#menuBtn')) tf$('#sidebar').classList.remove('open');
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden && tfAnimationPlaying) tfPauseAnimation();
});
document.addEventListener('fullscreenchange', tfSyncFullscreenButton);
document.addEventListener('keydown', event => {
  const host = tf$('#tfSimulator');
  if (event.key === 'Escape' && host && host.classList.contains('tf-sim-expanded')) tfSetFullscreenFallback(false);
});
window.addEventListener('beforeunload', tfStopAnimation);
tfRender();
