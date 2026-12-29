/* Module 07 · verdieping RLC-ketens. Loaded before wisselstroom.js so its page and simulators are available to the chapter renderer. */
function rlcControlMarkup(prefix, suffix, label, min, max, step, value, unit) {
  const id = `rlc${prefix}${suffix}`;
  return `<label class="ac-rlc-control" for="${id}"><span>${label}</span><input id="${id}" type="range" min="${min}" max="${max}" step="${step}" value="${value}" aria-label="${label}"><output id="${id}Value" for="${id}">${value} ${unit}</output></label>`;
}

function rlcSimulationMarkup(kind) {
  const series = kind === 'series';
  const prefix = series ? 'S' : 'P';
  const heading = series ? 'Simulatie 1 · serie-RLC' : 'Simulatie 2 · parallel-RLC';
  const description = series
    ? 'In serie loopt dezelfde stroom door R, L en C. Pas de bronfrequentie aan en volg hoe de stroom, de deelspanningen en de fase veranderen.'
    : 'In parallel staat dezelfde spanning over elke tak. De takstromen tellen als fasoren op; verander de frequentie en bekijk de totale bronstroom.';
  const rValue = series ? 20 : 100;
  return `<section class="ac-rlc-sim" id="rlc${prefix}Sim" data-rlc-kind="${kind}" aria-labelledby="rlc${prefix}Title">
    <header class="ac-rlc-sim-head"><span>INTERACTIEVE SIMULATIE</span><h3 id="rlc${prefix}Title">${heading}</h3><p>${description}</p></header>
    <div class="ac-rlc-controls" role="group" aria-label="Instellingen van de ${series ? 'serie-' : 'parallel-'}RLC-simulatie">
      ${rlcControlMarkup(prefix, 'R', 'R · weerstand', 5, 300, 1, rValue, 'Ω')}
      ${rlcControlMarkup(prefix, 'L', 'L · spoel', 10, 500, 5, 100, 'mH')}
      ${rlcControlMarkup(prefix, 'C', 'C · condensator', 10, 500, 5, 100, 'µF')}
      ${rlcControlMarkup(prefix, 'U', 'Ueff · bron', 1, 24, 1, 12, 'V')}
      ${rlcControlMarkup(prefix, 'F', 'f · frequentie', 1, 1000, 0.1, 30, 'Hz')}
    </div>
    <div class="ac-rlc-presets" role="group" aria-label="Frequentie ten opzichte van resonantie">
      <span>Vergelijk met f<sub>0</sub>:</span>
      <button type="button" data-rlc-preset="${prefix}" data-rlc-position="below" aria-pressed="false">Onder resonantie</button>
      <button type="button" data-rlc-preset="${prefix}" data-rlc-position="resonance" aria-pressed="false">Op resonantie</button>
      <button type="button" data-rlc-preset="${prefix}" data-rlc-position="above" aria-pressed="false">Boven resonantie</button>
    </div>
    <div class="ac-rlc-readouts" aria-label="Berekende waarden">
      <div><small>RESONANTIEFREQUENTIE f<sub>0</sub></small><b id="rlc${prefix}F0">—</b></div>
      ${series
        ? `<div><small>REACTANTIES X<sub>L</sub> · X<sub>C</sub></small><b id="rlc${prefix}Reactance">—</b></div>
          <div><small>IMPEDANTIE Z</small><b id="rlc${prefix}Impedance">—</b></div>
          <div><small>BRONSTROOM I<sub>eff</sub></small><b id="rlc${prefix}Current">—</b></div>
          <div class="ac-rlc-readout-wide"><small>DEELSPANNINGEN U<sub>R</sub> · U<sub>L</sub> · U<sub>C</sub> (eff.)</small><b id="rlc${prefix}Voltages">—</b></div>
          <div><small>FASEHOEK φ · VERMOGEN P</small><b id="rlc${prefix}Power">—</b></div>`
        : `<div><small>TAKSTROMEN I<sub>R</sub> · I<sub>L</sub> · I<sub>C</sub></small><b id="rlc${prefix}Branches">—</b></div>
          <div><small>BRONSTROOM I<sub>tot</sub></small><b id="rlc${prefix}Current">—</b></div>
          <div><small>INGANGSIMPEDANTIE Z</small><b id="rlc${prefix}Impedance">—</b></div>
          <div><small>FASEHOEK φ<sub>I</sub> · VERMOGEN P</small><b id="rlc${prefix}Power">—</b></div>`}
      <p class="ac-rlc-status" id="rlc${prefix}Status" aria-live="polite"></p>
    </div>
    <div class="ac-rlc-plots">
      <figure><figcaption><b>Golfvormen</b><span>Spanning en stroom, elk op een eigen genormaliseerde schaal</span></figcaption>
        <svg id="rlc${prefix}Wave" class="ac-rlc-wave" viewBox="0 0 720 260" role="img" aria-label="Golfvormen van bronspanning en bronstroom"></svg>
        <div class="ac-rlc-legend"><span><i class="ac-rlc-key-u"></i>u(t)</span><span><i class="ac-rlc-key-i"></i>i(t)</span></div>
      </figure>
      <figure><figcaption><b>Fasordiagram</b><span>${series ? 'Spanningen' : 'Stromen'} als vectoren · één gemeenschappelijke schaal</span></figcaption>
        <svg id="rlc${prefix}Phasor" class="ac-rlc-phasor" viewBox="0 0 440 290" role="img" aria-label="Fasordiagram van de RLC-keten"></svg>
        <div class="ac-rlc-legend ac-rlc-legend--phasor">${series
          ? `<span><i class="ac-rlc-key-r"></i>U<sub>R</sub></span><span><i class="ac-rlc-key-l"></i>U<sub>L</sub></span><span><i class="ac-rlc-key-c"></i>U<sub>C</sub></span><span><i class="ac-rlc-key-u"></i>U</span>`
          : `<span><i class="ac-rlc-key-r"></i>I<sub>R</sub></span><span><i class="ac-rlc-key-l"></i>I<sub>L</sub></span><span><i class="ac-rlc-key-c"></i>I<sub>C</sub></span><span><i class="ac-rlc-key-u"></i>I<sub>tot</sub></span>`}</div>
      </figure>
    </div>
    <p class="ac-rlc-sim-note">De golfvormen zijn genormaliseerd om de fase zichtbaar te maken; vergelijk hun hoogtes niet als volt met ampère. In het fasordiagram delen alle pijlen wel één schaal. De waarden zijn effectieve waarden.</p>
  </section>`;
}

