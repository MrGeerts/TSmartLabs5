/* TSmartLabs · Module 15 · uitgebreid virtueel meetpracticum en rapport */
(()=>{
  'use strict';

  const MM = window.MM;
  if (!MM) return;

  const STORAGE_KEY = 'tsm-m15-simulator-meetrapport-v1';
  const STATIONS = [
    {
      id: 'supply', short: 'Voedingsspanning', title: 'Voedingsspanning van de oefenkring',
      goal: 'Meet de spanning tussen +24 V en 0 V.',
      steps: [
        'De voeding van de 24 V DC-lampkring staat aan. Meet tussen <b>+24V</b> en <b>0V</b>; een spanningsmeter staat parallel over de bron.',
        'Kies zelf de grootheid, het passende bereik en de rode bus. Plaats beide pennen op de aangeduide meetpunten.',
        'Lees het display af. Noteer ook de eenheid en verklaar wat de aflezing zegt over de voeding.'
      ],
      scene: () => MM.voltScene(), options: {pos: 'v20', power: true}
    },
    {
      id: 'open-contact', short: 'Spanning over open contact', title: 'Spanning over een open contact',
      goal: 'Meet over S1:1 en S1:2 terwijl S1 open staat.',
      steps: [
        'Laat de voeding aan en houd schakelaar <b>S1 open</b>. Meet tussen <b>S1:1</b> en <b>S1:2</b>.',
        'Kies zelf de juiste spanningsfunctie, het bereik en de meetbus. De spanningsmeter wordt parallel over het contact geplaatst.',
        'Noteer de aflezing. Leg in je rapport uit wat de spanning over een open contact betekent.'
      ],
      scene: () => MM.voltScene(), options: {pos: 'v20', power: true}
    },
    {
      id: 'series-current', short: 'Stroom in serie', title: 'Stroom door de lamp meten',
      goal: 'Meet de kringstroom door de meter in serie op te nemen.',
      steps: [
        'Begin met de virtuele voeding <b>UIT</b>. Klik op de draad tussen <b>klem 3 en klem 4</b> om de kring te onderbreken.',
        'Kies de stroomfunctie <b>A⎓</b> en begin in deze oefening met de <b>20A-bus</b>. Verbind de meter met de twee kanten van de onderbreking: zo staat hij in serie.',
        'Controleer de opstelling. Schakel daarna alleen de simulatorvoeding in en lees de stabiele waarde af; het lampmodel warmt tijdens de meting op. Schakel de voeding weer uit vóór je de meter losmaakt.'
      ],
      scene: () => MM.ampScene(), options: {pos: 'v20', power: false}, safety: 'Een stroommeter hoort in serie. Zet hem nooit parallel over een bron: dat kan kortsluiting veroorzaken. Deze oefening is uitsluitend een simulatie; maak geen echte aansluiting na zonder toestemming en toezicht van de leerkracht.'
    },
    {
      id: 'lamp-resistance', short: 'Weerstand van lamp', title: 'Weerstand van een koude, losse lamp',
      goal: 'Meet tussen E1:X1 en E1:X2.',
      steps: [
        'De lamp is in dit model <b>koud, losgenomen en spanningsvrij</b>. Meet tussen <b>E1:X1</b> en <b>E1:X2</b>.',
        'Kies de weerstandsfunctie en een passend bereik. Meetweerstand doe je alleen aan een losgenomen, spanningsvrij onderdeel.',
        'Noteer de gemeten weerstand met eenheid. Vergelijk ze met de snoerweerstand en beschrijf wat OL in deze meting zou betekenen.'
      ],
      scene: () => MM.ohmScene(), options: {pos: 'v20', power: false}
    },
    {
      id: 'nc-contact', short: 'S0 · NC-contact', title: 'S0 · normaal gesloten contact',
      goal: 'Meet S0:11–S0:12 in rust én terwijl je S0 bedient.',
      steps: [
        'Meet met de schakelaar <b>S0 in rust</b> tussen <b>S0:11</b> en <b>S0:12</b>.',
        'Bedien S0 met de knop in de simulator en meet opnieuw. Gebruik voor beide metingen dezelfde instelling en noteer de toestand.',
        'Vergelijk de twee aflezingen. Leg uit waarom een NC-contact in rust en bij bediening verschillend meet.'
      ],
      scene: () => MM.BENCH.knop.sc(), options: {pos: 'v20', power: false}
    },
    {
      id: 'no-contact', short: 'S1 · NO-contact', title: 'S1 · normaal open contact',
      goal: 'Meet S1:13–S1:14 in rust én terwijl je S1 bedient.',
      steps: [
        'Meet met de schakelaar <b>S1 in rust</b> tussen <b>S1:13</b> en <b>S1:14</b>.',
        'Bedien S1 met de knop in de simulator en meet opnieuw. Houd de meetpennen op dezelfde contacten.',
        'Vergelijk de twee aflezingen. Leg uit waarom een NO-contact in rust en bij bediening verschillend meet.'
      ],
      scene: () => MM.BENCH.knop.sc(), options: {pos: 'v20', power: false}
    },
    {
      id: 'coil-resistance', short: 'Weerstand spoel K1', title: 'Spoelweerstand van contactor K1',
      goal: 'Meet de spoel tussen K1:A1 en K1:A2.',
      steps: [
        'De contactor ligt in dit voorbeeld spanningsloos op de meettafel. Meet tussen <b>K1:A1</b> en <b>K1:A2</b>.',
        'Kies de weerstandsfunctie en een bereik waarin de waarde goed afleesbaar is. De meter gebruikt VΩ en COM.',
        'Noteer de weerstand en verklaar waarom een spoel een eindige waarde hoort te geven.'
      ],
      scene: () => MM.BENCH.k1.sc(), options: {pos: 'v20', power: false}
    },
    {
      id: 'continuity', short: 'Doorgang: drie situaties', title: 'Doorgangstest: draad, onderbreking en lamp',
      goal: 'Vergelijk drie paden tussen meetpunt A en meetpunt B.',
      steps: [
        'Kies onder de simulator achtereenvolgens <b>Goede draad</b>, <b>Onderbroken draad</b> en <b>Lamp in het pad</b>. Meet telkens tussen <b>A</b> en <b>B</b>.',
        'Gebruik de doorgangstand of Ω en noteer bij elk geval zowel de waarde als of de meter piept.',
        'Besluit: verklaart een pieptoon op zichzelf dat er kortsluiting is? Gebruik de drie metingen als bewijs.'
      ],
      scene: () => MM.beepScene(), options: {pos: 'v20', power: false}, special: 'continuity'
    }
  ];

  const REPORT_ROWS = [
    {id:'supply', title:'Voedingsspanning', target:'+24V ↔ 0V', state:'Voeding aan'},
    {id:'open-contact', title:'Open contact S1', target:'S1:1 ↔ S1:2', state:'S1 open · voeding aan'},
    {id:'series-current', title:'Stroom door E1', target:'Klem 3 ↔ klem 4 · meter in serie', state:'Uit bij aansluiten · aan bij aflezen'},
    {id:'lamp-resistance', title:'Koude lamp E1', target:'E1:X1 ↔ E1:X2', state:'Los · koud · spanningsvrij'},
    {id:'nc-contact', title:'S0 · NC 11–12', target:'S0:11 ↔ S0:12', state:'Rust én bediend'},
    {id:'no-contact', title:'S1 · NO 13–14', target:'S1:13 ↔ S1:14', state:'Rust én bediend'},
    {id:'coil-resistance', title:'Spoel K1', target:'K1:A1 ↔ K1:A2', state:'Spanningsloos'},
    {id:'continuity', title:'Doorgangstest', target:'A ↔ B · draad / onderbreking / lamp', state:'Drie scenario’s'}
  ];

  const esc = value => String(value == null ? '' : value).replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  const stationIndex = id => STATIONS.findIndex(station => station.id === id);

  function renderReportRows() {
    return REPORT_ROWS.map((row, i) => {
      const multi = ['nc-contact','no-contact','continuity'].includes(row.id);
      const expectedPlaceholder = row.id === 'continuity' ? 'verwachting voor de drie gevallen' : row.id.includes('contact') ? 'rust en bediend' : 'waarde + eenheid';
      const measuredPlaceholder = row.id === 'continuity' ? 'draad: … · open: … · lamp: …' : row.id.includes('contact') ? 'rust: … · bediend: …' : 'waarde + eenheid';
      const textField = (key, label, placeholder, rows = 1) => rows > 1
        ? `<textarea data-m15-row="${row.id}:${key}" rows="${rows}" aria-label="${esc(label)} · ${esc(row.title)}" placeholder="${esc(placeholder)}"></textarea>`
        : `<input data-m15-row="${row.id}:${key}" aria-label="${esc(label)} · ${esc(row.title)}" placeholder="${esc(placeholder)}">`;
      return `<tr>
        <th scope="row"><b>${i + 1}. ${esc(row.title)}</b><small>${esc(row.target)}</small></th>
        <td>${textField('expected','Voorspelling',expectedPlaceholder,multi ? 2 : 1)}</td>
        <td>${textField('setup','Meterinstelling en aansluiting','stand · bereik · bus · parallel/serie',2)}</td>
        <td>${textField('state','Toestand',row.state,1)}</td>
        <td>${textField('reading','Gemeten waarde',measuredPlaceholder,multi ? 2 : 1)}</td>
        <td>${textField('interpretation','Besluit of verklaring','Wat betekent deze aflezing?',2)}</td>
      </tr>`;
    }).join('');
  }

  function render() {
    return `<div class="m15-assignment" id="m15Assignment">
      <section class="m15-assignment-intro" aria-labelledby="m15-assignment-intro-title">
        <div class="m15-kicker">PRAKTIJKOPDRACHT · SIMULEREN, METEN, RAPPORTEREN</div>
        <h4 id="m15-assignment-intro-title">Eén meetpracticum, acht meetstations</h4>
        <p>Doorloop de stations in volgorde. Stel bij elke proef de meter zelf in, plaats de meetpennen op de juiste punten, lees het display af en vul meteen de bijbehorende regel van je rapport in. Schrijf waarden altijd mét eenheid en noteer ook de toestand van de kring.</p>
        <div class="m15-scaffold">
          <article><b>1 · Voorspel</b><span>Noteer vóór elke meting wat je verwacht en waarom.</span></article>
          <article><b>2 · Stel in</b><span>Kies functie, bereik en rode bus. Zwart blijft in COM.</span></article>
          <article><b>3 · Meet</b><span>Plaats de pennen correct en controleer de kringtoestand.</span></article>
          <article><b>4 · Rapporteer</b><span>Noteer meetpunten, opstelling, aflezing, eenheid en besluit.</span></article>
        </div>
        <aside class="m15-safety" role="note">
          <b>Veiligheidsgrens — dit is een virtueel model</b>
          <p>De oefenkring is een simulatie van 24 V DC en is geen instructie om echte installaties te meten. Meet spanning parallel; neem een stroommeter alleen spanningsloos in serie op; meet Ω of doorgang uitsluitend aan een losgenomen, spanningsvrij onderdeel. Een stroommeter nooit parallel over een bron aansluiten. Maak geen onveilige simulatiefout na op een echte meter. Echte metingen gebeuren alleen na toestemming, volgens de schoolprocedure en onder toezicht van de leerkracht; raadpleeg de handleiding van het gebruikte toestel.</p>
        </aside>
      </section>

      <section class="m15-station-section" aria-labelledby="m15-station-heading">
        <div class="m15-section-heading"><div><span>INTERACTIEVE MULTIMETER</span><h4 id="m15-station-heading">Kies een meetstation</h4></div><div class="m15-station-count" id="m15StationCount" aria-live="polite">0 / ${STATIONS.length} stations afgevinkt</div></div>
        <nav class="m15-station-nav" id="m15StationNav" aria-label="Acht meetstations">
          ${STATIONS.map((station, i) => `<button type="button" data-m15-station="${i}" aria-pressed="${i === 0 ? 'true' : 'false'}"><span class="m15-station-number">${String(i + 1).padStart(2, '0')}</span><span class="m15-station-label">${esc(station.short)}</span><span class="m15-station-check" aria-hidden="true"></span></button>`).join('')}
        </nav>
        <article class="m15-station-card">
          <div class="m15-station-card-head"><span id="m15StationStep">METING 1 / ${STATIONS.length}</span><span id="m15StationCategory">VIRTUELE MEETOPSTELLING</span></div>
          <h5 id="m15StationTitle" aria-live="polite"></h5>
          <p class="m15-station-goal" id="m15StationGoal"></p>
          <ol class="m15-station-steps" id="m15StationSteps"></ol>
          <div class="m15-current-safety" id="m15StationSafety" hidden></div>
          <div class="m15-continuity-controls" id="m15ContinuityControls" role="group" aria-label="Kies een doorgangsscenario" hidden>
            <span>Vergelijk het meetpad:</span>
            <button type="button" data-m15-mode="good" aria-pressed="true">Goede draad</button>
            <button type="button" data-m15-mode="broken" aria-pressed="false">Onderbroken draad</button>
            <button type="button" data-m15-mode="lamp" aria-pressed="false">Lamp in het pad</button>
          </div>
          <div class="m15-simulator-heading"><b>VIRTUELE ELIX 15152 · KRINGSIMULATOR</b><span>Elke foutmelding geldt alleen voor deze simulatie.</span></div>
          <div id="m15Simulator" class="m15-simulator"></div>
          <p class="m15-live-feedback" id="m15LiveFeedback" role="status" aria-live="polite">Kies een station en voer de meting uit.</p>
          <div class="m15-station-actions"><button type="button" class="m15-complete-station" id="m15CompleteStation" aria-pressed="false">Markeer dit station als uitgevoerd</button><div><button type="button" id="m15PreviousStation" aria-label="Vorige meetstation">← Vorige</button><button type="button" id="m15NextStation">Volgende →</button></div></div>
        </article>
      </section>

      <section class="m15-report-section" aria-labelledby="m15-report-heading">
        <div class="m15-section-heading"><div><span>INLEVERDOCUMENT</span><h4 id="m15-report-heading">Meetrapport · invultabel</h4></div><div class="m15-report-tools"><button type="button" class="m15-symbol-btn" id="m15InsertOhm" aria-label="Voeg het Ω-teken in op de cursorpositie" title="Klik eerst in een invulveld en plaats de cursor">Ω <span>invoegen</span></button><span class="m15-autosave" id="m15SavedStatus" aria-live="polite">Wordt lokaal bewaard</span><span class="m15-symbol-status" id="m15SymbolStatus" role="status" aria-live="polite"></span></div></div>
        <p class="m15-report-intro">Vul de voorspelling eerst in. Werk daarna de meetinstelling, meetpunten en kringtoestand bij. Noteer de aflezing exact zoals die verschijnt, inclusief eenheid; gebruik voor meerdere toestanden de invulhint in de cel.</p>
        <div class="m15-report-meta">
          <label>Naam<input data-m15-meta="name" autocomplete="name"></label>
          <label>Klas<input data-m15-meta="class"></label>
          <label>Datum<input data-m15-meta="date" type="date"></label>
          <label>Meettoestel<input data-m15-meta="meter" value="Virtuele Elix 15152"></label>
        </div>
        <div class="m15-report-wrap" role="region" aria-label="Horizontaal verschuifbare invultabel voor het meetrapport" tabindex="0">
          <table class="m15-report-table">
            <thead><tr><th scope="col">Meting en meetpunten</th><th scope="col">Verwachting vóór de meting</th><th scope="col">Meterinstelling en aansluiting</th><th scope="col">Toestand</th><th scope="col">Gemeten waarde + eenheid</th><th scope="col">Besluit / verklaring</th></tr></thead>
            <tbody>${renderReportRows()}</tbody>
          </table>
        </div>
        <div class="m15-report-bottom">
          <label class="m15-reflection">Eindbesluit · Wat leerde je uit deze metingen? Noem ook één veiligheidsregel die je niet mag vergeten.<textarea data-m15-meta="reflection" rows="3" placeholder="Beschrijf je belangrijkste conclusie…"></textarea></label>
          <fieldset class="m15-safety-checks"><legend>Mijn veiligheidscontrole</legend>
            <label><input type="checkbox" data-m15-safety="voltage"><span>Bij spanning koos ik een V-stand en mat ik parallel.</span></label>
            <label><input type="checkbox" data-m15-safety="current"><span>Bij stroom begon ik spanningsloos en nam ik de meter in serie op.</span></label>
            <label><input type="checkbox" data-m15-safety="resistance"><span>Ω en doorgang gebruikte ik alleen voor een losgenomen, spanningsvrij onderdeel.</span></label>
            <label><input type="checkbox" data-m15-safety="parallel"><span>Ik weet dat een stroommeter nooit parallel over een bron mag.</span></label>
          </fieldset>
        </div>
        <div class="m15-report-actions"><button type="button" id="m15PrintReport">Rapport afdrukken / opslaan als pdf</button><button type="button" class="secondary" id="m15ClearReport">Rapport leegmaken</button><span id="m15SaveError" role="status" aria-live="polite"></span></div>
      </section>
    </div>`;
  }

  function savedData() {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}') || {}; }
    catch (_) { return {}; }
  }

  function init() {
    const root = document.getElementById('m15Assignment');
    if (!root || root.dataset.initialized === 'true') return;
    root.dataset.initialized = 'true';

    const stored = savedData();
    let data = stored && typeof stored === 'object' && !Array.isArray(stored) ? stored : {};
    data.meta = data.meta || {};
    data.rows = data.rows || {};
    data.safety = data.safety || {};
    data.done = Array.isArray(data.done) ? data.done : [];

    const simHost = root.querySelector('#m15Simulator');
    const title = root.querySelector('#m15StationTitle');
    const goal = root.querySelector('#m15StationGoal');
    const steps = root.querySelector('#m15StationSteps');
    const stepLabel = root.querySelector('#m15StationStep');
    const safety = root.querySelector('#m15StationSafety');
    const feedback = root.querySelector('#m15LiveFeedback');
    const continuityControls = root.querySelector('#m15ContinuityControls');
    const symbolStatus = root.querySelector('#m15SymbolStatus');
    let activeIndex = 0;
    let api = null;
    let lastTextField = null;

    root.querySelectorAll('[data-m15-meta]').forEach(field => {
      const key = field.dataset.m15Meta;
      if (data.meta[key] != null) field.value = String(data.meta[key]);
    });
    root.querySelectorAll('[data-m15-row]').forEach(field => {
      const [row, key] = field.dataset.m15Row.split(':');
      if (data.rows[row] && data.rows[row][key] != null) field.value = String(data.rows[row][key]);
    });
    root.querySelectorAll('[data-m15-safety]').forEach(field => {
      field.checked = Boolean(data.safety[field.dataset.m15Safety]);
    });

    function save() {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
        const status = root.querySelector('#m15SavedStatus');
        if (status) status.textContent = 'Automatisch bewaard in deze browser';
        const error = root.querySelector('#m15SaveError');
        if (error) error.textContent = '';
        return true;
      } catch (_) {
        const status = root.querySelector('#m15SavedStatus');
        if (status) status.textContent = 'Lokaal bewaren is niet gelukt';
        const error = root.querySelector('#m15SaveError');
        if (error) error.textContent = 'Bewaar of druk je rapport af voordat je deze pagina sluit.';
        return false;
      }
    }

    function updateDoneUI() {
      root.querySelectorAll('[data-m15-station]').forEach(button => {
        const i = Number(button.dataset.m15Station);
        const done = Boolean(data.done[i]);
        button.classList.toggle('is-done', done);
        button.querySelector('.m15-station-check').textContent = done ? '✓' : '';
      });
      const doneCount = data.done.filter(Boolean).length;
      const count = root.querySelector('#m15StationCount');
      if (count) count.textContent = `${doneCount} / ${STATIONS.length} stations afgevinkt`;
      const complete = root.querySelector('#m15CompleteStation');
      if (complete) {
        complete.setAttribute('aria-pressed', String(Boolean(data.done[activeIndex])));
        complete.textContent = data.done[activeIndex] ? 'Station als uitgevoerd gemarkeerd ✓' : 'Markeer dit station als uitgevoerd';
      }
    }

    function feedbackFor(a, station) {
      if (!a) return 'Kies de meetfunctie en plaats beide meetpennen op de aangeduide punten.';
      if (a.rd && a.rd.danger === 'live') return 'VEILIGHEIDSSTOP: Ω of doorgang wordt op een kring onder spanning gemeten. Schakel de virtuele voeding uit en volg de juiste procedure.';
      if (station.id === 'series-current' && (a.st.supplyTrip || Object.values(a.st.trip || {}).some(Boolean) || !a.st.meter.fuse20 || !a.st.meter.fuseMA)) return 'VEILIGHEIDSSTOP: een beveiliging in de simulatie is aangesproken. Bekijk de foutmelding in het meetlabo, schakel niet opnieuw in en corrigeer eerst de virtuele meetopstelling.';
      if (a.rd && a.rd.hint) return a.rd.hint;
      if (station.id === 'series-current' && !a.st.power && a.st.probe.red && a.st.probe.black) return 'De meter is aangesloten terwijl de voeding uit staat. Controleer dat de meter in serie staat; schakel daarna de simulatievoeding in om de stroom af te lezen.';
      if (a.st.probe.red && a.st.probe.black && a.rd && a.rd.txt) return `Simulatoraflezing: ${a.rd.txt}${a.rd.unit ? ` ${a.rd.unit}` : ''}${a.rd.beep ? ' · de meter piept' : ''}. Noteer waarde en eenheid in de rapporttabel.`;
      return `Plaats beide meetpennen op de meetpunten voor deze opdracht: ${station.goal}`;
    }

    function setContinuityMode(mode) {
      if (!api || !continuityControls) return;
      const conductance = {good: 1 / 0.3, broken: null, lamp: 1 / 80}[mode];
      api.st.extraRes = conductance ? [['A', 'B', conductance]] : [];
      continuityControls.querySelectorAll('[data-m15-mode]').forEach(button => {
        button.setAttribute('aria-pressed', String(button.dataset.m15Mode === mode));
      });
      api.render();
    }

    function showStation(index) {
      const nextIndex = Math.max(0, Math.min(STATIONS.length - 1, Number(index) || 0));
      if (nextIndex === activeIndex && api) return;
      activeIndex = nextIndex;
      const station = STATIONS[activeIndex];
      root.querySelectorAll('[data-m15-station]').forEach(button => {
        const selected = Number(button.dataset.m15Station) === activeIndex;
        button.setAttribute('aria-pressed', String(selected));
        button.classList.toggle('is-active', selected);
      });
      stepLabel.textContent = `METING ${activeIndex + 1} / ${STATIONS.length}`;
      title.textContent = station.title;
      goal.textContent = `Doel: ${station.goal}`;
      steps.innerHTML = station.steps.map(item => `<li>${item}</li>`).join('');
      safety.hidden = !station.safety;
      safety.textContent = station.safety || '';
      continuityControls.hidden = station.special !== 'continuity';
      const previous = root.querySelector('#m15PreviousStation');
      const next = root.querySelector('#m15NextStation');
      previous.disabled = activeIndex === 0;
      next.disabled = activeIndex === STATIONS.length - 1;
      updateDoneUI();

      try {
        api = MM.mount(simHost, station.scene(), {
          pos: station.options.pos,
          power: station.options.power,
          leadR: station.id === 'continuity' ? 0 : undefined,
          onUpdate: current => {
            feedback.textContent = feedbackFor(current, station);
          }
        });
        if (station.special === 'continuity') setContinuityMode('good');
      } catch (error) {
        api = null;
        feedback.textContent = `De simulatie kon niet worden gestart: ${error.message}`;
        console.error('M15 meetpracticum:', error);
      }
    }

    function getField(selector) {
      const field = root.querySelector(selector);
      return field ? field.value : '';
    }
    function getValue(selector) {
      const field = root.querySelector(selector);
      return field ? field.checked : false;
    }

    function printReport() {
      const meta = key => getField(`[data-m15-meta="${key}"]`);
      const escPrint = value => esc(value).replace(/\n/g, '<br>');
      const rows = REPORT_ROWS.map((row, i) => {
        const value = key => getField(`[data-m15-row="${row.id}:${key}"]`);
        return `<tr><th>${i + 1}. ${escPrint(row.title)}<br><small>${escPrint(row.target)}</small></th><td>${escPrint(value('expected'))}</td><td>${escPrint(value('setup'))}</td><td>${escPrint(value('state'))}</td><td>${escPrint(value('reading'))}</td><td>${escPrint(value('interpretation'))}</td></tr>`;
      }).join('');
      const safetyLines = Array.from(root.querySelectorAll('[data-m15-safety]')).map(field => `<li>${field.checked ? '☑' : '☐'} ${escPrint(field.parentElement.textContent.trim())}</li>`).join('');
      const html = `<!doctype html><html lang="nl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Meetrapport · Module 15</title><style>
        body{font:14px/1.45 Arial,sans-serif;color:#213128;margin:24px}h1{font-size:22px;margin:0 0 4px}h2{font-size:16px;margin:22px 0 8px}.meta{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin:14px 0 18px}.meta div{border-bottom:1px solid #849287;padding:4px}.meta b{display:block;font-size:10px;color:#5b6d5e;text-transform:uppercase}table{border-collapse:collapse;width:100%;font-size:10px;table-layout:fixed}th,td{border:1px solid #9eaca0;padding:6px;vertical-align:top;overflow-wrap:anywhere}thead th{background:#eaf1e8}tbody th{width:18%;text-align:left}.checklist{padding-left:20px;font-size:12px}.reflection{border:1px solid #9eaca0;min-height:55px;padding:8px;white-space:pre-wrap}@media print{body{margin:12mm}.meta{grid-template-columns:repeat(4,1fr)}table{font-size:9px}tr{break-inside:avoid}}</style></head><body>
        <h1>Meetrapport · Module 15</h1><div>Virtueel meetpracticum · TSmartLabs</div>
        <div class="meta"><div><b>Naam</b>${escPrint(meta('name'))}</div><div><b>Klas</b>${escPrint(meta('class'))}</div><div><b>Datum</b>${escPrint(meta('date'))}</div><div><b>Meettoestel</b>${escPrint(meta('meter'))}</div></div>
        <table><thead><tr><th>Meting / meetpunten</th><th>Verwachting</th><th>Instelling / aansluiting</th><th>Toestand</th><th>Aflezing + eenheid</th><th>Besluit / verklaring</th></tr></thead><tbody>${rows}</tbody></table>
        <h2>Eindbesluit</h2><div class="reflection">${escPrint(meta('reflection'))}</div><h2>Veiligheidscontrole</h2><ul class="checklist">${safetyLines}</ul>
        <p>Dit rapport beschrijft uitsluitend een virtuele oefenkring. Echte metingen gebeuren alleen volgens de schoolprocedure en onder toezicht.</p></body></html>`;
      const printWindow = window.open('', '_blank');
      if (printWindow) {
        printWindow.document.open();
        printWindow.document.write(html);
        printWindow.document.close();
        printWindow.focus();
        window.setTimeout(() => printWindow.print(), 250);
      } else {
        const reportSection = root.querySelector('.m15-report-section');
        const keepVisible = new Set();
        const ancestorElements = [];
        for (let node = reportSection; node && node !== document.body; node = node.parentElement) {
          keepVisible.add(node);
          node.classList.add('m15-print-ancestor');
          ancestorElements.push(node);
        }
        reportSection.querySelectorAll('*').forEach(node => keepVisible.add(node));
        const hiddenElements = [];
        document.body.querySelectorAll('*').forEach(node => {
          if (!keepVisible.has(node)) {
            node.classList.add('m15-print-hidden');
            hiddenElements.push(node);
          }
        });
        const documentRoot = document.documentElement;
        documentRoot.classList.add('m15-print-report-only');
        let cleaned = false;
        const cleanup = () => {
          if (cleaned) return;
          cleaned = true;
          documentRoot.classList.remove('m15-print-report-only');
          ancestorElements.forEach(node => node.classList.remove('m15-print-ancestor'));
          hiddenElements.forEach(node => node.classList.remove('m15-print-hidden'));
          window.removeEventListener('afterprint', cleanup);
        };
        window.addEventListener('afterprint', cleanup, {once:true});
        try { window.print(); }
        catch (_) { cleanup(); }
        finally { window.setTimeout(cleanup, 60000); }
      }
    }

    root.addEventListener('focusin', event => {
      const field = event.target;
      if (field.matches('[data-m15-meta], [data-m15-row]') && field.type !== 'date' && typeof field.setRangeText === 'function') lastTextField = field;
    });
    const insertOhmButton = root.querySelector('#m15InsertOhm');
    insertOhmButton.addEventListener('mousedown', event => event.preventDefault());
    insertOhmButton.addEventListener('click', () => {
      if (!lastTextField || !lastTextField.isConnected) {
        symbolStatus.textContent = 'Klik eerst in een invulveld en plaats de cursor; klik daarna op Ω invoegen.';
        return;
      }
      const start = Number.isInteger(lastTextField.selectionStart) ? lastTextField.selectionStart : lastTextField.value.length;
      const end = Number.isInteger(lastTextField.selectionEnd) ? lastTextField.selectionEnd : start;
      lastTextField.setRangeText('Ω', start, end, 'end');
      lastTextField.focus({preventScroll:true});
      lastTextField.dispatchEvent(new Event('input', {bubbles:true}));
      symbolStatus.textContent = 'Ω ingevoegd.';
    });

    root.addEventListener('input', event => {
      const field = event.target;
      if (field.matches('[data-m15-meta]')) data.meta[field.dataset.m15Meta] = field.value;
      else if (field.matches('[data-m15-row]')) {
        const [row, key] = field.dataset.m15Row.split(':');
        data.rows[row] = data.rows[row] || {};
        data.rows[row][key] = field.value;
      }
      if (field.matches('[data-m15-meta], [data-m15-row]')) save();
    });
    root.addEventListener('change', event => {
      const field = event.target;
      if (field.matches('[data-m15-safety]')) {
        data.safety[field.dataset.m15Safety] = field.checked;
        save();
      }
    });
    root.querySelector('#m15StationNav').addEventListener('click', event => {
      const button = event.target.closest('[data-m15-station]');
      if (button) showStation(Number(button.dataset.m15Station));
    });
    continuityControls.addEventListener('click', event => {
      const button = event.target.closest('[data-m15-mode]');
      if (button) setContinuityMode(button.dataset.m15Mode);
    });
    root.querySelector('#m15CompleteStation').addEventListener('click', () => {
      data.done[activeIndex] = !data.done[activeIndex];
      save();
      updateDoneUI();
    });
    root.querySelector('#m15PreviousStation').addEventListener('click', () => showStation(activeIndex - 1));
    root.querySelector('#m15NextStation').addEventListener('click', () => showStation(activeIndex + 1));
    root.querySelector('#m15PrintReport').addEventListener('click', printReport);
    root.querySelector('#m15ClearReport').addEventListener('click', () => {
      if (!window.confirm('Het volledige meetrapport en de stationsvinkjes wissen?')) return;
      data = {meta:{}, rows:{}, safety:{}, done:[]};
      root.querySelectorAll('[data-m15-meta], [data-m15-row]').forEach(field => {
        if (field.dataset.m15Meta === 'meter') field.value = 'Virtuele Elix 15152';
        else field.value = '';
      });
      root.querySelectorAll('[data-m15-safety]').forEach(field => { field.checked = false; });
      save();
      updateDoneUI();
    });

    showStation(0);
    updateDoneUI();
  }

  window.M15Assignment = {render, init};
})();
