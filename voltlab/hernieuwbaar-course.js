/* TSmartLabs · Module 19 · vereenvoudigde leerroute bij LPD 28 */
(() => {
  'use strict';

  const esc = (value) => String(value).replace(/[&<>"']/g, (char) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[char]);

  const stepLabels = ['Ontdek', 'Begrijp', 'Probeer'];

  function cards(items) {
    return `<div class="m19-simple-cards">${items.map((item, index) => `
      <article class="m19-simple-card">
        <span class="m19-simple-card-index">${esc(item.label || String(index + 1).padStart(2, '0'))}</span>
        <h3>${esc(item.title)}</h3><p>${esc(item.text)}</p>
      </article>`).join('')}
    </div>`;
  }

  function flow(items, label = 'Energieroute') {
    return `<div class="m19-simple-flow" role="list" aria-label="${esc(label)}">${items.map((item, index) => `
      <div class="m19-simple-flow-item" role="listitem">
        <span class="m19-simple-flow-label">${esc(item.label || `STAP ${index + 1}`)}</span>
        <b>${esc(item.title)}</b><small>${esc(item.text)}</small>
      </div>${index < items.length - 1 ? '<span class="m19-simple-arrow" aria-hidden="true">→</span>' : ''}`).join('')}
    </div>`;
  }

  function note(title, text, type = '') {
    return `<aside class="m19-simple-note ${type ? `is-${esc(type)}` : ''}"><b>${esc(title)}</b><p>${esc(text)}</p></aside>`;
  }

  function question(prompt, options) {
    return `<section class="m19-simple-question" data-m19-question aria-labelledby="m19QuestionTitle">
      <span class="m19-simple-kicker">KORTE CHECK</span>
      <h3 id="m19QuestionTitle">${esc(prompt)}</h3>
      <div class="m19-simple-options">${options.map((option, index) => `
        <button type="button" data-m19-answer data-correct="${Boolean(option.correct)}" data-feedback="${esc(option.feedback)}" aria-pressed="false">
          <span class="m19-option-letter">${String.fromCharCode(65 + index)}</span><span>${esc(option.text)}</span>
        </button>`).join('')}
      </div>
      <p class="m19-simple-feedback" aria-live="polite"></p>
    </section>`;
  }

  const scenarioPresets = {
    sunny: {sun: 82, wind: 24, home: 38, battery: true, ev: false},
    windy: {sun: 18, wind: 86, home: 58, battery: true, ev: true},
    night: {sun: 0, wind: 22, home: 64, battery: true, ev: false}
  };

  function energyLab(preset = 'sunny') {
    const values = scenarioPresets[preset] || scenarioPresets.sunny;
    return `<section class="m19-viz-shell m19-energy-lab" data-m19-energy-lab data-preset="${esc(preset)}" aria-labelledby="m19EnergyHeading">
      <div class="m19-viz-heading">
        <div><span class="m19-viz-eyebrow">INTERACTIEF ENERGIEBEELD</span><h3 id="m19EnergyHeading">Volg de energie door de woning</h3><p>Verander het weer of het gebruik. De lichtlijnen tonen een mogelijke energieroute.</p></div>
        <span class="m19-live-chip"><i></i> MODEL LIVE</span>
      </div>
      <div class="m19-energy-layout">
        <div class="m19-energy-canvas" tabindex="0" role="region" aria-label="Energiediagram; schuif horizontaal om de volledige visualisatie te bekijken">
          <div class="m19-energy-canvas-head"><span>FUNCTIONEEL BLOKSCHEMA</span><span>geen bedradingsplan</span></div>
          <svg class="m19-energy-svg" viewBox="0 0 1000 560" role="img" aria-labelledby="m19EnergyTitle m19EnergyDesc">
            <title id="m19EnergyTitle">Energieroute van zon en wind naar een woning</title>
            <desc id="m19EnergyDesc">Zonnepanelen en een windturbine kunnen energie leveren aan de woning. Een thuisbatterij kan energie opslaan, een laadpaal kan een auto laden en het elektriciteitsnet kan energie leveren of opnemen. De gebruiker kan de situatie instellen.</desc>
            <defs>
              <linearGradient id="m19EnergyBack" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#122b26"/><stop offset=".55" stop-color="#18352e"/><stop offset="1" stop-color="#203c35"/></linearGradient>
              <linearGradient id="m19SolarPanelFill" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#77bbd2"/><stop offset="1" stop-color="#315b73"/></linearGradient>
              <linearGradient id="m19HomeFill" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#f4f7ec"/><stop offset="1" stop-color="#dce9d6"/></linearGradient>
              <linearGradient id="m19BatteryFillGrad" x1="0" y1="1" x2="0" y2="0"><stop stop-color="#84b65f"/><stop offset="1" stop-color="#d2e48d"/></linearGradient>
              <filter id="m19EnergyGlow" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="5" result="blur"/><feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
              <pattern id="m19EnergyGrid" width="34" height="34" patternUnits="userSpaceOnUse"><path d="M34 0H0V34" fill="none" stroke="#d4ead9" stroke-opacity=".045" stroke-width="1"/></pattern>
              <marker id="m19EnergyArrow" markerWidth="9" markerHeight="9" refX="7" refY="4.5" orient="auto"><path d="M0 0 9 4.5 0 9z" fill="#fff"/></marker>
            </defs>
            <rect width="1000" height="560" rx="18" fill="url(#m19EnergyBack)"/>
            <rect width="1000" height="560" rx="18" fill="url(#m19EnergyGrid)"/>
            <circle cx="500" cy="270" r="184" fill="#9ec99d" opacity=".055"/>
            <g class="m19-energy-paths" aria-hidden="true">
              <path id="m19FlowSolar" class="m19-energy-path pv" d="M278 145 C324 151 334 203 383 232"/>
              <path id="m19FlowWind" class="m19-energy-path wind" d="M722 145 C676 151 666 203 617 232"/>
              <path id="m19FlowBatteryCharge" class="m19-energy-path battery" d="M382 319 C345 350 327 378 278 397"/>
              <path id="m19FlowBatteryUse" class="m19-energy-path battery reverse" d="M278 388 C328 360 346 335 382 308"/>
              <path id="m19FlowEV" class="m19-energy-path ev" d="M617 307 C659 320 677 356 722 382"/>
              <path id="m19FlowGridIn" class="m19-energy-path grid reverse" d="M500 432 C500 406 500 392 500 365"/>
              <path id="m19FlowGridOut" class="m19-energy-path grid" d="M500 366 C500 392 500 406 500 432"/>
            </g>
            <g class="m19-energy-node source-node">
              <rect class="m19-node-card" x="45" y="42" width="235" height="145" rx="19"/>
              <circle cx="83" cy="82" r="19" class="m19-sun-disc"/><path d="M83 52v-9M83 121v-9M53 82h-9M122 82h-9M62 61l-7-7M111 110l-7-7M104 61l7-7M55 110l7-7" class="m19-sun-rays"/>
              <text x="117" y="77" class="m19-svg-overline">ZONLICHT</text><text x="117" y="98" class="m19-svg-title">PV-panelen</text>
              <path d="M69 128h92l-8 35H62z" fill="url(#m19SolarPanelFill)" stroke="#9bc8d5" stroke-width="1.4"/>
              <path d="M92 128 86 163M116 128l-3 35M140 128l-1 35M65 145h91" fill="none" stroke="#c6e5ed" stroke-opacity=".6" stroke-width="1"/>
              <text id="m19PVState" x="177" y="145" class="m19-svg-status">veel licht</text><text x="177" y="161" class="m19-svg-tiny">bron</text>
            </g>
            <g class="m19-energy-node source-node">
              <rect class="m19-node-card" x="720" y="42" width="235" height="145" rx="19"/>
              <text x="746" y="78" class="m19-svg-overline">WIND</text><text x="746" y="99" class="m19-svg-title">Windturbine</text>
              <path d="M852 115 840 166h24z" class="m19-turbine-mast"/><g transform="translate(851 112)"><g id="m19EnergyRotor"><path d="M0 0-4-40Q0-57 4-40Z" class="m19-turbine-blade"/><path d="M0 0-4-40Q0-57 4-40Z" transform="rotate(120)" class="m19-turbine-blade"/><path d="M0 0-4-40Q0-57 4-40Z" transform="rotate(240)" class="m19-turbine-blade"/></g></g><circle cx="851" cy="112" r="6" class="m19-turbine-hub"/>
              <text id="m19WindNodeState" x="746" y="151" class="m19-svg-status">matige wind</text><text x="746" y="167" class="m19-svg-tiny">beweging → generator</text>
            </g>
            <g class="m19-energy-node home-node">
              <rect class="m19-home-shell" x="350" y="188" width="300" height="183" rx="22"/>
              <path d="M392 254 500 207l108 47" fill="none" stroke="#e8f0dc" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/>
              <path d="M412 252v87h176v-87" fill="url(#m19HomeFill)" stroke="#afc3a8" stroke-width="2"/>
              <rect x="478" y="293" width="44" height="46" rx="6" fill="#9ab88d"/><rect x="432" y="269" width="30" height="27" rx="4" fill="#9ac1c2"/><rect x="538" y="269" width="30" height="27" rx="4" fill="#9ac1c2"/>
              <circle id="m19HomeGlow" cx="500" cy="276" r="54" class="m19-home-core"/>
              <text x="500" y="355" text-anchor="middle" class="m19-home-label">WONING · GEBRUIK</text>
              <text id="m19HomeState" x="500" y="232" text-anchor="middle" class="m19-home-status">toestellen actief</text>
            </g>
            <g class="m19-energy-node">
              <rect class="m19-node-card" x="45" y="350" width="235" height="150" rx="19"/>
              <text x="70" y="382" class="m19-svg-overline">OPSLAAN</text><text x="70" y="405" class="m19-svg-title">Thuisbatterij</text>
              <rect x="72" y="423" width="75" height="51" rx="10" class="m19-battery-case"/><rect x="95" y="416" width="29" height="8" rx="3" class="m19-battery-cap-svg"/>
              <rect x="80" y="451" width="12" height="15" rx="3" class="m19-batt-cell"/><rect x="99" y="443" width="12" height="23" rx="3" class="m19-batt-cell"/><rect x="118" y="433" width="12" height="33" rx="3" class="m19-batt-cell"/>
              <text id="m19BatteryNodeState" x="166" y="449" class="m19-svg-status">kan laden</text><text x="166" y="466" class="m19-svg-tiny">tijdelijk bewaren</text>
            </g>
            <g class="m19-energy-node">
              <rect class="m19-node-card" x="720" y="350" width="235" height="150" rx="19"/>
              <text x="746" y="382" class="m19-svg-overline">LADEN</text><text x="746" y="405" class="m19-svg-title">Laadpaal + auto</text>
              <rect x="750" y="425" width="32" height="47" rx="8" class="m19-charger-box"/><path d="M764 434v13m-6 0h12m-6 0v10" class="m19-charger-mark"/>
              <path d="M788 447h13c5 0 7 4 7 9v4" class="m19-charger-cable"/>
              <path d="M808 461h75l-9-18c-2-5-6-8-12-8h-31c-6 0-10 3-13 8l-10 18z" class="m19-car-shape"/><circle cx="825" cy="464" r="7" class="m19-car-wheel"/><circle cx="866" cy="464" r="7" class="m19-car-wheel"/>
              <text id="m19EVNodeState" x="746" y="489" class="m19-svg-tiny">auto niet aangesloten</text>
            </g>
            <g class="m19-energy-node">
              <rect class="m19-node-card m19-grid-card" x="414" y="430" width="172" height="98" rx="18"/>
              <path d="M451 463h26m-13-13v38m-9-25 9 25 9-25m-18 7h18m-28 14h38" class="m19-grid-icon"/>
              <text x="492" y="466" class="m19-svg-overline">NET</text><text id="m19GridState" x="492" y="486" class="m19-svg-status">beschikbaar</text><text x="492" y="504" class="m19-svg-tiny">uitwisselen*</text>
            </g>
          </svg>
          <div class="m19-energy-legend"><span><i class="pv"></i>Zon</span><span><i class="wind"></i>Wind</span><span><i class="battery"></i>Opslag</span><span><i class="grid"></i>Net</span><span><i class="ev"></i>Laden</span></div>
        </div>
        <div class="m19-energy-controls">
          <div class="m19-control-block">
            <span class="m19-control-label">KIES EEN MOMENT</span>
            <div class="m19-scenario-buttons" role="group" aria-label="Kies een energiescenario">
              <button type="button" data-m19-scenario="sunny" aria-pressed="${preset === 'sunny'}">Zonnige middag</button>
              <button type="button" data-m19-scenario="windy" aria-pressed="${preset === 'windy'}">Winderige avond</button>
              <button type="button" data-m19-scenario="night" aria-pressed="${preset === 'night'}">Stille nacht</button>
            </div>
          </div>
          <div class="m19-range-control"><label for="m19HomeSun"><span><i class="sun-dot"></i>Zonlicht</span><b id="m19HomeSunLabel">${values.sun < 25 ? 'weinig' : values.sun < 65 ? 'matig' : 'veel'}</b></label><input id="m19HomeSun" type="range" min="0" max="100" value="${values.sun}" data-m19-energy-control="sun" aria-valuetext="${values.sun < 25 ? 'Weinig' : values.sun < 65 ? 'Matig' : 'Veel'} zonlicht"></div>
          <div class="m19-range-control"><label for="m19HomeWind"><span><i class="wind-dot"></i>Wind</span><b id="m19HomeWindLabel">${values.wind < 25 ? 'weinig' : values.wind < 65 ? 'matig' : 'veel'}</b></label><input id="m19HomeWind" type="range" min="0" max="100" value="${values.wind}" data-m19-energy-control="wind" aria-valuetext="${values.wind < 25 ? 'Weinig' : values.wind < 65 ? 'Matige' : 'Veel'} wind"></div>
          <div class="m19-range-control"><label for="m19HomeUse"><span><i class="home-dot"></i>Gebruik in huis</span><b id="m19HomeUseLabel">${values.home < 25 ? 'laag' : values.home < 65 ? 'gemiddeld' : 'hoog'}</b></label><input id="m19HomeUse" type="range" min="0" max="100" value="${values.home}" data-m19-energy-control="home" aria-valuetext="${values.home < 25 ? 'Laag' : values.home < 65 ? 'Gemiddeld' : 'Hoog'} verbruik in dit voorbeeld"></div>
          <div class="m19-energy-toggles">
            <button type="button" data-m19-energy-toggle="battery" aria-pressed="${values.battery}"><span class="m19-toggle-mark">✓</span> Thuisbatterij</button>
            <button type="button" data-m19-energy-toggle="ev" aria-pressed="${values.ev}"><span class="m19-toggle-mark">✓</span> Auto aan laadpaal</button>
          </div>
          <div class="m19-energy-readout"><span class="m19-control-label">WAT GEBEURT ER?</span><b id="m19EnergyStatus">Meer opwekking dan gebruik</b><p id="m19EnergyExplanation" aria-live="polite">Pas de schuifregelaars aan en volg de gekleurde energieroute.</p></div>
        </div>
      </div>
      <p class="m19-viz-footnote">De schuifregelaars tonen alleen een <b>kwalitatief model</b>; geen kW, kWh of instellingen van een echte installatie. *De richting en regeling hangen af van de opstelling.</p>
    </section>`;
  }

  function solarLab() {
    return `<section class="m19-viz-shell m19-solar-lab" data-m19-solar-lab aria-labelledby="m19SolarHeading">
      <div class="m19-viz-heading">
        <div><span class="m19-viz-eyebrow">VAN LICHT NAAR STROOM</span><h3 id="m19SolarHeading">Een PV-paneel vangt licht op</h3><p>Volg de lichtdeeltjes naar de PV-cel en de elektrische stroom naar de omvormer.</p></div>
        <span class="m19-viz-index">01 <i>/</i> 03</span>
      </div>
      <div class="m19-solar-stage" tabindex="0" role="region" aria-label="PV-cel en omvormer; schuif horizontaal voor het volledige diagram">
        <svg viewBox="0 0 980 390" role="img" aria-labelledby="m19SolarTitle m19SolarDesc">
          <title id="m19SolarTitle">Van zonlicht via een PV-cel naar een omvormer</title>
          <desc id="m19SolarDesc">Licht valt op een paneel. In de PV-cel kan elektrische lading in beweging komen. De uitgang is gelijkstroom; een omvormer past die voor veel woningsystemen aan.</desc>
          <defs>
            <linearGradient id="m19SolarScene" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#eff7f5"/><stop offset="1" stop-color="#f7f5e9"/></linearGradient>
            <linearGradient id="m19CellTop" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#477a9a"/><stop offset="1" stop-color="#274c6b"/></linearGradient>
            <linearGradient id="m19CellBottom" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#d5e7e2"/><stop offset="1" stop-color="#9fbcb4"/></linearGradient>
            <filter id="m19SolarGlow" x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur stdDeviation="5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
          </defs>
          <rect width="980" height="390" rx="17" fill="url(#m19SolarScene)"/>
          <circle cx="99" cy="101" r="41" fill="#f7cf72" opacity=".27"/><circle cx="99" cy="101" r="26" fill="#f3bd4f"/>
          <g class="m19-solar-rays"><path d="M99 52V35M99 167v-17M50 101H32m116 0h-17M64 66 51 53m96 96-13-13m0-70 13-13m-96 96-13 13"/></g>
          <text x="64" y="203" class="m19-solar-svg-label">ZONLICHT</text>
          <path id="m19SolarBeam" class="m19-solar-beam" d="M128 130 247 202"/>
          <circle class="m19-photon" cx="157" cy="147" r="5"/><circle class="m19-photon delay1" cx="189" cy="166" r="4"/><circle class="m19-photon delay2" cx="219" cy="185" r="3.5"/>
          <g class="m19-solar-roof">
            <path d="M206 243 320 178l127 65v13H206z" fill="#dfe9e5" stroke="#8ca8a1" stroke-width="2"/>
            <path d="M224 236 320 187l104 53-98 50z" fill="url(#m19CellTop)" stroke="#83b6c4" stroke-width="2"/>
            <path d="m254 221 100 54m-69-69-12 78m51-98-13 81m49-63-12 74" stroke="#b1d9df" stroke-opacity=".5" stroke-width="1.4"/>
            <text x="316" y="323" text-anchor="middle" class="m19-solar-svg-label">PV-PANEEL</text>
          </g>
          <path class="m19-solar-current" d="M432 249 C457 248 460 215 480 215"/>
          <g class="m19-cell-detail">
            <rect x="480" y="72" width="259" height="236" rx="18" fill="#fff" stroke="#d9e5df" stroke-width="2"/>
            <text x="505" y="104" class="m19-solar-kicker">VERGROOT</text><text x="505" y="128" class="m19-solar-heading">In de PV-cel</text>
            <rect x="508" y="153" width="201" height="49" rx="8" fill="url(#m19CellTop)"/>
            <rect x="508" y="202" width="201" height="55" rx="6" fill="url(#m19CellBottom)"/>
            <path d="M508 202h201" stroke="#f8d46f" stroke-width="4"/>
            <circle class="m19-electron e1" cx="542" cy="190" r="6"/><circle class="m19-electron e2" cx="591" cy="226" r="5"/><circle class="m19-electron e3" cx="650" cy="184" r="5"/>
            <path d="M526 168h160" class="m19-cell-field"/>
            <text x="520" y="180" class="m19-cell-small">licht</text><text x="520" y="282" class="m19-cell-caption">Licht brengt elektrische lading in beweging.</text>
          </g>
          <path class="m19-solar-wire" d="M709 226h48v-48h36"/>
          <g class="m19-inverter-node">
            <rect x="791" y="126" width="143" height="157" rx="19" fill="#18372f"/>
            <path d="M827 174h69" stroke="#dbe8d5" stroke-opacity=".45"/>
            <path class="m19-wave-form" d="M827 218c9 0 9-23 18-23s9 23 18 23 9-23 18-23 9 23 18 23"/>
            <text x="862" y="154" text-anchor="middle" class="m19-inverter-label">OMVORMER</text>
            <text x="862" y="251" text-anchor="middle" class="m19-inverter-small">DC → AC*</text>
          </g>
          <text x="862" y="316" text-anchor="middle" class="m19-solar-svg-label">NAAR DE WONING</text>
          <text x="862" y="337" text-anchor="middle" class="m19-solar-svg-tiny">*bij veel PV-systemen</text>
        </svg>
      </div>
      <div class="m19-solar-controls">
        <label for="m19SolarLight"><span><b>Zonlicht in dit voorbeeld</b><small>Schuif van weinig naar veel licht.</small></span><strong id="m19SolarLevel">Veel licht</strong></label>
        <input id="m19SolarLight" type="range" min="0" max="100" value="78" aria-valuetext="Veel licht">
        <div class="m19-solar-meter" role="meter" aria-label="Illustratieve PV-opwekking" aria-valuemin="0" aria-valuemax="100" aria-valuenow="78"><i id="m19SolarOutput"></i></div>
        <button type="button" class="m19-shade-button" data-m19-solar-shade aria-pressed="false"><span>◐</span> Schaduw op het paneel simuleren</button>
        <p id="m19SolarMessage" aria-live="polite">Meer licht kan in dit voorbeeld meer opwekking geven.</p>
      </div>
      <p class="m19-viz-footnote">De animatie legt het principe uit. De balk is geen meting of opbrengstberekening.</p>
    </section>`;
  }

  function windLab() {
    return `<section class="m19-viz-shell m19-wind-lab" data-m19-wind-lab aria-labelledby="m19WindHeading">
      <div class="m19-viz-heading">
        <div><span class="m19-viz-eyebrow">VAN WIND NAAR ELEKTRISCHE ENERGIE</span><h3 id="m19WindHeading">Beweging maakt een generator wakker</h3><p>De rotor draait; in de doorsnede verandert de beweging tussen magneet en spoel.</p></div>
        <span class="m19-viz-index">02 <i>/</i> 03</span>
      </div>
      <div class="m19-wind-visual" tabindex="0" role="region" aria-label="Windturbine en generator in doorsnede; schuif horizontaal voor het volledige diagram">
        <svg viewBox="0 0 1000 420" role="img" aria-labelledby="m19WindTitle m19WindDesc">
          <title id="m19WindTitle">Windturbine en doorsnede van een generator</title>
          <desc id="m19WindDesc">De wind laat de turbinewieken draaien. Een as drijft een eenvoudig model met een draaiende magneet en koperen spoelen aan. Een veranderend magnetisch veld kan spanning opwekken.</desc>
          <defs>
            <linearGradient id="m19WindSky" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#e9f4ef"/><stop offset="1" stop-color="#e7eef0"/></linearGradient>
            <linearGradient id="m19GenCase" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#294c43"/><stop offset="1" stop-color="#162f2b"/></linearGradient>
            <linearGradient id="m19Copper" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#f4c581"/><stop offset="1" stop-color="#d57d49"/></linearGradient>
            <filter id="m19GenGlow" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
          </defs>
          <rect width="1000" height="420" rx="17" fill="url(#m19WindSky)"/>
          <circle cx="174" cy="74" r="35" fill="#f4ce77" opacity=".75"/>
          <path d="M0 315c96-39 176-20 267 4 60 16 110 16 158-2v103H0z" fill="#d4e8d8"/>
          <path d="M0 350c118-22 181 20 273 9 48-6 90-29 152-13v74H0z" fill="#bdd8c8"/>
          <g class="m19-wind-air"><path d="M30 119h83m-70 17h62m-95 17h93"/><path d="M59 173h53"/></g>
          <path d="M177 143 157 338h40z" fill="#f8faf5" stroke="#789084" stroke-width="4"/>
          <path d="M177 143h82" stroke="#506d61" stroke-width="19" stroke-linecap="round"/>
          <circle cx="177" cy="143" r="10" fill="#d7e8db" stroke="#557264" stroke-width="4"/>
          <g transform="translate(177 143)"><g id="m19WindRotor">
            <path class="m19-wind-blade" d="M0 0c-6-23-14-58-9-91 2-11 15-13 19-2 9 30 1 68-10 93z"/>
            <path class="m19-wind-blade" transform="rotate(120)" d="M0 0c-6-23-14-58-9-91 2-11 15-13 19-2 9 30 1 68-10 93z"/>
            <path class="m19-wind-blade" transform="rotate(240)" d="M0 0c-6-23-14-58-9-91 2-11 15-13 19-2 9 30 1 68-10 93z"/>
            <circle cx="0" cy="0" r="11" class="m19-wind-hub"/>
          </g></g>
          <path d="M255 143h148" class="m19-wind-shaft"/><path d="M403 143h50" class="m19-wind-shaft m19-wind-shaft-dash"/>
          <text x="177" y="374" text-anchor="middle" class="m19-wind-svg-caption">WIND → WIEKEN → AS</text>
          <g class="m19-generator-cutaway">
            <rect x="438" y="70" width="405" height="274" rx="28" fill="url(#m19GenCase)"/>
            <text x="470" y="104" class="m19-gen-overline">DOORSNEDE · EENVOUDIG MODEL</text>
            <g transform="translate(645 217)">
              <path id="m19WindFlux" class="m19-flux-line" d="M-48-62c-126-31-146 75-87 124m135-124c126-31 146 75 87 124"/>
              <path class="m19-stator-coil" d="M-93-73c-53-23-82 11-82 73s29 96 82 73M93-73c53-23 82 11 82 73s-29 96-82 73"/>
              <path class="m19-coil-highlight" d="M-93-73c-53-23-82 11-82 73s29 96 82 73M93-73c53-23 82 11 82 73s-29 96-82 73"/>
              <g id="m19GeneratorMagnet"><rect x="-51" y="-26" width="51" height="52" rx="13" class="m19-magnet-n"/><rect x="0" y="-26" width="51" height="52" rx="13" class="m19-magnet-s"/><text x="-26" y="6" text-anchor="middle" class="m19-magnet-letter">N</text><text x="26" y="6" text-anchor="middle" class="m19-magnet-letter">S</text><circle r="7" class="m19-magnet-axis"/></g>
            </g>
            <text x="645" y="324" text-anchor="middle" class="m19-gen-label">DRAAIENDE MAGNEET</text>
            <text x="475" y="208" class="m19-coil-label">SPOEL</text><text x="772" y="208" class="m19-coil-label">SPOEL</text>
            <path d="M820 200h54v71h-40" class="m19-gen-wire"/>
            <rect x="802" y="265" width="104" height="49" rx="12" class="m19-output-card"/>
            <path class="m19-ac-wave" d="M819 289c8 0 8-12 16-12s8 12 16 12 8-12 16-12 8 12 16 12"/>
            <text x="854" y="335" text-anchor="middle" class="m19-gen-output-label">SPANNING</text>
          </g>
          <text x="470" y="382" class="m19-wind-svg-caption">BEWEGING → VERANDEREND MAGNEETVELD → SPANNING</text>
        </svg>
      </div>
      <div class="m19-wind-controls m19-wind-controls-rich">
        <div class="m19-wind-control-copy"><label for="m19WindSpeed">Verander de wind in het model</label><p>Volg tegelijk de rotor en de generator-magneet.</p></div>
        <input id="m19WindSpeed" type="range" min="0" max="100" step="1" value="48" aria-valuetext="Matige wind in dit voorbeeld">
        <div class="m19-wind-readout"><div class="m19-meter-labels"><span>weinig wind</span><span>meer wind</span></div><div class="m19-simple-meter" id="m19WindMeter" role="meter" aria-label="Illustratieve generatoruitgang" aria-valuemin="0" aria-valuemax="100" aria-valuenow="48"><span id="m19WindOutput"></span></div><b id="m19WindLevel">Matige wind</b></div>
        <p id="m19WindExplanation" aria-live="polite">De rotor draait in dit voorbeeld. De generator zet beweging om in elektrische energie.</p>
      </div>
      <div class="m19-generator-principle"><span class="m19-principle-icon">N · S</span><p><b>Magneet en spoel</b><br>Wanneer de magneet ten opzichte van de spoel beweegt, verandert het magnetisch veld in de spoel. Daardoor kan spanning worden opgewekt: elektromagnetische inductie.</p></div>
      <p class="m19-viz-footnote">Dit is een vergroot didactisch model. Windturbines kunnen andere generatortypes en extra omzetters gebruiken. De meter toont geen echte spanning of opbrengst.</p>
    </section>`;
  }

  function batteryLab() {
    return `<section class="m19-viz-shell m19-battery-demo is-day" data-m19-battery-lab aria-labelledby="m19BatteryHeading">
      <div class="m19-viz-heading">
        <div><span class="m19-viz-eyebrow">ENERGIE BEWAREN VOOR LATER</span><h3 id="m19BatteryHeading">De batterij verschuift energie in de tijd</h3><p>Vergelijk wat er kan gebeuren als de zon schijnt en wanneer de woning later energie vraagt.</p></div>
        <span class="m19-viz-index">03 <i>/</i> 03</span>
      </div>
      <div class="m19-battery-scene" tabindex="0" role="region" aria-label="Energieroute van zonnepanelen via batterij naar de woning; schuif horizontaal voor het volledige diagram">
        <svg viewBox="0 0 960 300" role="img" aria-labelledby="m19BatteryTitle m19BatteryDesc">
          <title id="m19BatteryTitle">Zonnepanelen, thuisbatterij en energiegebruik in de woning</title>
          <desc id="m19BatteryDesc">Een thuisbatterij kan bij beschikbaar overschot opladen en op een later moment een deel van de woningvraag helpen leveren.</desc>
          <defs><linearGradient id="m19BatterySceneBg" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#eef7f0"/><stop offset="1" stop-color="#f5f6eb"/></linearGradient><linearGradient id="m19CellFill" x1="0" y1="1" x2="0" y2="0"><stop stop-color="#5d9c64"/><stop offset="1" stop-color="#b7d979"/></linearGradient></defs>
          <rect width="960" height="300" rx="17" fill="url(#m19BatterySceneBg)"/>
          <path id="m19BatterySolarFlow" class="m19-battery-route charge-path" d="M248 151C310 151 333 151 383 151"/>
          <path id="m19BatteryHomeFlow" class="m19-battery-route discharge-path" d="M579 151C644 151 669 151 728 151"/>
          <g class="m19-battery-source">
            <rect x="45" y="62" width="205" height="174" rx="18" fill="#fff" stroke="#dce9dd" stroke-width="2"/>
            <circle cx="90" cy="105" r="22" fill="#f3c968"/><path d="M90 73v-10m0 84v-10m-32-32H48m84 0h-10m-55-23-8-8m62 62-8-8m0-46 8-8m-62 62-8 8" stroke="#d1a440" stroke-width="3" stroke-linecap="round"/>
            <path d="M73 148h119l-10 40H62z" fill="#47748a"/><path d="M101 148l-4 40m36-40-3 40m33-40-2 40m-92-20h111" stroke="#b4d8df" stroke-width="1.5" opacity=".8"/>
            <text x="148" y="102" class="m19-batt-kicker">OPWEKKEN</text><text x="148" y="124" class="m19-batt-node-title">PV-panelen</text>
            <text x="148" y="218" class="m19-batt-state">energie beschikbaar</text>
          </g>
          <g class="m19-battery-pack">
            <rect x="378" y="62" width="210" height="174" rx="23" fill="#fff" stroke="#cfded0" stroke-width="2"/>
            <rect x="415" y="96" width="136" height="99" rx="17" class="m19-pack-shell"/>
            <rect x="449" y="82" width="68" height="14" rx="5" class="m19-pack-cap"/>
            <g class="m19-pack-cells"><rect x="430" y="151" width="19" height="31" rx="5"/><rect x="458" y="140" width="19" height="42" rx="5"/><rect x="486" y="129" width="19" height="53" rx="5"/><rect x="514" y="118" width="19" height="64" rx="5"/></g>
            <text x="483" y="218" text-anchor="middle" class="m19-batt-state">TIJDELIJKE OPSLAG</text>
          </g>
          <g class="m19-battery-home">
            <rect x="724" y="62" width="190" height="174" rx="18" fill="#fff" stroke="#dce9dd" stroke-width="2"/>
            <path d="M757 135 817 94l61 41" fill="none" stroke="#5b7660" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
            <path d="M769 134v49h96v-49" fill="#e5efe0" stroke="#9ab09a" stroke-width="2"/><rect x="806" y="151" width="25" height="32" rx="4" fill="#91b081"/><rect x="780" y="146" width="17" height="16" rx="3" fill="#91c3c1"/>
            <text x="819" y="218" text-anchor="middle" class="m19-batt-state">WONING</text>
          </g>
        </svg>
      </div>
      <div class="m19-battery-dashboard">
        <div class="m19-battery-gauge" aria-label="Illustratieve hoeveelheid opgeslagen energie">
          <span class="m19-battery-cap"></span><div class="m19-battery-body"><i id="m19BatteryFill" style="height:76%"></i><span class="m19-battery-gauge-mark">ENERGIE<br>BEWAARD</span></div>
          <b id="m19BatteryPercent">Meer opgeslagen</b>
        </div>
        <div class="m19-battery-copy">
          <div class="m19-battery-options" role="group" aria-label="Kies het moment in de energieroute">
            <button type="button" data-battery-mode="day" aria-pressed="true"><span>☼</span> Zonnige middag</button>
            <button type="button" data-battery-mode="evening" aria-pressed="false"><span>◒</span> Avond</button>
          </div>
          <div class="m19-battery-status"><span class="m19-battery-status-light"></span><p id="m19BatteryMessage" aria-live="polite">Als er meer PV-energie is dan de woning direct gebruikt, kan een geschikt systeem de batterij laden.</p></div>
        </div>
        <div class="m19-battery-metric"><span>OP EEN ETIKET</span><b>kWh</b><small>hoeveel energie kan worden bewaard</small><b>kW</b><small>hoe snel laden of leveren kan gebeuren</small></div>
      </div>
      <p class="m19-viz-footnote">De batterijillustratie toont geen echte laadstatus. Elke batterij heeft grenzen, omzettingsverliezen en een eigen regeling.</p>
    </section>`;
  }

  function chargingLab() {
    return `<section class="m19-viz-shell m19-charge-lab" data-m19-charge-lab aria-labelledby="m19ChargeHeading">
      <div class="m19-viz-heading">
        <div><span class="m19-viz-eyebrow">VAN WONING NAAR ELEKTRISCHE AUTO</span><h3 id="m19ChargeHeading">De laadpaal is de tussenstap</h3><p>De laadpaal verbindt en regelt; de batterij in de auto bewaart energie voor het rijden.</p></div>
        <span class="m19-viz-index">04 <i>/</i> 06</span>
      </div>
      <div class="m19-charge-scene" tabindex="0" role="region" aria-label="Energieroute van bron via laadpaal naar elektrische auto; schuif horizontaal voor het volledige diagram">
        <svg viewBox="0 0 1000 360" role="img" aria-labelledby="m19ChargeTitle m19ChargeDesc">
          <title id="m19ChargeTitle">Eenvoudige energieroute naar een elektrische auto</title>
          <desc id="m19ChargeDesc">Elektriciteit uit een woninginstallatie gaat via een laadpaal en de lader in de auto naar de tractiebatterij.</desc>
          <defs><linearGradient id="m19ChargeBg" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#f3f8f4"/><stop offset="1" stop-color="#edf3f6"/></linearGradient><linearGradient id="m19CarPaint" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#76a8a0"/><stop offset="1" stop-color="#355f5a"/></linearGradient></defs>
          <rect width="1000" height="360" rx="17" fill="url(#m19ChargeBg)"/>
          <path id="m19ChargePVPath" class="m19-charge-flow pv" d="M201 113H398"/>
          <path id="m19ChargeGridPath" class="m19-charge-flow grid" d="M201 256H398"/>
          <path id="m19ChargeCarPath" class="m19-charge-flow car" d="M570 184H713"/>
          <g class="m19-charge-source">
            <rect x="45" y="67" width="160" height="93" rx="17" fill="#fff" stroke="#d9e7df" stroke-width="2"/>
            <circle cx="80" cy="100" r="17" fill="#f4c969"/><path d="M80 73v-8m0 70v-8m-27-27h-8m62 0h-8m-38-19-6-6m53 53-6-6m0-41 6-6m-53 53-6 6" stroke="#c69a43" stroke-width="2.5"/>
            <path d="M57 127h54l-6 20H51z" fill="#47748a"/><path d="M70 127l-3 20m21-20-2 20m-34-10h48" stroke="#c0dee5"/>
            <text x="128" y="99" class="m19-charge-overline">LOKALE BRON</text><text x="128" y="121" class="m19-charge-title">PV / net</text><text id="m19ChargeSourceState" x="128" y="143" class="m19-charge-small">zonne-energie</text>
          </g>
          <g class="m19-charge-home">
            <rect x="45" y="210" width="160" height="93" rx="17" fill="#fff" stroke="#d9e7df" stroke-width="2"/>
            <path d="M66 258 96 234l31 24" fill="none" stroke="#5d7864" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><path d="M73 256v29h46v-29" fill="#e5eee2" stroke="#9db29a" stroke-width="2"/><rect x="91" y="266" width="12" height="19" rx="3" fill="#91ad85"/>
            <text x="140" y="250" class="m19-charge-overline">WONING</text><text x="140" y="273" class="m19-charge-title">Installatie</text><text x="140" y="291" class="m19-charge-small">energie beschikbaar</text>
          </g>
          <g class="m19-charge-wallbox">
            <rect x="397" y="99" width="174" height="170" rx="22" fill="#183a32"/>
            <rect x="431" y="124" width="106" height="120" rx="15" fill="#f8faf5"/>
            <rect x="454" y="140" width="60" height="9" rx="5" fill="#dae5d7"/><circle cx="484" cy="180" r="22" fill="#e8f0e7" stroke="#bdd0bd" stroke-width="2"/><path d="m487 162-13 21h11l-4 15 15-23h-11z" fill="#75a653"/>
            <path d="M536 204h20c20 0 22 22 22 36v17" class="m19-charge-cable"/>
            <text x="484" y="292" text-anchor="middle" class="m19-charge-overline">LAADPAAL</text>
          </g>
          <g class="m19-charge-car">
            <path d="M699 216h240l-20-56c-5-15-16-23-34-23h-98c-17 0-27 7-36 22l-31 57z" fill="url(#m19CarPaint)"/>
            <path d="m765 157 24-31h90l25 31z" fill="#c8dcda"/><path d="M809 128v29m45-29v29" stroke="#72928b" stroke-width="2"/>
            <circle cx="747" cy="220" r="22" fill="#203a38"/><circle cx="747" cy="220" r="10" fill="#d2dfd8"/><circle cx="892" cy="220" r="22" fill="#203a38"/><circle cx="892" cy="220" r="10" fill="#d2dfd8"/>
            <rect x="777" y="183" width="88" height="25" rx="7" fill="#e5f0e8" opacity=".94"/><rect id="m19CarBatteryFill" x="783" y="189" width="69" height="13" rx="4" fill="#95bf62"/>
            <text x="823" y="267" text-anchor="middle" class="m19-charge-title">ELEKTRISCHE AUTO</text><text id="m19ChargeCarState" x="823" y="289" text-anchor="middle" class="m19-charge-small">tractiebatterij</text>
          </g>
          <g class="m19-charge-stage-labels"><text x="296" y="101" text-anchor="middle">beschikbare energie</text><text x="641" y="166" text-anchor="middle">gecontroleerd laden</text></g>
        </svg>
      </div>
      <div class="m19-charge-controls">
        <div class="m19-charge-connection"><button type="button" data-m19-charge-plug aria-pressed="true"><span class="m19-plug-state-dot"></span><b id="m19ChargePlugLabel">Auto aangesloten</b></button><p id="m19ChargeMessage" aria-live="polite">De laadpaal brengt energie naar de auto; de tractiebatterij bewaart die.</p></div>
        <div class="m19-charge-availability"><label for="m19ChargeAvailable"><span><b>Zonenergie in dit voorbeeld</b><small>Meer zon kan meer lokale energie beschikbaar maken.</small></span><strong id="m19ChargeLevel">Veel</strong></label><input id="m19ChargeAvailable" type="range" min="0" max="100" value="72" aria-valuetext="Veel zonenergie"></div>
      </div>
      <p class="m19-viz-footnote">Laadvermogen en bron hangen af van auto, laadpunt, installatie en instellingen. Dit beeld geeft geen laadadvies of aansluitinstructie.</p>
    </section>`;
  }

  const chapters = [
    {
      id: 'route',
      title: 'Van bron naar woning',
      description: 'Bekijk de grote energieroute en leer de hoofdrollen herkennen.',
      steps: [
        {
          title: 'Energie uit zon en wind',
          kicker: 'ONTDEK',
          lead: 'Een huis kan stroom van het net gebruiken, maar ook zelf energie opwekken. In deze les volgen we wat er met die energie gebeurt.',
          body: `${energyLab('sunny')}
          ${cards([
            {label: '01 · BRON', title: 'Zonlicht', text: 'Zonnepanelen zetten licht om in elektrische energie.'},
            {label: '02 · BRON', title: 'Wind', text: 'Wind laat de wieken draaien en kan een generator aandrijven.'},
            {label: '03 · OPSLAAN', title: 'Thuisbatterij', text: 'Een thuisbatterij bewaart een deel van de energie voor later.'},
            {label: '04 · GEBRUIKEN', title: 'Laadpaal en auto', text: 'Toestellen gebruiken energie; de laadpaal brengt energie op een gecontroleerde manier naar de auto.'}
          ])}
          ${note('De eenvoudige hoofdvraag', 'Waar wordt energie opgewekt, waar wordt ze omgezet, waar kan ze worden bewaard en wie gebruikt ze?')}`
        },
        {
          title: 'Volg de grote route',
          kicker: 'BEGRIJP',
          lead: 'Dit is een functioneel blokschema: het laat zien wat onderdelen doen, niet hoe je ze met draden aansluit.',
          body: `${flow([
            {label: 'BRON', title: 'Zon of wind', text: 'Levert energie.'},
            {label: 'OPWEKKEN', title: 'Paneel of turbine', text: 'Maakt elektrische energie beschikbaar.'},
            {label: 'OMZETTEN', title: 'Omvormer / omzetter', text: 'Past energie aan voor het systeem.'},
            {label: 'GEBRUIKEN', title: 'Woning', text: 'Verbruikt energie.'}
          ])}
          ${cards([
            {label: 'KAN OPSLAAN', title: 'Thuisbatterij', text: 'Kan energie bewaren als het systeem dat toelaat.'},
            {label: 'GEBRUIKT ENERGIE', title: 'Laadpaal', text: 'Brengt energie op een gecontroleerde manier naar de auto.'},
            {label: 'VEILIGHEID', title: 'Beveiliging', text: 'Een automaat kan afschakelen bij te grote stroom; een differentieel reageert op een stroomverschil dat op een lek kan wijzen. Het ontwerp bepaalt de juiste beveiliging.'},
            {label: 'KAN UITWISSELEN', title: 'Elektriciteitsnet', text: 'Kan energie leveren of overschot opnemen; de opstelling bepaalt hoe.'}
          ])}`
        },
        {
          title: 'Check de functies',
          kicker: 'PROBEER',
          lead: 'Kies het onderdeel dat past bij de omschrijving.',
          body: question('Welk onderdeel bewaart energie voor later?', [
            {text: 'De thuisbatterij', correct: true, feedback: 'Juist. De batterij slaat energie tijdelijk op; ze wekt zelf geen energie op.'},
            {text: 'De omvormer', correct: false, feedback: 'De omvormer verandert de vorm van elektrische energie. Bewaren is de functie van opslag.'},
            {text: 'De laadpaal', correct: false, feedback: 'De laadpaal gebruikt energie om de auto te laden; ze is geen opslagbron voor de woning.'}
          ])
        }
      ]
    },
    {
      id: 'solar',
      title: 'Zonnepanelen',
      description: 'Volg de eenvoudige route van licht via een PV-paneel naar de woning.',
      steps: [
        {
          title: 'Licht wordt elektrische energie',
          kicker: 'ONTDEK',
          lead: 'Een PV-paneel vangt licht op. Daardoor kan er elektrische energie ontstaan; aan de paneelzijde is dat gelijkstroom.',
          body: `${solarLab()}
          ${flow([
            {label: 'LICHT', title: 'Zon', text: 'Levert energie aan het paneel.'},
            {label: 'PANEEL', title: 'PV-cellen', text: 'Zetten een deel van het licht om in elektriciteit.'},
            {label: 'UITGANG', title: 'Gelijkstroom', text: 'De stroom aan de PV-zijde loopt in één richting.'}
          ], 'Van zonlicht naar PV-elektriciteit')}
          ${note('Goed om te onthouden', 'Bewolking, schaduw en de stand van de zon kunnen de opbrengst veranderen. Een paneel levert dus niet altijd evenveel.')}`
        },
        {
          title: 'Van paneel naar woning',
          kicker: 'BEGRIJP',
          lead: 'Een omvormer zet elektrische energie om zodat die in de woninginstallatie kan worden gebruikt. De precieze systeemopbouw verschilt per installatie.',
          body: `${flow([
            {label: '1', title: 'PV-paneel', text: 'Maakt gelijkstroom.'},
            {label: '2', title: 'Omvormer', text: 'Bij veel PV-systemen zet de omvormer gelijkstroom om naar wisselstroom voor de woning.'},
            {label: '3', title: 'Woning', text: 'Gebruikt energie voor toestellen.'}
          ], 'Functionele PV-route')}
          ${cards([
            {label: 'OVERSCHOT', title: 'Batterij', text: 'Kan energie bewaren voor later, als het systeem daarvoor is ingericht.'},
            {label: 'UITWISSELING', title: 'Net', text: 'Een overschot of tekort wordt afgehandeld volgens de installatie en de geldende voorwaarden.'}
          ])}
          ${note('Geen aansluitschema', 'Dit blokschema toont alleen de functies. Kabels, beveiligingen en instellingen volgen uit het ontwerp en de documentatie van de echte toestellen.', 'warning')}`
        },
        {
          title: 'Wat doet een wolk?',
          kicker: 'PROBEER',
          lead: 'Denk na over een zonnige dag waarop er plots een wolk voor de zon schuift.',
          body: question('Welke uitleg past het best?', [
            {text: 'Minder licht kan de PV-opwekking verminderen.', correct: true, feedback: 'Juist. De hoeveelheid licht beïnvloedt de opbrengst. Schaduw, temperatuur en de installatie spelen ook mee.'},
            {text: 'Een PV-paneel levert altijd dezelfde stroom zodra het is aangesloten.', correct: false, feedback: 'Niet juist. De opbrengst kan veranderen wanneer de hoeveelheid licht of de omstandigheden veranderen.'},
            {text: 'De thuisbatterij maakt dat er meer zonlicht op het paneel valt.', correct: false, feedback: 'Niet juist. Een batterij bewaart energie; ze verandert het zonlicht op het dak niet.'}
          ])
        }
      ]
    },
    {
      id: 'wind',
      title: 'Wind en generator',
      description: 'Ontdek hoe draaiende wieken een generator aandrijven.',
      steps: [
        {
          title: 'Wind brengt de rotor in beweging',
          kicker: 'ONTDEK',
          lead: 'De wind duwt tegen de wieken. De rotor gaat draaien en levert beweging aan de generator.',
          body: `${flow([
            {label: 'BEWEGING', title: 'Wind', text: 'Duwt tegen de wieken.'},
            {label: 'DRAAIEN', title: 'Rotor', text: 'Brengt de generator in beweging.'},
            {label: 'OPWEKKEN', title: 'Generator', text: 'Zet beweging om in elektrische energie.'},
            {label: 'VERDER', title: 'Omzetter / net', text: 'Past het vermogen aan voor het systeem.'}
          ], 'Hoofdfuncties van windenergie')}
          ${note('Eenvoudig model', 'Een echte windturbine kan een tandwielkast, verschillende generatortypes en vermogenselektronica gebruiken. Dit schema laat alleen de hoofdgedachte zien.')}`
        },
        {
          title: 'Hoe werkt een generator?',
          kicker: 'BEGRIJP',
          lead: 'In een eenvoudige demonstratiegenerator verandert de beweging tussen een magneet en een spoel het magnetisch veld in de spoel. Daardoor kan een spanning ontstaan.',
          body: windLab()
        },
        {
          title: 'Wat doet de generator?',
          kicker: 'PROBEER',
          lead: 'Kies de uitspraak die de rol van een generator het best beschrijft.',
          body: question('Een windturbine laat de as draaien. Wat doet de generator?', [
            {text: 'Zet de draaiende beweging om in elektrische energie.', correct: true, feedback: 'Juist. De generator zet mechanische beweging om in elektrische energie; hij maakt geen energie uit het niets.'},
            {text: 'Slaat de elektrische energie op voor de avond.', correct: false, feedback: 'Dat is de rol van een opslagsysteem zoals een batterij. De generator wekt elektrische energie op uit beweging.'},
            {text: 'Zorgt ervoor dat de wind harder waait.', correct: false, feedback: 'De generator verandert de wind niet. De wind brengt de rotor in beweging.'}
          ])
        }
      ]
    },
    {
      id: 'battery',
      title: 'De thuisbatterij',
      description: 'Leer het verschil tussen energie opwekken en energie bewaren.',
      steps: [
        {
          title: 'Een batterij bewaart energie',
          kicker: 'ONTDEK',
          lead: 'Zonnepanelen kunnen overdag meer energie leveren dan de woning meteen gebruikt. Een thuisbatterij kan een deel daarvan bewaren voor een later moment.',
          body: `${cards([
            {label: 'OVERDAG', title: 'Overschot', text: 'Er kan meer zonne-energie zijn dan de woning direct nodig heeft.'},
            {label: 'OPSLAAN', title: 'Batterij', text: 'Een geschikt systeem kan een deel tijdelijk bewaren.'},
            {label: 'LATER', title: 'Woning', text: 'De opgeslagen energie kan later een deel van de vraag helpen leveren.'}
          ])}
          ${note('De kern', 'Een batterij wekt geen energie op. Ze slaat energie tijdelijk op en heeft grenzen die bij het echte toestel horen.')}`
        },
        {
          title: 'Overdag laden, later gebruiken',
          kicker: 'BEGRIJP',
          lead: 'Kies een situatie. De batterijtekening is een eenvoudig beeld, geen berekening of voorspelling voor een echt systeem.',
          body: batteryLab()
        },
        {
          title: 'Check: bewaart of wekt ze op?',
          kicker: 'PROBEER',
          lead: 'Een batterij helpt energie naar een ander moment te verschuiven. Welke uitspraak klopt?',
          body: question('Welke uitspraak over een thuisbatterij is juist?', [
            {text: 'De batterij bewaart energie die later eventueel kan worden gebruikt.', correct: true, feedback: 'Juist. Opslag verschuift een deel van de energie naar een later moment; de echte werking hangt af van toestand en systeem.'},
            {text: 'De batterij maakt zelf nieuwe zonne-energie.', correct: false, feedback: 'Niet juist. Zonnepanelen wekken energie op; de batterij kan energie opslaan.'},
            {text: 'Elke batterij kan altijd de hele woning onbeperkt voeden.', correct: false, feedback: 'Niet juist. Elke batterij heeft grenzen en de werking hangt af van het concrete systeem.'}
          ])
        }
      ]
    },
    {
      id: 'charging',
      title: 'De laadpaal',
      description: 'Ontdek hoe elektriciteit vanuit de installatie naar de auto gaat.',
      steps: [
        {
          title: 'De laadpaal maakt geen energie',
          kicker: 'ONTDEK',
          lead: 'Een laadpunt brengt elektriciteit op een gecontroleerde manier naar de auto. De auto slaat die energie op in de batterij.',
          body: `${chargingLab()}
          ${note('Niet door elkaar halen', 'De laadpaal gebruikt elektrische energie. Ze is geen energiebron en geen thuisbatterij.')}`
        },
        {
          title: 'Laden wanneer er zon is',
          kicker: 'BEGRIJP',
          lead: 'Met een geschikte combinatie van toestellen kan het laadmoment soms worden afgestemd op zonne-energie. De regeling en mogelijkheden verschillen per systeem.',
          body: `${cards([
            {label: 'ZONNIGE MIDDAG', title: 'PV levert energie', text: 'De woning gebruikt eerst energie; een compatibele regeling kan laden met beschikbaar overschot ondersteunen.'},
            {label: 'GEEN OVERSCHOT', title: 'Andere energiebron', text: 'De laadtaak kan uit het net komen of worden aangepast, afhankelijk van instellingen en installatie.'}
          ])}
          ${note('Veilige grens', 'Een echte laadpaal vraagt een passende installatie en beveiliging. Deze les kiest geen kabel, automaat, vermogen of aansluitwijze.', 'warning')}`
        },
        {
          title: 'Check: wat is de rol van de laadpaal?',
          kicker: 'PROBEER',
          lead: 'Kies de eenvoudige uitleg die klopt.',
          body: question('Wat doet een laadpaal in de energieroute?', [
            {text: 'Ze brengt energie vanuit de installatie naar de auto en ondersteunt een gecontroleerde laadsessie.', correct: true, feedback: 'Juist. De laadpaal gebruikt energie; de bron kan per woning en situatie verschillen.'},
            {text: 'Ze wekt zelf elektriciteit op zoals een windturbine.', correct: false, feedback: 'Niet juist. Een windturbine kan energie opwekken; een laadpaal gebruikt energie om een auto te laden.'},
            {text: 'Ze bewaart energie voor de hele woning zoals een thuisbatterij.', correct: false, feedback: 'Niet juist. De auto heeft een batterij; de laadpaal is het laadpunt tussen de installatie en de auto.'}
          ])
        }
      ]
    },
    {
      id: 'together',
      title: 'Alles samen',
      description: 'Verbind zon, wind, batterij en laadpaal in één eenvoudig verhaal.',
      steps: [
        {
          title: 'Vier functies in één woning',
          kicker: 'ONTDEK',
          lead: 'Kijk naar de woning als één systeem. Niet elk huis heeft dezelfde toestellen of energieroute.',
          body: `${cards([
            {label: 'OPWEKKEN', title: 'PV-panelen / windturbine', text: 'Vangen energie op of zetten beweging om in elektriciteit.'},
            {label: 'OMZETTEN', title: 'Omvormer / generator', text: 'Verwerken energie op verschillende manieren; het zijn niet dezelfde toestellen.'},
            {label: 'BEWAREN', title: 'Thuisbatterij', text: 'Kan energie naar een later moment verschuiven.'},
            {label: 'GEBRUIKEN', title: 'Woning / laadpaal', text: 'De woning en auto verbruiken elektrische energie.'}
          ])}
          ${flow([
            {title: 'Zon of wind', text: 'Bron van energie.'},
            {title: 'Installatie', text: 'Omzetting en beveiliging.'},
            {title: 'Woning', text: 'Toestellen gebruiken energie.'},
            {title: 'Batterij / auto / net', text: 'Mogelijke opslag of uitwisseling.'}
          ], 'Samenvatting van de energieroute')}`
        },
        {
          title: 'Casus: een zonnige, winderige middag',
          kicker: 'BEGRIJP',
          lead: 'De woning gebruikt energie, er is een thuisbatterij en de auto staat aan een laadpunt. Kies de zorgvuldigste uitleg.',
          body: `${energyLab('windy')}
          ${question('Wat kun je op hoofdlijnen uitleggen?', [
            {text: 'Zon en wind kunnen energie opwekken; de woning gebruikt een deel. Een compatibel systeem kan beschikbare energie opslaan of laden, en de rest hangt af van de installatie.', correct: true, feedback: 'Juist. Je benoemt de functies zonder een vaste energieroute of toestelinstelling te veronderstellen.'},
            {text: 'De laadpaal krijgt altijd voorrang en stuurt alle andere toestellen uit.', correct: false, feedback: 'Niet juist. Voorrang en regeling zijn afhankelijk van het echte systeem en de instellingen.'},
            {text: 'De batterij en de digitale meter doen hetzelfde.', correct: false, feedback: 'Niet juist. Een meter registreert; een batterij slaat energie op.'}
          ])}`
        },
        {
          title: 'Wat onthoud je?',
          kicker: 'PROBEER',
          lead: 'Gebruik deze vier zinnen als korte samenvatting van de module.',
          body: `${cards([
            {label: '1', title: 'Zon en wind', text: 'Kunnen elektrische energie helpen opwekken.'},
            {label: '2', title: 'Generator', text: 'Zet draaiende beweging om in elektrische energie.'},
            {label: '3', title: 'Batterij', text: 'Bewaart energie tijdelijk; ze wekt ze niet op.'},
            {label: '4', title: 'Laadpaal', text: 'Gebruikt energie om de auto te laden.'}
          ])}
          ${question('Wat doe je vóór werk aan een echte installatie?', [
            {text: 'Volg de werkplaatsprocedure, gebruik documentatie van het exacte toestel en werk onder de afgesproken begeleiding.', correct: true, feedback: 'Juist. Een eenvoudig leerblokschema is geen aansluitinstructie of toestemming om te werken.'},
            {text: 'Gebruik het schema uit deze les als volledig bedradingsplan.', correct: false, feedback: 'Niet juist. De schema’s in deze les tonen functies; ze geven geen kabels, klemmen of beveiligingswaarden.'},
            {text: 'Open de batterij of omvormer om de onderdelen te bekijken.', correct: false, feedback: 'Niet juist. Open geen toestel; volg de veiligheidsprocedure en vraag begeleiding.'}
          ])}
          ${note('LPD 28 · aansluiting begrijpen', 'Je kunt nu de hoofdfunctie van PV, wind, batterij en laadpaal uitleggen. De echte toestelkeuze en aansluiting gebeuren met een technisch dossier, de actuele regels en begeleiding.', 'safety')}`
        }
      ]
    }
  ];

  function renderStep(chapterIndex, stepIndex) {
    const chapter = chapters[chapterIndex];
    const step = chapter && chapter.steps[stepIndex];
    if (!chapter || !step) return '<section class="panel"><h2>Lesonderdeel niet gevonden</h2><p>Kies een hoofdstuk in het menu.</p></section>';
    const chapterNumber = String(chapterIndex + 1).padStart(2, '0');
    const stepNumber = String(stepIndex + 1).padStart(2, '0');
    return `<section class="panel m19-simple-panel" aria-labelledby="m19ActiveTitle">
      <div class="chapter-line"><span>HOOFDSTUK ${chapterNumber} / ${String(chapters.length).padStart(2, '0')} · STAP ${stepNumber} / ${String(stepLabels.length).padStart(2, '0')}</span><span class="label">${esc(step.kicker)} · LPD 28</span></div>
      <h2 id="m19ActiveTitle" tabindex="-1">${esc(step.title)}</h2>
      <p class="lead">${esc(step.lead)}</p>
      <div class="m19-simple-body">${step.body}</div>
    </section>`;
  }

  function handleClick(event) {
    const target = event.target;
    const answer = target && target.closest ? target.closest('[data-m19-answer]') : null;
    if (answer) {
      const questionBlock = answer.closest('[data-m19-question]');
      if (!questionBlock) return false;
      questionBlock.querySelectorAll('[data-m19-answer]').forEach((button) => {
        const selected = button === answer;
        button.setAttribute('aria-pressed', String(selected));
        button.classList.toggle('is-selected', selected);
      });
      const feedback = questionBlock.querySelector('.m19-simple-feedback');
      const correct = answer.dataset.correct === 'true';
      if (feedback) {
        feedback.className = `m19-simple-feedback ${correct ? 'is-correct' : 'is-try'}`;
        feedback.textContent = answer.dataset.feedback || '';
      }
      return true;
    }

    const batteryButton = target && target.closest ? target.closest('[data-battery-mode]') : null;
    if (batteryButton) {
      const root = batteryButton.closest('.m19-battery-demo');
      if (!root) return false;
      const states = {
        day: {
          height: '76%', percent: 'Meer opgeslagen',
          text: 'Als er overdag een overschot is, kan een geschikt systeem de batterij laden. Een echte batterij heeft laadgrenzen en een eigen regeling.'
        },
        evening: {
          height: '38%', percent: 'Deels gevuld',
          text: 'In de avond kan een opgeladen batterij een deel van de vraag helpen leveren. Als dat niet volstaat, kan het systeem ook energie van het net gebruiken.'
        }
      };
      const state = states[batteryButton.dataset.batteryMode];
      if (!state) return false;
      root.querySelectorAll('[data-battery-mode]').forEach((button) => {
        button.setAttribute('aria-pressed', String(button === batteryButton));
        button.classList.toggle('is-selected', button === batteryButton);
      });
      const fill = root.querySelector('#m19BatteryFill');
      const percent = root.querySelector('#m19BatteryPercent');
      const message = root.querySelector('#m19BatteryMessage');
      if (fill) fill.style.height = state.height;
      if (percent) percent.textContent = state.percent;
      if (message) message.textContent = state.text;
      root.classList.toggle('is-day', batteryButton.dataset.batteryMode === 'day');
      root.classList.toggle('is-evening', batteryButton.dataset.batteryMode === 'evening');
      const solarFlow = root.querySelector('#m19BatterySolarFlow');
      const homeFlow = root.querySelector('#m19BatteryHomeFlow');
      if (solarFlow) solarFlow.classList.toggle('is-active', batteryButton.dataset.batteryMode === 'day');
      if (homeFlow) homeFlow.classList.toggle('is-active', batteryButton.dataset.batteryMode === 'evening');
      return true;
    }

    const scenarioButton = target && target.closest ? target.closest('[data-m19-scenario]') : null;
    if (scenarioButton) {
      const root = scenarioButton.closest('[data-m19-energy-lab]');
      if (!root) return false;
      setEnergyPreset(root, scenarioButton.dataset.m19Scenario);
      return true;
    }

    const energyToggle = target && target.closest ? target.closest('[data-m19-energy-toggle]') : null;
    if (energyToggle) {
      const root = energyToggle.closest('[data-m19-energy-lab]');
      if (!root) return false;
      energyToggle.setAttribute('aria-pressed', String(energyToggle.getAttribute('aria-pressed') !== 'true'));
      updateEnergyLab(root);
      return true;
    }

    const shadeButton = target && target.closest ? target.closest('[data-m19-solar-shade]') : null;
    if (shadeButton) {
      const root = shadeButton.closest('[data-m19-solar-lab]');
      if (!root) return false;
      const shaded = shadeButton.getAttribute('aria-pressed') !== 'true';
      shadeButton.setAttribute('aria-pressed', String(shaded));
      root.classList.toggle('is-shaded', shaded);
      shadeButton.innerHTML = `<span>${shaded ? '◑' : '◐'}</span> ${shaded ? 'Schaduw verwijderen' : 'Schaduw op het paneel simuleren'}`;
      updateSolar(root);
      return true;
    }

    const plugButton = target && target.closest ? target.closest('[data-m19-charge-plug]') : null;
    if (plugButton) {
      const root = plugButton.closest('[data-m19-charge-lab]');
      if (!root) return false;
      plugButton.setAttribute('aria-pressed', String(plugButton.getAttribute('aria-pressed') !== 'true'));
      updateCharging(root);
      return true;
    }
    return false;
  }

  function updateWind(root, input) {
    const value = Math.max(0, Math.min(100, Number(input.value) || 0));
    const rotor = root.querySelector('#m19WindRotor');
    const magnet = root.querySelector('#m19GeneratorMagnet');
    const flux = root.querySelector('#m19WindFlux');
    const meter = root.querySelector('#m19WindMeter');
    const output = root.querySelector('#m19WindOutput');
    const level = root.querySelector('#m19WindLevel');
    const explanation = root.querySelector('#m19WindExplanation');
    const label = value === 0 ? 'Geen bruikbare wind' : value < 34 ? 'Weinig wind' : value < 70 ? 'Matige wind' : 'Veel wind';
    const duration = `${Math.max(0.55, 5.4 - value * 0.048)}s`;
    [rotor, magnet].forEach((element) => {
      if (!element) return;
      element.style.animationDuration = duration;
      element.style.animationPlayState = value < 3 ? 'paused' : 'running';
    });
    if (flux) flux.classList.toggle('is-active', value >= 3);
    if (output) output.style.width = `${value}%`;
    if (meter) meter.setAttribute('aria-valuenow', String(value));
    input.setAttribute('aria-valuetext', `${label} in dit voorbeeld`);
    if (level) level.textContent = label;
    root.classList.toggle('is-still', value < 3);
    if (explanation) {
      explanation.textContent = value < 3
        ? 'Bijna geen wind: de rotor staat in dit voorbeeld stil. Er is geen veranderend magneetveld door de draaiing.'
        : 'Meer wind laat de rotor en de magneet sneller draaien. De spoel ervaart een veranderend magneetveld; de balk is geen echte meetwaarde.';
    }
  }

  function levelLabel(value) {
    return value < 25 ? 'weinig' : value < 65 ? 'matig' : 'veel';
  }

  function setEnergyFlow(root, id, active, strength = 1) {
    const path = root.querySelector(`#${id}`);
    if (!path) return;
    path.classList.toggle('is-active', Boolean(active));
    path.style.setProperty('--flow-strength', String(Math.max(0.18, Math.min(1, strength))));
  }

  function updateEnergyLab(root) {
    const getValue = (name) => Number(root.querySelector(`[data-m19-energy-control="${name}"]`)?.value || 0);
    const sun = getValue('sun');
    const wind = getValue('wind');
    const home = getValue('home');
    const batteryButton = root.querySelector('[data-m19-energy-toggle="battery"]');
    const evButton = root.querySelector('[data-m19-energy-toggle="ev"]');
    const battery = Boolean(batteryButton && batteryButton.getAttribute('aria-pressed') === 'true');
    const ev = Boolean(evButton && evButton.getAttribute('aria-pressed') === 'true');
    const supply = sun + wind;
    const demand = home + (ev ? 24 : 0);
    const surplus = Math.max(0, supply - demand);
    const deficit = Math.max(0, demand - supply);
    const solarLabel = levelLabel(sun);
    const windLabel = levelLabel(wind);
    const windWord = windLabel === 'matig' ? 'matige' : windLabel;
    const homeLabel = home < 25 ? 'laag' : home < 65 ? 'gemiddeld' : 'hoog';

    const values = [
      ['m19HomeSunLabel', solarLabel], ['m19HomeWindLabel', windLabel], ['m19HomeUseLabel', homeLabel],
      ['m19PVState', `${solarLabel} licht`], ['m19WindNodeState', `${windWord} wind`],
      ['m19HomeState', ev ? 'woning + auto gebruiken' : 'toestellen gebruiken'],
      ['m19BatteryNodeState', !battery ? 'niet actief in model' : surplus > 12 ? 'kan laden' : deficit > 12 ? 'kan meehelpen' : 'stand-by'],
      ['m19EVNodeState', ev ? 'aangesloten · model' : 'auto niet aangesloten'],
      ['m19GridState', deficit > 20 ? 'kan leveren' : surplus > 20 ? 'kan opnemen*' : 'beschikbaar']
    ];
    values.forEach(([id, text]) => { const element = root.querySelector(`#${id}`); if (element) element.textContent = text; });
    root.querySelectorAll('[data-m19-energy-control]').forEach((input) => {
      const number = Number(input.value) || 0;
      const control = input.dataset.m19EnergyControl;
      const text = control === 'home' ? homeLabel : control === 'wind' ? `${levelLabel(number) === 'matig' ? 'matige' : levelLabel(number)} wind` : `${levelLabel(number)} zonlicht`;
      input.setAttribute('aria-valuetext', `${text} in dit voorbeeld`);
    });
    if (batteryButton) batteryButton.setAttribute('aria-pressed', String(battery));
    if (evButton) evButton.setAttribute('aria-pressed', String(ev));

    setEnergyFlow(root, 'm19FlowSolar', sun > 3, sun / 100);
    setEnergyFlow(root, 'm19FlowWind', wind > 3, wind / 100);
    setEnergyFlow(root, 'm19FlowBatteryCharge', battery && surplus > 12, surplus / 100);
    setEnergyFlow(root, 'm19FlowBatteryUse', battery && deficit > 12, deficit / 100);
    setEnergyFlow(root, 'm19FlowEV', ev, ev ? Math.max(0.25, demand / 100) : 0);
    setEnergyFlow(root, 'm19FlowGridIn', deficit > (battery ? 30 : 12), deficit / 100);
    setEnergyFlow(root, 'm19FlowGridOut', surplus > (battery ? 34 : 15), surplus / 100);
    const rotor = root.querySelector('#m19EnergyRotor');
    if (rotor) {
      rotor.style.animationDuration = `${Math.max(1.1, 5 - wind * 0.035)}s`;
      rotor.style.animationPlayState = wind < 3 ? 'paused' : 'running';
    }
    const homeGlow = root.querySelector('#m19HomeGlow');
    if (homeGlow) homeGlow.classList.toggle('is-live', demand > 4);

    const status = root.querySelector('#m19EnergyStatus');
    const explanation = root.querySelector('#m19EnergyExplanation');
    if (surplus > 18) {
      if (status) status.textContent = 'Mogelijk overschot';
      if (explanation) explanation.textContent = battery ? 'Er is in dit model meer opwekking dan direct gebruik. De batterij kan een deel bewaren; de rest hangt af van de installatie.' : 'Er is in dit model meer opwekking dan direct gebruik. Opslag of uitwisseling met het net hangt af van de installatie.';
    } else if (deficit > 18) {
      if (status) status.textContent = battery ? 'Opslag kan meehelpen' : 'Net kan energie leveren';
      if (explanation) explanation.textContent = battery ? 'De woning vraagt in dit model meer dan de bronnen leveren. Een beschikbare batterij kan een deel helpen leveren; de regeling verschilt per systeem.' : 'De woning vraagt in dit model meer dan de lokale bronnen leveren. Het net kan meehelpen, afhankelijk van de installatie.';
    } else {
      if (status) status.textContent = 'Opwekking en vraag liggen dicht bij elkaar';
      if (explanation) explanation.textContent = 'In dit voorbeeld liggen de lokale opwekking en het gebruik dichter bij elkaar. Een echte woning verandert voortdurend.';
    }
  }

  function setEnergyPreset(root, name) {
    const preset = scenarioPresets[name];
    if (!preset) return;
    root.querySelector('[data-m19-energy-control="sun"]').value = String(preset.sun);
    root.querySelector('[data-m19-energy-control="wind"]').value = String(preset.wind);
    root.querySelector('[data-m19-energy-control="home"]').value = String(preset.home);
    root.querySelector('[data-m19-energy-toggle="battery"]').setAttribute('aria-pressed', String(preset.battery));
    root.querySelector('[data-m19-energy-toggle="ev"]').setAttribute('aria-pressed', String(preset.ev));
    root.dataset.preset = name;
    root.querySelectorAll('[data-m19-scenario]').forEach((button) => button.setAttribute('aria-pressed', String(button.dataset.m19Scenario === name)));
    updateEnergyLab(root);
  }

  function updateSolar(root) {
    const input = root.querySelector('#m19SolarLight');
    if (!input) return;
    const raw = Math.max(0, Math.min(100, Number(input.value) || 0));
    const shaded = root.classList.contains('is-shaded');
    const effective = Math.round(raw * (shaded ? 0.42 : 1));
    const level = effective < 12 ? 'Weinig licht' : effective < 56 ? 'Matig licht' : 'Veel licht';
    const label = root.querySelector('#m19SolarLevel');
    const output = root.querySelector('#m19SolarOutput');
    const meter = root.querySelector('.m19-solar-meter');
    const message = root.querySelector('#m19SolarMessage');
    const beam = root.querySelector('#m19SolarBeam');
    const current = root.querySelector('.m19-solar-current');
    if (label) label.textContent = level;
    if (output) output.style.width = `${effective}%`;
    if (meter) meter.setAttribute('aria-valuenow', String(effective));
    input.setAttribute('aria-valuetext', `${level}${shaded ? ', met schaduw' : ''}`);
    if (beam) beam.classList.toggle('is-dim', effective < 12);
    if (current) current.classList.toggle('is-active', effective >= 12);
    root.style.setProperty('--m19-solar-intensity', String(Math.max(0.08, effective / 100)));
    if (message) {
      message.textContent = shaded
        ? 'Schaduw vermindert in dit model het licht op het paneel. De echte invloed hangt af van de schaduw en paneelopbouw.'
        : effective < 12
          ? 'Weinig licht: de PV-cel kan in dit model minder elektrische energie leveren.'
          : 'Meer licht kan in dit voorbeeld meer opwekking geven.';
    }
  }

  function updateCharging(root) {
    const input = root.querySelector('#m19ChargeAvailable');
    const plug = root.querySelector('[data-m19-charge-plug]');
    if (!input || !plug) return;
    const available = Math.max(0, Math.min(100, Number(input.value) || 0));
    const connected = plug.getAttribute('aria-pressed') === 'true';
    const level = available < 25 ? 'Weinig' : available < 65 ? 'Gemiddeld' : 'Veel';
    const label = root.querySelector('#m19ChargeLevel');
    const plugLabel = root.querySelector('#m19ChargePlugLabel');
    const message = root.querySelector('#m19ChargeMessage');
    const source = root.querySelector('#m19ChargeSourceState');
    const carState = root.querySelector('#m19ChargeCarState');
    const fill = root.querySelector('#m19CarBatteryFill');
    const pv = root.querySelector('#m19ChargePVPath');
    const grid = root.querySelector('#m19ChargeGridPath');
    const car = root.querySelector('#m19ChargeCarPath');
    if (label) label.textContent = level;
    if (plugLabel) plugLabel.textContent = connected ? 'Auto aangesloten' : 'Auto niet aangesloten';
    if (source) source.textContent = available < 25 ? 'net of regeling*' : 'zonne-energie';
    if (carState) carState.textContent = connected ? 'energie wordt opgeslagen' : 'geen laadverbinding';
    if (fill) fill.setAttribute('width', String(Math.max(8, Math.round(available * 0.72))));
    if (pv) pv.classList.toggle('is-active', connected && available >= 12);
    if (grid) grid.classList.toggle('is-active', connected && available < 46);
    if (car) car.classList.toggle('is-active', connected);
    root.classList.toggle('is-connected', connected);
    input.setAttribute('aria-valuetext', `${level.toLowerCase()} zonenergie in dit voorbeeld`);
    if (message) {
      message.textContent = !connected
        ? 'De stekker is niet aangesloten. In dit beeld stroomt er geen energie naar de auto.'
        : available < 25
          ? 'Er is weinig zonenergie in dit voorbeeld. Netafname of een aangepaste laadregeling kan meespelen; de installatie bepaalt hoe.'
          : 'De laadpaal beheert de verbinding. De tractiebatterij in de auto bewaart energie voor het rijden.';
    }
  }

  function handleInput(event) {
    const input = event.target;
    if (!input) return false;
    if (input.id === 'm19WindSpeed') {
      const root = input.closest('[data-m19-wind-lab]');
      if (root) updateWind(root, input);
      return true;
    }
    if (input.id === 'm19SolarLight') {
      const root = input.closest('[data-m19-solar-lab]');
      if (root) updateSolar(root);
      return true;
    }
    if (input.id === 'm19ChargeAvailable') {
      const root = input.closest('[data-m19-charge-lab]');
      if (root) updateCharging(root);
      return true;
    }
    const control = input.dataset && input.dataset.m19EnergyControl;
    if (control) {
      const root = input.closest('[data-m19-energy-lab]');
      if (root) {
        root.querySelectorAll('[data-m19-scenario]').forEach((button) => button.setAttribute('aria-pressed', 'false'));
        root.dataset.preset = 'custom';
        updateEnergyLab(root);
      }
      return true;
    }
    return false;
  }

  function refreshStep(root) {
    if (!root || !root.querySelector) return;
    const energy = root.querySelector('[data-m19-energy-lab]');
    const solar = root.querySelector('[data-m19-solar-lab]');
    const wind = root.querySelector('[data-m19-wind-lab]');
    const battery = root.querySelector('[data-m19-battery-lab]');
    const charging = root.querySelector('[data-m19-charge-lab]');
    if (energy) updateEnergyLab(energy);
    if (solar) updateSolar(solar);
    if (wind) {
      const input = wind.querySelector('#m19WindSpeed');
      if (input) updateWind(wind, input);
    }
    if (battery) {
      const selected = battery.querySelector('[data-battery-mode][aria-pressed="true"]');
      if (selected) selected.click();
    }
    if (charging) updateCharging(charging);
  }

  window.M19Course = {chapters, stepLabels, renderStep, handleClick, handleInput, refreshStep};
})();