function rlcAdvancedExpansionMarkup() {
  return `${intro(11, 'Verdieping · RLC-ketens', 'Breid het ohmse sinusvoorbeeld uit: onderzoek wat weerstand, spoel en condensator samen doen in serie en parallel.')}
  <section class="panel ac-rlc-content">
    <div class="ac-rlc-opening"><span>VERDIEPING · NA DE ZUIVERE SINUS</span><h3>De belasting bepaalt de fase</h3>
      <p>De eerdere voorbeeldgrafieken waarin spanning <i>u(t)</i> en stroom <i>i(t)</i> tegelijk door nul gingen, stellen een <strong>zuiver ohmse belasting</strong> voor: alleen een ideale weerstand <strong>R</strong>. Dan zijn spanning en stroom in fase.</p>
      <p>Dat betekent niet dat alleen een weerstand sinussen kan geven. Bij een sinusvormige bron blijven ideale, lineaire RLC-ketens in stationaire toestand ook sinusvormig op dezelfde frequentie, maar de <strong>stroomsterkte en fase</strong> hangen af van R, L, C, de verbinding en de frequentie. Niet-lineaire elektronica kan de stroom bovendien vervormen.</p>
    </div>
    <div class="ac-rlc-components">
      <article><span>R</span><h4>Weerstand</h4><p>Verbruikt gemiddeld elektrische energie, bijvoorbeeld als warmte. Bij een ideale R zijn u en i in fase.</p></article>
      <article><span>L</span><h4>Spoel</h4><p>Slaat tijdelijk energie op in een magnetisch veld. De inductieve reactantie is <b>X<sub>L</sub> = 2πfL</b>; bij een ideale spoel loopt i 90° achter op u.</p></article>
      <article><span>C</span><h4>Condensator</h4><p>Slaat tijdelijk energie op in een elektrisch veld. De capacitieve reactantie is <b>X<sub>C</sub> = 1/(2πfC)</b>; bij een ideale condensator loopt i 90° voor op u.</p></article>
    </div>
    <div class="ac-rlc-models">
      <article class="ac-rlc-model"><span class="ac-rlc-model-kicker">GELIJKE STROOM</span><h3>Serie-RLC</h3><p>R, L en C staan achter elkaar. Dezelfde stroom loopt door elk onderdeel; de bronspanning is de <em>vectoriële</em> som van de deelspanningen.</p>
        <svg class="ac-rlc-circuit" viewBox="0 0 620 150" role="img" aria-label="Serieschakeling met wisselspanningsbron, weerstand R, spoel L en condensator C"><title>Serie-RLC-keten</title><defs><marker id="acRlcCurrentArrow" markerWidth="9" markerHeight="9" refX="8" refY="4.5" orient="auto"><path d="M0 0L9 4.5L0 9Z" fill="#54813d"/></marker></defs><g class="ac-rlc-wire"><path d="M55 51V24H170M245 24H285M375 24H438M458 24H575V114H55V97"/><circle cx="55" cy="74" r="23"/><path d="M39 74C45 64 50 64 55 74S65 84 71 74"/><path d="M285 24L295 14L305 34L315 14L325 34L335 14L345 34L355 14L365 34L375 24"/><rect x="170" y="13" width="75" height="22" rx="3"/><path d="M438 10V38M458 10V38"/><path class="ac-rlc-arrow" d="M85 47H140" marker-end="url(#acRlcCurrentArrow)"/></g><text x="207" y="59">R</text><text x="329" y="59">L</text><text x="448" y="59">C</text><text class="ac-rlc-circuit-label" x="108" y="43">I</text></svg>
        <div class="ac-rlc-model-formula"><span>X = X<sub>L</sub> − X<sub>C</sub> · Z = √(R² + X²) · I = U/Z</span><span>U = √(U<sub>R</sub>² + (U<sub>L</sub> − U<sub>C</sub>)²) · φ = tan⁻¹((X<sub>L</sub> − X<sub>C</sub>)/R) · P = I²R</span></div>
        <p>Bij X<sub>L</sub> &gt; X<sub>C</sub> is de keten netto inductief en loopt I achter. Bij X<sub>C</sub> &gt; X<sub>L</sub> is ze netto capacitief en loopt I voor.</p>
      </article>
      <article class="ac-rlc-model"><span class="ac-rlc-model-kicker">GELIJKE SPANNING</span><h3>Parallel-RLC</h3><p>R, L en C vormen aparte takken tussen dezelfde twee knooppunten. Elke tak krijgt dezelfde spanning; de takstromen tellen als vectoren op.</p>
        <svg class="ac-rlc-circuit" viewBox="0 0 620 150" role="img" aria-label="Parallelschakeling met wisselspanningsbron en aparte takken met weerstand R, spoel L en condensator C"><title>Parallel-RLC-keten</title><g class="ac-rlc-wire"><path d="M55 51V24H575M55 97V124H575M575 24V124"/><circle cx="55" cy="74" r="23"/><path d="M39 74C45 64 50 64 55 74S65 84 71 74"/><path d="M210 24V49M210 96V124M350 24V47M350 101V124M490 24V58M490 88V124"/><rect x="199" y="49" width="22" height="47" rx="3"/><path d="M350 47L340 54L360 61L340 68L360 75L340 82L360 89L350 101"/><path d="M475 58H505M475 88H505"/></g><text x="210" y="82" text-anchor="middle">R</text><text x="371" y="79">L</text><text x="516" y="79">C</text><text class="ac-rlc-circuit-label" x="84" y="73">U</text></svg>
        <div class="ac-rlc-model-formula"><span>I<sub>R</sub> = U/R · I<sub>L</sub> = U/X<sub>L</sub> · I<sub>C</sub> = U/X<sub>C</sub></span><span>I = √(I<sub>R</sub>² + (I<sub>C</sub> − I<sub>L</sub>)²) · φ<sub>I</sub> = tan⁻¹((I<sub>C</sub> − I<sub>L</sub>)/I<sub>R</sub>) · P = U²/R</span></div>
        <p>Bij resonantie heffen de ideale reactieve takstromen elkaar aan de bron op: I<sub>C</sub> = I<sub>L</sub>. De bronstroom is dan minimaal in dit model.</p>
      </article>
    </div>
    <div class="ac-rlc-resonance"><b>Resonantie bij ideale RLC</b><span>f<sub>0</sub> = 1/(2π√(LC))</span><p>Op f<sub>0</sub> zijn X<sub>L</sub> en X<sub>C</sub> even groot. In serie kunnen U<sub>L</sub> en U<sub>C</sub> elk groter zijn dan de bronspanning: hun fasoren heffen elkaar op en de bronstroom is maximaal. In parallel kunnen I<sub>L</sub> en I<sub>C</sub> elk groter zijn dan de bronstroom; ze heffen elkaar in de bronleiding op en de bronstroom is minimaal. R en reële verliezen beperken de resonantie.</p></div>
    <p class="ac-rlc-units"><b>Eenheden en fase:</b> R in Ω, L in H, C in F en f in Hz. U en I in de berekeningen hieronder zijn effectieve waarden; ω = 2πf. In de serieschakeling is φ de fasehoek van de bronspanning ten opzichte van de stroom. In parallel is φ<sub>I</sub> de fasehoek van de totale bronstroom ten opzichte van de spanning.</p>
    <h3 class="ac-rlc-section-heading">Onderzoek de ketens</h3>
    <p class="text">Stel R, L, C en de effectieve bronspanning in. Gebruik daarna de drie frequentieknoppen of schuif <i>f</i> zelf: onder, op en boven de berekende resonantiefrequentie <i>f<sub>0</sub></i>.</p>
    ${rlcSimulationMarkup('series')}
    ${rlcSimulationMarkup('parallel')}
    <div class="ac-rlc-investigate"><h3>Zo haal je informatie uit de simulaties</h3><ol>
      <li>Begin met de standaardwaarden en vergelijk de stroom en fase onder, op en boven f<sub>0</sub>.</li>
      <li>Verander alleen R. Kijk wat er gebeurt met de grootte en scherpte van het resonantie-effect.</li>
      <li>Verander daarna L of C. Controleer hoe f<sub>0</sub> verschuift en waarom X<sub>L</sub> toeneemt met f, terwijl X<sub>C</sub> afneemt met f.</li>
      <li>Vergelijk serie en parallel: bij dezelfde ideale componentwaarden is de bronstroom rond resonantie juist groot in serie en klein in parallel.</li>
    </ol><p>De grafieken tekenen twee perioden. Verplaats een frequentieschuifregelaar om het faseverschil te zien veranderen; de getallen tonen de effectieve waarden.</p></div>
    ${note('Model en veiligheid', 'Dit zijn ideale, laagspanningssimulaties. Echte spoelen en condensatoren hebben verliezen, toleranties en soms parasitaire effecten. Resonantie kan componentspanningen of -stromen sterk verhogen. Sluit nooit zelf een RLC-keten op het elektriciteitsnet aan; een echte proef mag alleen met een door de leerkracht goedgekeurde veilige opstelling.', true)}
    ${source}
  </section>${finish()}`;
}


function rlcBasicCircuit(kind) {
  const component = kind === 'R'
    ? `<path class="ac-rlc-basic-wire" d="M60 42H190M300 42H410"/><rect class="ac-rlc-basic-component" x="190" y="31" width="110" height="22" rx="3"/><text class="ac-rlc-basic-part-label" x="245" y="47" text-anchor="middle">R</text>`
    : kind === 'L'
      ? `<path class="ac-rlc-basic-wire" d="M60 42H190M286 42H410"/><path class="ac-rlc-basic-component" d="M190 42C190 18 214 18 214 42S238 66 238 42S262 18 262 42S286 66 286 42"/><text class="ac-rlc-basic-part-label" x="238" y="82" text-anchor="middle">L</text>`
      : `<path class="ac-rlc-basic-wire" d="M60 42H238M272 42H410"/><path class="ac-rlc-basic-component" d="M238 20V64M272 20V64"/><text class="ac-rlc-basic-part-label" x="255" y="82" text-anchor="middle">C</text>`;
  const title = kind === 'R' ? 'Wisselstroomkring met weerstand R' : kind === 'L' ? 'Wisselstroomkring met spoel L' : 'Wisselstroomkring met condensator C';
  return `<figure class="ac-rlc-basic-figure"><figcaption><b>De kring</b><span>één wisselspanningsbron · één onderdeel</span><button type="button" class="ac-rlc-zoom-button" data-rlc-zoom data-zoom-title="${title}" data-zoom-caption="Schematische gesloten wisselstroomkring; geen aansluitplan voor een echte installatie." aria-label="Vergroot: ${title}" title="Vergroot deze kring">Vergroot <span aria-hidden="true">⤢</span></button></figcaption><svg class="ac-rlc-basic-circuit" viewBox="0 0 460 150" role="img" aria-label="${title}"><title>${title}</title><defs><marker id="acBasicCurrent${kind}" markerWidth="9" markerHeight="9" refX="8" refY="4.5" orient="auto"><path d="M0 0L9 4.5L0 9Z" fill="#438a55"/></marker></defs><path class="ac-rlc-basic-wire" d="M60 42V63M60 107V130H410V42"/>${component}<circle class="ac-rlc-basic-source" cx="60" cy="85" r="22"/><path class="ac-rlc-basic-source-wave" d="M45 85C50 75 55 75 60 85S70 95 75 85"/><path class="ac-rlc-basic-current" d="M98 42H151" marker-end="url(#acBasicCurrent${kind})"/><text class="ac-rlc-basic-current-label" x="120" y="31" text-anchor="middle">I</text><text class="ac-rlc-basic-source-label" x="21" y="90" text-anchor="middle">U~</text></svg></figure>`;
}

function rlcBasicPhasor(kind) {
  const text = {
    R: {title:'R: spanning U en stroom I zijn in fase', aria:'Spannings- en stroomvector wijzen dezelfde kant op; faseverschil nul graden.', current:'M132 112H220', currentLabel:'I', voltageLabel:'U', angle:'0° · in fase', arc:''},
    L: {title:'L: stroom I ijlt 90 graden na op spanning U', aria:'Spanning U wijst naar rechts; stroom I wijst 90 graden omlaag en ijlt na.', current:'M132 112V184', currentLabel:'I', voltageLabel:'U', angle:'−90° · I naijlt', arc:'<path class="ac-rlc-basic-angle" d="M171 112A39 39 0 0 1 132 151"/>'},
    C: {title:'C: stroom I ijlt 90 graden voor op spanning U', aria:'Spanning U wijst naar rechts; stroom I wijst 90 graden omhoog en ijlt voor.', current:'M132 112V40', currentLabel:'I', voltageLabel:'U', angle:'+90° · I voorijlt', arc:'<path class="ac-rlc-basic-angle" d="M171 112A39 39 0 0 0 132 73"/>'}
  }[kind];
  return `<figure class="ac-rlc-basic-figure"><figcaption><b>De vectoren</b><span>U is de vaste referentie</span><button type="button" class="ac-rlc-zoom-button" data-rlc-zoom data-zoom-title="${text.title}" data-zoom-caption="U is de referentie. De pijllengtes zijn schematisch; alleen de richting en hoek tellen." aria-label="Vergroot: ${text.title}" title="Vergroot deze vectoren">Vergroot <span aria-hidden="true">⤢</span></button></figcaption><svg class="ac-rlc-basic-phasor" viewBox="0 0 360 220" role="img" aria-label="${text.aria}"><title>${text.title}</title><defs><marker id="acBasicU${kind}" markerWidth="9" markerHeight="9" refX="8" refY="4.5" orient="auto"><path d="M0 0L9 4.5L0 9Z" fill="#347ccc"/></marker><marker id="acBasicI${kind}" markerWidth="9" markerHeight="9" refX="8" refY="4.5" orient="auto"><path d="M0 0L9 4.5L0 9Z" fill="#438a55"/></marker></defs><path class="ac-rlc-basic-axis" d="M48 112H333M132 198V25"/><text class="ac-rlc-basic-axis-label" x="332" y="130" text-anchor="end">0° · U-referentie</text><circle class="ac-rlc-basic-origin" cx="132" cy="112" r="4"/><path class="ac-rlc-basic-vector-u" d="M132 112H278" marker-end="url(#acBasicU${kind})"/><path class="ac-rlc-basic-vector-i" d="${text.current}" marker-end="url(#acBasicI${kind})"/>${text.arc}<text class="ac-rlc-basic-vector-label ac-rlc-basic-u-label" x="285" y="108">${text.voltageLabel}</text><text class="ac-rlc-basic-vector-label ac-rlc-basic-i-label" x="${kind==='R'?'224':'141'}" y="${kind==='R'?'134':kind==='L'?'192':'42'}">${text.currentLabel}</text><text class="ac-rlc-basic-angle-label" x="196" y="${kind==='R'?'169':kind==='L'?'166':'70'}">${text.angle}</text></svg><div class="ac-rlc-vector-legend"><span><i class="ac-rlc-key-u"></i>U · spanning</span><span><i class="ac-rlc-key-i"></i>I · stroom</span></div></figure>`;
}


function rlcBasicSine(kind) {
  const data = {
    R: {phase: 0, title: 'R: spanning en stroom zijn in fase', aria: 'Twee sinusgolven die samen vallen: spanning U en stroom I zijn in fase.'},
    L: {phase: -Math.PI / 2, title: 'L: stroom ijlt 90 graden na', aria: 'Sinusgolven: de groene stroom I bereikt haar nuldoorgang een kwart periode na de blauwe spanning U.'},
    C: {phase: Math.PI / 2, title: 'C: stroom ijlt 90 graden voor', aria: 'Sinusgolven: de groene stroom I bereikt haar nuldoorgang een kwart periode voor de blauwe spanning U.'}
  }[kind];
  const x0 = 62, width = 420, mid = 103, amp = 39;
  const makePath = phase => {
    let d = '';
    for (let i = 0; i <= 320; i++) {
      const x = x0 + width * i / 320;
      const theta = 4 * Math.PI * i / 320 + phase;
      const y = mid - amp * Math.sin(theta);
      d += (i ? 'L' : 'M') + x.toFixed(2) + ' ' + y.toFixed(2);
    }
    return d;
  };
  const verticals = Array.from({length:9},(_,i)=>`<path d="M${x0 + width*i/8} 34V166"/>`).join('');
  const ticks = Array.from({length:5},(_,i)=>`<text x="${x0 + width*i/4}" y="190" text-anchor="middle">${['0','½T','T','1½T','2T'][i]}</text>`).join('');
  const zoomTitle = kind === 'R' ? 'R · sinus van spanning en stroom' : kind === 'L' ? 'L · sinus van spanning en stroom' : 'C · sinus van spanning en stroom';
  return `<figure class="ac-rlc-basic-figure ac-rlc-basic-figure--sine"><figcaption><b>De sinus</b><span>U blauw · I groen</span><button type="button" class="ac-rlc-zoom-button" data-rlc-zoom data-zoom-title="${zoomTitle}" data-zoom-caption="Genormaliseerd: vergelijk de timing, niet de grootte van volt en ampère." aria-label="Vergroot ${zoomTitle}" title="Vergroot deze sinus">Vergroot <span aria-hidden="true">⤢</span></button></figcaption><svg class="ac-rlc-basic-sine" viewBox="0 0 540 218" role="img" aria-label="${data.aria}"><title>${data.title}</title><g class="ac-rlc-basic-sine-grid"><path d="M${x0} 64H${x0+width}M${x0} ${mid}H${x0+width}M${x0} 142H${x0+width}"/>${verticals}</g><path class="ac-rlc-basic-sine-axis" d="M${x0} 28V167M${x0} ${mid}H${x0+width+9}"/><path class="ac-rlc-basic-sine-u" d="${makePath(0)}"/><path class="ac-rlc-basic-sine-i" d="${makePath(data.phase)}"/><text class="ac-rlc-basic-sine-label ac-sine-label-u" x="${x0+6}" y="48">u(t)</text><text class="ac-rlc-basic-sine-label ac-sine-label-i" x="${x0+49}" y="48">i(t)</text><g class="ac-rlc-basic-sine-ticks">${ticks}<text x="${x0+width+19}" y="${mid+4}">t</text></g></svg><small class="ac-rlc-sine-caption">De lijnen zijn genormaliseerd: hier telt alleen het faseverschil.</small></figure>`;
}

function rlcBasicStep(kind, number, heading, phase, explanation, vectorHint) {
  return `<article class="ac-rlc-basic-step"><div class="ac-rlc-basic-copy"><span>STAP ${number} · ${kind}</span><h3>${heading}</h3><p>${explanation}</p><b class="ac-rlc-phase-pill">${phase}</b><small>${vectorHint}</small></div><div class="ac-rlc-basic-diagrams">${rlcBasicCircuit(kind)}${rlcBasicPhasor(kind)}${rlcBasicSine(kind)}</div></article>`;
}


function cosPhiConnectionDiagram() {
  return `<svg class="ac-cosphi-connection-svg" viewBox="0 0 920 430" role="img" aria-label="Princ schema van een analoge cos phi-paneelmeter met stroomtransformator: CT primair op één fasegeleider, CT-secundair door de I-spoel in serie, en de U-spoel parallel over de belasting">
    <title>Cos phi-paneelmeter met CT: I-meetkring in serie, U-meetkring parallel</title>
    <defs><marker id="cosPhiFlowArrow" markerWidth="9" markerHeight="9" refX="8" refY="4.5" orient="auto"><path d="M0 0L9 4.5L0 9Z" fill="#bb654d"/></marker></defs>
    <rect class="cosphi-bg" x="1" y="1" width="918" height="428" rx="13"/>
    <text class="cosphi-svg-title" x="460" y="27" text-anchor="middle">1-FASE PRINCIPESCHEMA · ANALOGE PANELMETER MET CT</text>
    <rect class="cosphi-source" x="25" y="73" width="110" height="138" rx="10"/>
    <text class="cosphi-source-kicker" x="80" y="94" text-anchor="middle">WISSELSPANNING</text>
    <circle class="cosphi-source-circle" cx="80" cy="151" r="23"/>
    <path class="cosphi-sine" d="M65 151C70 141 75 141 80 151S90 161 95 151"/>
    <text class="cosphi-wire-label" x="139" y="113">L</text><text class="cosphi-wire-label" x="139" y="185">N</text>
    <path class="cosphi-power-wire" d="M135 110H510M680 110H740V200H145V181H135"/>
    <path class="cosphi-current-arrow" d="M157 110H196" marker-end="url(#cosPhiFlowArrow)"/><text class="cosphi-current-label" x="175" y="101" text-anchor="middle">I</text>
    <ellipse class="cosphi-ct-ring" cx="320" cy="110" rx="34" ry="26"/>
    <text class="cosphi-ct-label" x="320" y="70" text-anchor="middle">CT · PRIMAIR OM ÉÉN L-ADER</text>
    <circle class="cosphi-ct-terminal" cx="300" cy="140" r="3.5"/><circle class="cosphi-ct-terminal" cx="340" cy="140" r="3.5"/>
    <text class="cosphi-ct-small" x="290" y="158" text-anchor="end">S1</text><text class="cosphi-ct-small" x="350" y="158">S2</text>
    <rect class="cosphi-load" x="510" y="79" width="170" height="62" rx="9"/>
    <text class="cosphi-device-title" x="595" y="105" text-anchor="middle">INDUCTIEVE BELASTING</text>
    <text class="cosphi-device-small" x="595" y="124" text-anchor="middle">bijv. motor</text>
    <circle class="cosphi-node" cx="510" cy="110" r="4"/><circle class="cosphi-node" cx="680" cy="110" r="4"/>
    <rect class="cosphi-meter-body" x="184" y="238" width="572" height="164" rx="12"/>
    <text class="cosphi-meter-body-title" x="470" y="261" text-anchor="middle">ANALOGE COS φ-METER · INTERNE MEETKRINGEN</text>
    <path class="cosphi-sense-i" d="M300 140V282H225V325H245M340 140V369H440V325H420"/>
    <rect class="cosphi-current-coil" x="245" y="300" width="175" height="50" rx="7"/>
    <text class="cosphi-coil-title cosphi-current-title" x="332" y="321" text-anchor="middle">I-SPOEL · IN SERIE</text>
    <text class="cosphi-coil-small" x="332" y="338" text-anchor="middle">in de CT-secundaire meetkring</text>
    <path class="cosphi-sense-u" d="M510 110V325H500M680 110V282H700V325H690"/>
    <rect class="cosphi-voltage-coil" x="500" y="300" width="190" height="50" rx="7"/>
    <text class="cosphi-coil-title cosphi-voltage-title" x="595" y="321" text-anchor="middle">U-SPOEL · PARALLEL</text>
    <text class="cosphi-coil-small" x="595" y="338" text-anchor="middle">over de belasting gemeten</text>
    <text class="cosphi-ct-note" x="470" y="382" text-anchor="middle">L door CT → S1/S2 door I-spoel · U-spoel over de belastingsklemmen</text>
    <text class="cosphi-svg-foot" x="460" y="420" text-anchor="middle">Bij directe meting loopt de I-spoel zelf in serie met de belasting; volg altijd het schema van het echte toestel.</text>
  </svg>`;
}

function cosPhiMeterMarkup() {
  return `<section class="ac-cosphi-lesson" id="cosPhiLesson" aria-labelledby="cosPhiTitle">
    <header class="ac-cosphi-head"><span>PRAKTIJKMEETINSTRUMENT · COS φ</span><h3 id="cosPhiTitle">Cos φ meten: wat, waarom, hoe en wat daarna?</h3><p>Een cos φ-meter maakt het faseverschil praktisch meetbaar. Je koppelt de theorie van R, L en C nu aan een echte installatieanalyse — eerst veilig oefenen in de simulatie.</p></header>
    <div class="ac-cosphi-whatwhy"><article><span>01 · WAT?</span><h4>Wat vertelt de meter?</h4><p>Bij sinusvormige spanning en stroom geldt <b>cos φ = P / S</b>: het aandeel van het schijnbaar vermogen <b>S</b> dat actief vermogen <b>P</b> is. Cos φ heeft geen eenheid en ligt in dit normale verbruikersmodel tussen 0 en 1. Een meter kan ook de fasehoek φ of een <b>IND/CAP</b>-aanwijzing tonen.</p><p>Bij vervormde, niet-sinusvormige stroom kan de echte arbeidsfactor <b>PF = P/S</b> afwijken van cos φ. Let daarom op wat het toestel precies weergeeft. Alleen cos φ vertelt niet of de stroom voor- of naijlt: kijk ook naar de fasehoek of IND/CAP.</p></article><article><span>02 · WAAROM?</span><h4>Waarom is dit belangrijk?</h4><p>Voor hetzelfde actieve vermogen vraagt een lage cos φ doorgaans meer stroom. Dat kan kabel- en transformatorverliezen (<b>I²R</b>), spanningsval en de belasting van de installatie verhogen.</p><p>Een cos φ-meter meet geen rendement: <b>rendement η</b> vergelijkt nuttig uitgangsvermogen met actief ingangsvermogen; cos φ beschrijft de verhouding tussen P en S.</p></article></div>
    <div class="ac-cosphi-formula-note"><b>Rekenregel voor de oefening</b><span>1-fase: S = U<sub>eff</sub> × I<sub>eff</sub> · P = S × cos φ · cos φ = P / S</span><small>In deze les is φ de hoek van spanning ten opzichte van stroom: positief = inductief (I naijlt); negatief = capacitief (I voorijlt). Dit is een sinusvormig model. Een gebalanceerde 3-faseketen gebruikt bijvoorbeeld S = √3 × U<sub>lijn</sub> × I<sub>lijn</sub>; volg voor elk echt meettoestel de juiste meetmethode.</small></div>
    <div class="ac-cosphi-photo-block"><figure class="ac-cosphi-meter-photo"><img src="assets/wisselstroom/cos-phi-meter-dv-generic.jpg" alt="Algemene analoge cos phi-paneelmeter van merk DV, type DV-72; dit is niet de PSYPHI-meter" loading="lazy"><figcaption>Algemeen analoog voorbeeld · <strong>DV-72, niet PSYPHI</strong>. Foto: <a href="https://dv-electric.id/en/product/cosphi-meter/" target="_blank" rel="noopener noreferrer">DV Electrical Products ↗</a>.</figcaption></figure><div class="ac-cosphi-photo-note"><span>VISUEEL VOORBEELD · ANALOGE SCHAAL</span><h4>Zo lees je de wijzer</h4><ul><li>De schaal toont <strong>cos φ</strong>; rond het midden lees je cos φ dicht bij 1.</li><li><strong>LEAD</strong> duidt een voorijlende (capacitieve) stroom aan; <strong>LAG</strong> duidt een naijlende (inductieve) stroom aan.</li><li>Deze DV-foto is alleen een algemeen voorbeeld. De wijzerstand, markeringen en aansluitingen van een PSYPHI-meter kunnen anders zijn; volg de schaal en fiche van het toestel dat je echt gebruikt.</li></ul></div></div>
    <section class="ac-cosphi-how" aria-labelledby="cosPhiHowTitle"><div class="ac-cosphi-section-title"><span>03 · HOE AANSLUITEN EN METEN?</span><h4 id="cosPhiHowTitle">Eén meter, twee meetkringen</h4><p>De <strong>I-meetkring wordt in serie</strong> opgenomen en de <strong>U-meetkring parallel</strong> over de belasting. Bij de paneelmeter op de foto loopt de hoofdstroom door één CT; de CT-secundaire voedt de I-spoel. Bij een direct-meetbereik kan de I-spoel zelf in serie staan. De meterbehuizing staat dus niet letterlijk tegelijk “in serie én parallel”.</p></div>
      <figure class="ac-cosphi-connection-figure" tabindex="0" aria-label="Horizontaal schuifbaar CT-principeschema: de stroommeetkring in serie en de spanningsmeetkring parallel">${cosPhiConnectionDiagram()}<figcaption>Principeschema van een paneelmeter met CT, geen model-specifiek bedradingsplan. Klemmen, CT-verhouding en meetbereiken zijn toestelspecifiek. Voor PSYPHI/ELE: <a href="https://www.leermiddelen.be/en/laboratorium-electricity/measurements/phase-factor-meter/single-phase-and-3-phase-power-factor-meter-pf-04-1-04-psyphi-ele/" target="_blank" rel="noopener noreferrer">productvermelding ↗</a>.</figcaption></figure>
      <div class="ac-cosphi-how-grid"><article><b>Zo lees je het schema</b><ol><li><strong>I-spoel rood:</strong> de CT-secundaire stroom loopt door de I-meetkring; die staat in serie in de secundaire kring. De CT zelf zit om één primaire fasegeleider.</li><li><strong>U-spoel blauw:</strong> die meet de spanning tussen de twee aansluitpunten van de belasting, dus parallel.</li><li><strong>Zelfde fase/kring:</strong> spanning en stroom moeten bij dezelfde belasting horen. Bij 3-fase kan de methode anders zijn; volg de tekening van het specifieke toestel.</li></ol></article><article><b>Meten onder begeleiding</b><ol><li>Controleer 1-fase/3-fase, typeplaat, meetcategorie, bereik en fabrikantfiche.</li><li>Laat de opstelling veiligstellen; een bevoegde begeleider bepaalt hoe spanningsloos gewerkt, aangesloten en gecontroleerd wordt.</li><li>Stel meterfunctie, aansluitwijze en eventuele CT-verhouding in volgens de fabrikant. Gebruik een CT alleen als meter en meetkring daarvoor geschikt zijn.</li><li>Meet bij een stabiele, representatieve belasting; noteer U, I, P/S indien beschikbaar, cos φ en IND/CAP.</li></ol></article></div>
    </section>
    <section class="ac-cosphi-practice" id="cosPhiPractice" aria-labelledby="cosPhiPracticeTitle"><div class="ac-cosphi-sim-head"><span>VEILIGE OEFENSIMULATIE · GEEN ECHTE METER</span><h4 id="cosPhiPracticeTitle">Oefen een meting</h4><p>Kies een belastingsvoorbeeld, stel de meetwaarden in en druk op <b>MEET</b>. De simulatie gebruikt een eenfasig model: S = U × I.</p></div>
      <div class="ac-cosphi-sim-grid"><div class="ac-cosphi-controls"><span class="ac-cosphi-control-heading">Belastingsvoorbeeld</span><div class="ac-cosphi-presets" role="group" aria-label="Kies een fasevoorbeeld"><button type="button" data-cosphi-preset="0" aria-pressed="false">R · 0°</button><button type="button" data-cosphi-preset="45" aria-pressed="false">Motor/RL · +45°</button><button type="button" data-cosphi-preset="-45" aria-pressed="false">RC · −45°</button></div>
        <div class="ac-cosphi-range-head"><label for="cosPhiAngle">Fasehoek φ</label><output id="cosPhiAngleValue" for="cosPhiAngle">+45°</output></div><input id="cosPhiAngle" type="range" min="-90" max="90" step="1" value="45" aria-label="Fasehoek phi van min 90 tot plus 90 graden">
        <div class="ac-cosphi-range-head"><label for="cosPhiVoltage">Spanning U<sub>eff</sub></label><output id="cosPhiVoltageValue" for="cosPhiVoltage">230 V</output></div><input id="cosPhiVoltage" type="range" min="12" max="230" step="1" value="230" aria-label="Oefenspanning van 12 tot 230 volt effectief">
        <div class="ac-cosphi-range-head"><label for="cosPhiCurrent">Stroom I<sub>eff</sub></label><output id="cosPhiCurrentValue" for="cosPhiCurrent">2,0 A</output></div><input id="cosPhiCurrent" type="range" min="0.1" max="10" step="0.1" value="2" aria-label="Oefenstroom van 0,1 tot 10 ampère effectief">
        <button type="button" class="ac-cosphi-measure-button" id="cosPhiMeasure">MEET</button><p id="cosPhiStatus" class="ac-cosphi-status" aria-live="polite">Kies een voorbeeld of stel φ in; druk daarna op MEET.</p>
      </div><div class="ac-cosphi-meter-panel"><div class="ac-cosphi-meter-face"><span>POWER FACTOR · COS φ</span><b id="cosPhiReading">—</b><strong id="cosPhiDirection">WACHT OP METING</strong></div><div class="ac-cosphi-readouts"><div><small>FASEHOEK φ</small><b id="cosPhiMeasuredAngle">—</b></div><div><small>SCHIJNBAAR S</small><b id="cosPhiApparent">—</b></div><div><small>ACTIEF P</small><b id="cosPhiActive">—</b></div><div><small>REACTIEF Q · MODEL</small><b id="cosPhiReactive">—</b></div><div class="ac-cosphi-readout-wide"><small>MEETWAARDEN</small><b id="cosPhiMeasuredUI">—</b></div></div></div></div>
    </section>
    <div class="ac-cosphi-result"><h4>04 · Wat doe je met het meetresultaat?</h4><ul><li><b>Noteer en vergelijk:</b> cos φ, IND/CAP, U, I, P/S en de belastingstoestand. Vergelijk alleen met de juiste ontwerp- of fabrikantgegevens.</li><li><b>Bij een lage waarde:</b> onderzoek welke belastingen actief zijn en of motoren passend belast zijn; meet opnieuw onder representatieve omstandigheden.</li><li><b>Corrigeer niet blind:</b> bepaal eerst of het om inductieve blindstroom, vervorming door harmonischen of beide gaat.</li></ul><p>In de oefening geven +45° inductief en −45° capacitief beide ongeveer cos φ = 0,71. De IND/CAP-aanwijzing vertelt welke kant de stroom op loopt.</p></div>
    <section class="ac-cosphi-improve" aria-labelledby="cosPhiImproveTitle"><div class="ac-cosphi-section-title"><span>05 · COS φ VERBETEREN IN DE PRAKTIJK</span><h4 id="cosPhiImproveTitle">Compenseer inductieve blindstroom — op de juiste plek en maat</h4><p>Een veelgebruikte oplossing voor een stabiele inductieve belasting is een <strong>condensator parallel aan de belasting</strong>. De condensator levert lokaal een deel van de capacitieve blindstroom; daardoor hoeft de bron minder reactieve stroom te leveren en komt de bronstroom dichter bij de spanning in fase.</p></div>
      <div class="ac-cosphi-correction-comparison" aria-label="Voor en na cos phi-correctie">
        <figure class="ac-cosphi-correction-card"><svg class="ac-cosphi-correction-svg" viewBox="0 0 440 360" role="img" aria-label="Zonder condensator: een inductieve motor veroorzaakt een grotere naijlende bronstroom">
          <title>Zonder cos phi-compensatie</title><defs><marker id="cosPhiBeforeI" markerWidth="9" markerHeight="9" refX="8" refY="4.5" orient="auto"><path d="M0 0L9 4.5L0 9Z" fill="#438a55"/></marker><marker id="cosPhiBeforeU" markerWidth="9" markerHeight="9" refX="8" refY="4.5" orient="auto"><path d="M0 0L9 4.5L0 9Z" fill="#347ccc"/></marker></defs>
          <rect class="cosphi-correction-bg" x="1" y="1" width="438" height="358" rx="11"/><text class="cosphi-correction-heading" x="220" y="27" text-anchor="middle">ZONDER COMPENSATIE</text>
          <text class="cosphi-correction-label" x="40" y="68">L</text><text class="cosphi-correction-label" x="40" y="177">N</text><path class="cosphi-correction-rail" d="M48 80H392M48 166H392"/>
          <circle class="cosphi-correction-source" cx="68" cy="123" r="23"/><path class="cosphi-correction-sine" d="M53 123C58 113 63 113 68 123S78 133 83 123"/><path class="cosphi-correction-rail" d="M68 100V80M68 146V166"/>
          <path class="cosphi-correction-rail" d="M278 80V96M278 150V166"/><rect class="cosphi-correction-load" x="239" y="96" width="78" height="54" rx="7"/><text class="cosphi-correction-device" x="278" y="119" text-anchor="middle">MOTOR</text><text class="cosphi-correction-small" x="278" y="136" text-anchor="middle">inductief</text>
          <path class="cosphi-correction-current" d="M105 80H181" marker-end="url(#cosPhiBeforeI)"/><text class="cosphi-correction-small" x="142" y="70" text-anchor="middle">I bron</text>
          <text class="cosphi-correction-kicker" x="30" y="204">VECTORIDEE · SCHEMATISCH</text><path class="cosphi-correction-axis" d="M74 293H407M144 325V222"/><circle class="cosphi-correction-origin" cx="144" cy="266" r="3.5"/>
          <path class="cosphi-correction-u" d="M144 266H318" marker-end="url(#cosPhiBeforeU)"/><path class="cosphi-correction-i" d="M144 266L254 328" marker-end="url(#cosPhiBeforeI)"/><text class="cosphi-correction-u-label" x="325" y="270">U</text><text class="cosphi-correction-i-label" x="260" y="333">I bron</text><text class="cosphi-correction-small" x="197" y="245">grotere fasehoek</text>
        </svg><figcaption>De motor vraagt inductieve blindstroom. De bronstroom <strong>ijlt na</strong> en is groter dan nodig voor alleen het actieve vermogen.</figcaption></figure>
        <figure class="ac-cosphi-correction-card"><svg class="ac-cosphi-correction-svg" viewBox="0 0 440 360" role="img" aria-label="Met condensatorbank: de condensator staat parallel aan de inductieve motor en verkleint de naijlende bronstroom">
          <title>Cos phi verbeteren met een parallelcondensator</title><defs><marker id="cosPhiAfterI" markerWidth="9" markerHeight="9" refX="8" refY="4.5" orient="auto"><path d="M0 0L9 4.5L0 9Z" fill="#438a55"/></marker><marker id="cosPhiAfterU" markerWidth="9" markerHeight="9" refX="8" refY="4.5" orient="auto"><path d="M0 0L9 4.5L0 9Z" fill="#347ccc"/></marker><marker id="cosPhiAfterC" markerWidth="9" markerHeight="9" refX="8" refY="4.5" orient="auto"><path d="M0 0L9 4.5L0 9Z" fill="#c18a2e"/></marker></defs>
          <rect class="cosphi-correction-bg cosphi-correction-bg-after" x="1" y="1" width="438" height="358" rx="11"/><text class="cosphi-correction-heading" x="220" y="27" text-anchor="middle">MET PARALLELCONDENSATOR</text>
          <text class="cosphi-correction-label" x="40" y="68">L</text><text class="cosphi-correction-label" x="40" y="177">N</text><path class="cosphi-correction-rail" d="M48 80H392M48 166H392"/>
          <circle class="cosphi-correction-source" cx="68" cy="123" r="23"/><path class="cosphi-correction-sine" d="M53 123C58 113 63 113 68 123S78 133 83 123"/><path class="cosphi-correction-rail" d="M68 100V80M68 146V166"/>
          <path class="cosphi-correction-rail" d="M245 80V96M245 150V166"/><rect class="cosphi-correction-load" x="206" y="96" width="78" height="54" rx="7"/><text class="cosphi-correction-device" x="245" y="119" text-anchor="middle">MOTOR</text><text class="cosphi-correction-small" x="245" y="136" text-anchor="middle">inductief</text>
          <path class="cosphi-correction-capwire" d="M350 80V103M350 131V166"/><path class="cosphi-correction-capplates" d="M330 106H370M330 128H370"/><text class="cosphi-correction-small" x="350" y="68" text-anchor="middle">C-bank</text>
          <path class="cosphi-correction-current" d="M105 80H181" marker-end="url(#cosPhiAfterI)"/><text class="cosphi-correction-small" x="142" y="70" text-anchor="middle">I bron kleiner</text>
          <text class="cosphi-correction-kicker" x="30" y="204">VECTORIDEE · SCHEMATISCH</text><path class="cosphi-correction-axis" d="M74 293H407M144 325V222"/><circle class="cosphi-correction-origin" cx="144" cy="266" r="3.5"/>
          <path class="cosphi-correction-u" d="M144 266H318" marker-end="url(#cosPhiAfterU)"/><path class="cosphi-correction-i" d="M144 266L282 290" marker-end="url(#cosPhiAfterI)"/><path class="cosphi-correction-c" d="M144 266V226" marker-end="url(#cosPhiAfterC)"/><text class="cosphi-correction-u-label" x="325" y="270">U</text><text class="cosphi-correction-i-label" x="288" y="295">I bron</text><text class="cosphi-correction-c-label" x="150" y="226">I<tspan baseline-shift="sub" font-size="8">C</tspan></text><text class="cosphi-correction-small" x="203" y="245">kleinere fasehoek</text>
        </svg><figcaption>De condensator staat <strong>parallel aan de motor</strong> en levert voorijlende stroom. Daardoor wordt de bronstroom kleiner en komt die dichter bij U in fase.</figcaption></figure>
      </div>
      <div class="ac-cosphi-practical-grid"><article><b>Wat kan je eerst doen?</b><ol><li>Meet bij een normale, representatieve belasting en bepaal of die vooral inductief is.</li><li>Voorkom onnodig nullastbedrijf; schakel ongebruikte motoren en transformatoren uit.</li><li>Controleer of motoren passend gedimensioneerd en normaal belast zijn.</li><li>Meet na elke wijziging opnieuw; streef naar de doelwaarde uit ontwerp, voorschrift of energiecontract.</li></ol></article><article><b>Welke compensatie past?</b><ol><li><strong>Vaste condensator:</strong> alleen bij een stabiele belasting en correct ontworpen beveiliging/schakeling.</li><li><strong>Automatische stappenbank:</strong> voor een wisselende belasting; een regelaar schakelt capaciteit bij en af.</li><li><strong>Harmonischen aanwezig?</strong> Laat de netkwaliteit meten; een afgestemde/detuned bank of actieve filter kan nodig zijn. Een gewone condensatorbank kan anders resonantie versterken.</li><li>Laat dimensionering, beveiliging en aansluiting uitvoeren en controleren door een bevoegd vakpersoon.</li></ol></article></div>
      <div class="ac-cosphi-calculation"><div><span>REKENVOORBEELD · ILLUSTRATIEF</span><b>Van cos φ = 0,70 naar 0,95 bij P = 2,0 kW</b><p>Benodigd: <strong>Q<sub>C</sub> = P × (tan φ<sub>1</sub> − tan φ<sub>2</sub>) ≈ 1,38 kvar</strong>. De echte bank kies je op basis van metingen, netspanning, frequentie, belastingverloop en harmonischen.</p><p><a class="ac-cosphi-source-link" href="https://download.se.com/files?p_Doc_Ref=PF_Correction_2017&amp;p_File_Name=PFCED310003EN_020617.pdf&amp;p_enDocType=Catalog" target="_blank" rel="noopener noreferrer">Achtergrond bij dimensionering: Schneider Electric · Power Factor Correction ↗</a></p></div><div class="ac-cosphi-target-note"><b>Niet “zo dicht mogelijk bij 1” zonder controle</b><p>Te veel capacitieve compensatie kan de installatie leidend maken. Kies een passend doel en voorkom overcompensatie; bij elektronische/vervormende belastingen moet ook de harmonische vervorming worden beoordeeld.</p></div></div>
    </section>
    <div class="ac-cosphi-safety"><b>Veiligheid en toestelverschillen</b><p>Deze uitleg en simulatie zijn geen aansluit- of werkvergunning. Meet niet zelfstandig aan netspanning. Gebruik uitsluitend de goedgekeurde oefenopstelling en handleiding; exacte klemnamen, meetcategorie, directe aansluiting en CT-verhouding verschillen per toestel. Bij een CT: houd de secundaire kring volgens de fabrikantprocedure gesloten; open die niet terwijl er primaire stroom loopt.</p></div>
  </section>`;
}

function rlcExpansionPage() {
  const advancedMarkup = rlcAdvancedExpansionMarkup();
  const advancedStart = advancedMarkup.indexOf('<section class="panel ac-rlc-content">');
  const advancedEnd = advancedMarkup.lastIndexOf('</section>');
  const advancedContent = advancedStart >= 0 && advancedEnd > advancedStart
    ? advancedMarkup.slice(advancedStart + '<section class="panel ac-rlc-content">'.length, advancedEnd).replace(source, '')
    : '<p>De extra RLC-verdieping kon niet worden geladen.</p>';
  return `${intro(11, 'R, L en C stap voor stap', 'Begin eenvoudig: één bron en één onderdeel in een gesloten wisselstroomkring. Vergelijk eerst R, daarna L en tot slot C.')}
  <section class="panel ac-rlc-content ac-rlc-beginner-content">
    <div class="ac-rlc-opening"><span>EERST DE BASIS · DAARNA PAS DE COMBINATIE</span><h3>Wat gebeurt er met de stroom?</h3><p>We houden de bronspanning <b>U</b> in elk vectorplaatje vast als referentie: de blauwe pijl wijst naar rechts. De groene pijl toont de stroom <b>I</b>. Kijk alleen naar de <strong>richting en hoek</strong>; de pijllengtes zijn schematisch en geen vergelijking tussen volt en ampère.</p></div>
    <div class="ac-rlc-before-after"><b>Voor- en naijlen lezen</b><p><strong>Voorijlen</strong> betekent: de stroom komt eerder in de sinuscyclus — in het vectorplaatje staat I boven U (+90°). <strong>Naijlen</strong> betekent: de stroom komt later — I staat onder U (−90°). Een hoek van 90° is een kwart periode; bij 50 Hz is dat 5 ms.</p></div>
    <section class="ac-rlc-sequence" aria-label="R-, L- en C-kring in drie stappen">
      ${rlcBasicStep('R', '01', 'Weerstand · in fase', 'U en I tegelijk · 0°', 'Bij een ideale weerstand veranderen spanning en stroom tegelijk. Hun nuldoorgangen en toppen vallen samen: er is geen voor- of naijlen.', 'Vector: de pijlen U en I wijzen dezelfde kant op.')}
      ${rlcBasicStep('L', '02', 'Spoel · stroom naijlt', 'I loopt 90° achter op U', 'Bij een ideale spoel komt de stroom later dan de spanning. Als U als referentie naar rechts wijst, staat de I-pijl 90° lager.', 'Onthoud: bij L loopt de stroom na.')}
      ${rlcBasicStep('C', '03', 'Condensator · stroom voorijlt', 'I loopt 90° voor op U', 'Bij een ideale condensator komt de stroom eerder dan de spanning. Met U naar rechts staat de I-pijl 90° hoger.', 'Onthoud: bij C loopt de stroom voor.')}
    </section>
    <div class="ac-rlc-recap"><h3>In één oogopslag</h3><div class="ac-rlc-recap-grid"><article><b>R · weerstand</b><span>U en I in fase</span><strong>0°</strong></article><article><b>L · spoel</b><span>I naijlt op U</span><strong>−90°</strong></article><article><b>C · condensator</b><span>I voorijlt op U</span><strong>+90°</strong></article></div><p>Deze 0° en ±90°-regels gelden voor <strong>ideale, enkelvoudige</strong> onderdelen. Een echte spoel of condensator heeft ook verliezen; een combinatie van R, L en C vraagt een volgend analysestapje.</p></div>
    ${cosPhiMeterMarkup()}
    <details class="ac-rlc-advanced"><summary><span>OPTIONEEL · EXTRA VERDIEPING</span><b>Wat verandert als R, L en C samen in serie of parallel staan?</b><small>Open dit pas nadat de drie basisvectoren duidelijk zijn. Hier staan de uitgebreidere uitleg, berekeningen en simulaties.</small></summary><div class="ac-rlc-advanced-body">${advancedContent}</div></details>
    ${note('Model en veiligheid', 'De drie voorbeelden zijn ideale leermodellen. Sluit nooit zelf een RLC-keten op het elektriciteitsnet aan. Resonantie kan onderdelen extra belasten; echte proeven mogen alleen met een goedgekeurde veilige opstelling en onder begeleiding van de leerkracht.', true)}
    ${source}
  </section>
  <dialog class="ac-rlc-lightbox" id="acRlcLightbox" aria-labelledby="acRlcLightboxTitle"><div class="ac-rlc-lightbox-head"><div><span>VERGROOT BEELD</span><h2 id="acRlcLightboxTitle">Diagram</h2></div><button type="button" id="acRlcLightboxClose" aria-label="Sluit de vergroting">×</button></div><div class="ac-rlc-lightbox-stage" id="acRlcLightboxStage"></div><p class="ac-rlc-lightbox-caption" id="acRlcLightboxCaption"></p></dialog>${finish()}`;
}


function initCosPhiMeter() {
  const root = document.getElementById('cosPhiLesson');
  const angle = document.getElementById('cosPhiAngle');
  const voltage = document.getElementById('cosPhiVoltage');
  const current = document.getElementById('cosPhiCurrent');
  const measureButton = document.getElementById('cosPhiMeasure');
  if (!root || !angle || !voltage || !current || !measureButton || root.dataset.cosPhiReady) return;
  root.dataset.cosPhiReady = 'true';
  const angleOut = document.getElementById('cosPhiAngleValue');
  const voltageOut = document.getElementById('cosPhiVoltageValue');
  const currentOut = document.getElementById('cosPhiCurrentValue');
  const reading = document.getElementById('cosPhiReading');
  const direction = document.getElementById('cosPhiDirection');
  const measuredAngle = document.getElementById('cosPhiMeasuredAngle');
  const apparent = document.getElementById('cosPhiApparent');
  const active = document.getElementById('cosPhiActive');
  const reactive = document.getElementById('cosPhiReactive');
  const measuredUI = document.getElementById('cosPhiMeasuredUI');
  const status = document.getElementById('cosPhiStatus');
  const meterFace = root.querySelector('.ac-cosphi-meter-face');
  const presets = [...root.querySelectorAll('[data-cosphi-preset]')];
  const fmt = (value, digits=1) => Number(value).toLocaleString('nl-BE', {minimumFractionDigits:digits, maximumFractionDigits:digits});
  const angleText = value => `${Number(value) > 0 ? '+' : ''}${fmt(value,0)}°`;
  let hasMeasurement = false;

  function updateInputs() {
    const phi = Number(angle.value);
    angleOut.textContent = angleText(phi);
    voltageOut.textContent = `${fmt(Number(voltage.value),0)} V`;
    currentOut.textContent = `${fmt(Number(current.value),1)} A`;
    angle.setAttribute('aria-valuetext', `${angleText(phi)}; ${phi > 0 ? 'inductief, stroom naijlt' : phi < 0 ? 'capacitief, stroom voorijlt' : 'in fase'}`);
    presets.forEach(button => {
      const selected = Number(button.dataset.cosphiPreset) === phi;
      button.setAttribute('aria-pressed', String(selected));
      button.classList.toggle('is-selected', selected);
    });
  }
  function invalidateMeasurement() {
    hasMeasurement = false;
    reading.textContent = '—';
    direction.textContent = 'WACHT OP METING';
    measuredAngle.textContent = '—';
    apparent.textContent = '—';
    active.textContent = '—';
    reactive.textContent = '—';
    measuredUI.textContent = '—';
    meterFace.classList.remove('is-ready');
    status.textContent = 'Instellingen aangepast. Druk op MEET om een nieuwe waarde af te lezen.';
  }
  function measure() {
    const U = Number(voltage.value), I = Number(current.value), phiDeg = Number(angle.value);
    const phi = phiDeg * Math.PI / 180;
    const S = U * I;
    let cosPhi = Math.abs(Math.cos(phi));
    if (cosPhi < .005) cosPhi = 0;
    const P = S * cosPhi;
    let Q = S * Math.sin(phi);
    if (Math.abs(Q) < .5) Q = 0;
    const phaseLabel = phiDeg > .5 ? 'INDUCTIEF · I NAIJLT' : phiDeg < -.5 ? 'CAPACITIEF · I VOORIJLT' : 'RESISTIEF · IN FASE';
    reading.textContent = fmt(cosPhi,2);
    direction.textContent = phaseLabel;
    measuredAngle.textContent = angleText(phiDeg);
    apparent.textContent = `${fmt(S,0)} VA`;
    active.textContent = `${fmt(P,0)} W`;
    reactive.textContent = `${Q > 0 ? '+' : Q < 0 ? '−' : ''}${fmt(Math.abs(Q),0)} var`;
    measuredUI.textContent = `${fmt(U,0)} V · ${fmt(I,1)} A`;
    meterFace.classList.add('is-ready');
    status.textContent = `Meting voltooid: cos φ = ${fmt(cosPhi,2)} · ${phaseLabel.toLowerCase()}. Vergelijk met de belasting en de meetcondities.`;
    hasMeasurement = true;
  }

  angle.addEventListener('input', () => { updateInputs(); invalidateMeasurement(); });
  voltage.addEventListener('input', () => { updateInputs(); invalidateMeasurement(); });
  current.addEventListener('input', () => { updateInputs(); invalidateMeasurement(); });
  presets.forEach(button => button.addEventListener('click', () => {
    angle.value = button.dataset.cosphiPreset;
    updateInputs();
    invalidateMeasurement();
  }));
  measureButton.addEventListener('click', measure);
  updateInputs();
  if (!hasMeasurement) status.textContent = 'Kies een voorbeeld of stel φ in; druk daarna op MEET.';
}

function initRlcBasicZoom() {
  const root = document.querySelector('.ac-rlc-beginner-content');
  const dialog = document.getElementById('acRlcLightbox');
  const stage = document.getElementById('acRlcLightboxStage');
  const heading = document.getElementById('acRlcLightboxTitle');
  const caption = document.getElementById('acRlcLightboxCaption');
  const closeButton = document.getElementById('acRlcLightboxClose');
  if (!root || !dialog || !stage || !heading || !caption || !closeButton || root.dataset.rlcZoomReady) return;
  root.dataset.rlcZoomReady = 'true';
  let trigger = null;
  const close = () => {
    if (typeof dialog.close === 'function' && dialog.open) dialog.close();
    else {
      dialog.removeAttribute('open');
      stage.replaceChildren();
      if (trigger && trigger.isConnected) trigger.focus({preventScroll:true});
      trigger = null;
    }
  };
  closeButton.addEventListener('click', close);
  dialog.addEventListener('click', event => { if (event.target === dialog) close(); });
  dialog.addEventListener('close', () => {
    stage.replaceChildren();
    if (trigger && trigger.isConnected) trigger.focus({preventScroll:true});
    trigger = null;
  });
  root.addEventListener('click', event => {
    const button = event.target.closest('[data-rlc-zoom]');
    if (!button || !root.contains(button)) return;
    const original = button.closest('figure')?.querySelector('svg');
    if (!original) return;
    const clone = original.cloneNode(true);
    const token = `zoom${Math.random().toString(36).slice(2)}`;
    const idMap = new Map();
    clone.querySelectorAll('[id]').forEach(node => {
      const oldId = node.id, newId = `${oldId}-${token}`;
      idMap.set(oldId, newId);
      node.id = newId;
    });
    [clone, ...clone.querySelectorAll('*')].forEach(node => {
      [...node.attributes].forEach(attribute => {
        let value = attribute.value;
        idMap.forEach((newId, oldId) => { value = value.split(`#${oldId}`).join(`#${newId}`); });
        if (value !== attribute.value) node.setAttribute(attribute.name, value);
      });
    });
    clone.classList.add('ac-rlc-lightbox-svg');
    stage.replaceChildren(clone);
    heading.textContent = button.dataset.zoomTitle || 'Vergroot diagram';
    caption.textContent = button.dataset.zoomCaption || original.getAttribute('aria-label') || '';
    trigger = button;
    if (typeof dialog.showModal === 'function') dialog.showModal();
    else dialog.setAttribute('open', '');
    closeButton.focus({preventScroll:true});
  });
}

function rlcSetText(id, text) {
  const element = document.getElementById(id);
  if (element) element.textContent = text;
}

function rlcDrawWave(svg, currentPhase, mode) {
  if (!svg) return;
  const title = mode === 'series' ? 'Serie-RLC: bronspanning en bronstroom' : 'Parallel-RLC: bronspanning en bronstroom';
  svg.setAttribute('aria-label', `${title}. De twee golven zijn op een eigen schaal getekend; het faseverschil is zichtbaar.`);
  const vertical = [60, 135, 210, 285, 360, 435, 510, 585, 660].map(x => `<path d="M${x} 28V222"/>`).join('');
  svg.innerHTML = `<title>${title}</title><g class="ac-rlc-grid"><path d="M60 55H660M60 90H660M60 125H660M60 160H660M60 195H660"/>${vertical}</g><path class="ac-rlc-wave-axis" d="M60 125H670M60 30V220"/><path class="ac-utrace" d="${sinePath(60, 600, 125, 67, 2)}"/><path class="ac-itrace" d="${sinePath(60, 600, 125, 67, 2, currentPhase)}"/><text class="ac-rlc-wave-label ac-rlc-wave-label-u" x="72" y="43">u(t)</text><text class="ac-rlc-wave-label ac-rlc-wave-label-i" x="115" y="43">i(t)</text><text class="ac-rlc-wave-tick" x="60" y="245" text-anchor="middle">0</text><text class="ac-rlc-wave-tick" x="210" y="245" text-anchor="middle">½T</text><text class="ac-rlc-wave-tick" x="360" y="245" text-anchor="middle">T</text><text class="ac-rlc-wave-tick" x="510" y="245" text-anchor="middle">1½T</text><text class="ac-rlc-wave-tick" x="660" y="245" text-anchor="middle">2T</text><text class="ac-rlc-wave-tick" x="686" y="131">t</text>`;
}

function rlcArrowDefs(prefix) {
  return `<defs>
    <marker id="${prefix}ArrowU" markerWidth="9" markerHeight="9" refX="8" refY="4.5" orient="auto"><path d="M0 0L9 4.5L0 9Z" fill="#347ccc"/></marker>
    <marker id="${prefix}ArrowR" markerWidth="9" markerHeight="9" refX="8" refY="4.5" orient="auto"><path d="M0 0L9 4.5L0 9Z" fill="#df8b35"/></marker>
    <marker id="${prefix}ArrowL" markerWidth="9" markerHeight="9" refX="8" refY="4.5" orient="auto"><path d="M0 0L9 4.5L0 9Z" fill="#8960c8"/></marker>
    <marker id="${prefix}ArrowC" markerWidth="9" markerHeight="9" refX="8" refY="4.5" orient="auto"><path d="M0 0L9 4.5L0 9Z" fill="#18858a"/></marker>
  </defs>`;
}

function rlcVectorAxes(originX, originY) {
  return `<g class="ac-rlc-phasor-axes"><path d="M30 ${originY}H415M${originX} 20V270"/><text x="405" y="${originY - 8}" text-anchor="end">in fase</text><text x="${originX + 8}" y="30">+90°</text><text x="${originX + 8}" y="265">−90°</text></g>`;
}

function rlcDrawSeriesPhasor(svg, U, UR, UL, UC) {
  if (!svg) return;
  const ox = 145, oy = 145, scale = 132 / Math.max(U, UR, UL, UC, 0.01);
  const xR = ox + UR * scale, yL = oy - UL * scale, yEnd = oy - (UL - UC) * scale;
  svg.setAttribute('aria-label', `Fasordiagram serie-RLC. UR ${num(UR, 2)} volt, UL ${num(UL, 2)} volt, UC ${num(UC, 2)} volt en bronspanning ${num(U, 2)} volt effectieve waarde.`);
  svg.innerHTML = `<title>Fasordiagram van spanningen in een serie-RLC-keten</title>${rlcArrowDefs('rlcSeries')}${rlcVectorAxes(ox, oy)}
    <circle class="ac-rlc-phasor-origin" cx="${ox}" cy="${oy}" r="4"/>
    <path class="ac-rlc-vector-r" d="M${ox} ${oy}L${xR} ${oy}" marker-end="url(#rlcSeriesArrowR)"/>
    <path class="ac-rlc-vector-l" d="M${xR} ${oy}L${xR} ${yL}" marker-end="url(#rlcSeriesArrowL)"/>
    <path class="ac-rlc-vector-c" d="M${xR} ${yL}L${xR} ${yEnd}" marker-end="url(#rlcSeriesArrowC)"/>
    <path class="ac-rlc-vector-u" d="M${ox} ${oy}L${xR} ${yEnd}" marker-end="url(#rlcSeriesArrowU)"/>
    <text class="ac-rlc-phasor-origin-label" x="${ox - 9}" y="${oy + 18}" text-anchor="end">0</text>`;
}

function rlcDrawParallelPhasor(svg, IR, IL, IC, Itotal) {
  if (!svg) return;
  const ox = 145, oy = 145, scale = 132 / Math.max(IR, IL, IC, Itotal, 0.001);
  const xR = ox + IR * scale, yC = oy - IC * scale, yEnd = oy - (IC - IL) * scale;
  svg.setAttribute('aria-label', `Fasordiagram parallel-RLC. IR ${num(IR, 3)} ampère, IL ${num(IL, 3)} ampère, IC ${num(IC, 3)} ampère en bronstroom ${num(Itotal, 3)} ampère.`);
  svg.innerHTML = `<title>Fasordiagram van takstromen in een parallel-RLC-keten</title>${rlcArrowDefs('rlcParallel')}${rlcVectorAxes(ox, oy)}
    <circle class="ac-rlc-phasor-origin" cx="${ox}" cy="${oy}" r="4"/>
    <path class="ac-rlc-vector-r" d="M${ox} ${oy}L${xR} ${oy}" marker-end="url(#rlcParallelArrowR)"/>
    <path class="ac-rlc-vector-c" d="M${ox} ${oy}L${ox} ${yC}" marker-end="url(#rlcParallelArrowC)"/>
    <path class="ac-rlc-vector-l" d="M${ox} ${oy}L${ox} ${oy + IL * scale}" marker-end="url(#rlcParallelArrowL)"/>
    <path class="ac-rlc-vector-u" d="M${ox} ${oy}L${xR} ${yEnd}" marker-end="url(#rlcParallelArrowU)"/>
    <text class="ac-rlc-phasor-origin-label" x="${ox - 9}" y="${oy + 18}" text-anchor="end">0</text>`;
}

function initRlcSimulation(kind) {
  const series = kind === 'series';
  const prefix = series ? 'S' : 'P';
  const root = document.getElementById(`rlc${prefix}Sim`);
  if (!root) return;
  const read = suffix => Number(document.getElementById(`rlc${prefix}${suffix}`).value);
  const setOutput = (suffix, text) => rlcSetText(`rlc${prefix}${suffix}Value`, text);
  const frequency = document.getElementById(`rlc${prefix}F`);

  function update() {
    const R = read('R');
    const L = read('L') / 1000;
    const C = read('C') / 1000000;
    const U = read('U');
    const f = read('F');
    const omega = 2 * Math.PI * f;
    const XL = omega * L;
    const XC = 1 / (omega * C);
    const f0 = 1 / (2 * Math.PI * Math.sqrt(L * C));
    const periodMs = 1000 / f;
    const wave = document.getElementById(`rlc${prefix}Wave`);
    const phasor = document.getElementById(`rlc${prefix}Phasor`);
    let phase;
    let status;

    setOutput('R', `${num(R, 0)} Ω`);
    setOutput('L', `${num(L * 1000, 0)} mH`);
    setOutput('C', `${num(C * 1000000, 0)} µF`);
    setOutput('U', `${num(U, 0)} Veff`);
    setOutput('F', `${num(f, 1)} Hz`);
    rlcSetText(`rlc${prefix}F0`, `${num(f0, 1)} Hz`);

    if (series) {
      const X = XL - XC;
      const Z = Math.hypot(R, X);
      const I = U / Z;
      const UR = I * R;
      const UL = I * XL;
      const UC = I * XC;
      const phi = Math.atan2(X, R);
      const phiDeg = phi * 180 / Math.PI;
      const P = I * I * R;
      phase = -phi;
      rlcSetText(`rlc${prefix}Reactance`, `${num(XL, 2)} Ω · ${num(XC, 2)} Ω`);
      rlcSetText(`rlc${prefix}Impedance`, `${num(Z, 2)} Ω`);
      rlcSetText(`rlc${prefix}Current`, `${num(I, 3)} A`);
      rlcSetText(`rlc${prefix}Voltages`, `${num(UR, 2)} V · ${num(UL, 2)} V · ${num(UC, 2)} V`);
      rlcSetText(`rlc${prefix}Power`, `${phiDeg > 0 ? '+' : ''}${num(phiDeg, 1)}° · ${num(P, 2)} W`);
      const near = Math.abs(f - f0) <= Math.max(0.2, f0 * 0.01);
      status = near
        ? 'Bijna in resonantie: spanning en stroom zijn nagenoeg in fase; de bronstroom is maximaal rond f₀.'
        : XL > XC
          ? `Netto inductief: de stroom loopt ${num(Math.abs(phiDeg), 1)}° achter op de bronspanning.`
          : `Netto capacitief: de stroom loopt ${num(Math.abs(phiDeg), 1)}° voor op de bronspanning.`;
      rlcDrawSeriesPhasor(phasor, U, UR, UL, UC);
    } else {
      const IR = U / R;
      const IL = U / XL;
      const IC = U / XC;
      const I = Math.hypot(IR, IC - IL);
      const Z = U / I;
      const phi = Math.atan2(IC - IL, IR);
      const phiDeg = phi * 180 / Math.PI;
      const P = U * U / R;
      phase = phi;
      rlcSetText(`rlc${prefix}Branches`, `${num(IR, 3)} A · ${num(IL, 3)} A · ${num(IC, 3)} A`);
      rlcSetText(`rlc${prefix}Current`, `${num(I, 3)} A`);
      rlcSetText(`rlc${prefix}Impedance`, `${num(Z, 2)} Ω`);
      rlcSetText(`rlc${prefix}Power`, `${phiDeg > 0 ? '+' : ''}${num(phiDeg, 1)}° · ${num(P, 2)} W`);
      const near = Math.abs(f - f0) <= Math.max(0.2, f0 * 0.01);
      status = near
        ? 'Bijna in resonantie: de ideale takstromen heffen elkaar nagenoeg op; de bronstroom is minimaal rond f₀.'
        : IC > IL
          ? `Netto capacitief: de bronstroom loopt ${num(Math.abs(phiDeg), 1)}° voor op de spanning.`
          : `Netto inductief: de bronstroom loopt ${num(Math.abs(phiDeg), 1)}° achter op de spanning.`;
      rlcDrawParallelPhasor(phasor, IR, IL, IC, I);
    }
    rlcSetText(`rlc${prefix}Status`, `${status} Periode T = ${num(periodMs, 2)} ms.`);
    rlcDrawWave(wave, phase, kind);
    const tolerance = Math.max(0.25, f0 * 0.002);
    root.querySelectorAll(`[data-rlc-preset="${prefix}"]`).forEach(button => {
      const position = button.dataset.rlcPosition;
      const target = position === 'below' ? f0 * 0.6 : position === 'above' ? f0 * 1.4 : f0;
      button.setAttribute('aria-pressed', String(Math.abs(f - target) <= tolerance));
    });
  }

  root.querySelectorAll('input[type="range"]').forEach(input => input.addEventListener('input', update));
  root.querySelectorAll(`[data-rlc-preset="${prefix}"]`).forEach(button => {
    button.addEventListener('click', () => {
      const L = read('L') / 1000;
      const C = read('C') / 1000000;
      const f0 = 1 / (2 * Math.PI * Math.sqrt(L * C));
      const multiplier = button.dataset.rlcPosition === 'below' ? 0.6 : button.dataset.rlcPosition === 'above' ? 1.4 : 1;
      const step = Number(frequency.step) || 0.1;
      const target = Math.max(Number(frequency.min), Math.min(Number(frequency.max), f0 * multiplier));
      frequency.value = (Math.round(target / step) * step).toFixed(1);
      update();
    });
  });
  update();
}

function initRlcSeries() {
  initRlcSimulation('series');
}

function initRlcParallel() {
  initRlcSimulation('parallel');
}
