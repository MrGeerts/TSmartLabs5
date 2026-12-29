(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.TSMModuleSearch = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const STOP_WORDS = new Set([
    'de', 'het', 'een', 'en', 'of', 'van', 'voor', 'met', 'in', 'op', 'aan', 'uit',
    'bij', 'naar', 'te', 'is', 'zijn', 'hoe', 'wat', 'ik', 'je', 'jij', 'jouw',
    'mijn', 'deze', 'dit', 'die', 'dat', 'om', 'welke', 'welk', 'over', 'waar',
    'vind', 'vindt', 'zoeken', 'zoek', 'wil', 'wilt', 'graag', 'meer', 'leren',
    'werkt', 'werking', 'werken', 'gebruik', 'gebruiken', 'doet', 'doen', 'iets',
    'module', 'modules', 'onderwerp', 'onderwerpen', 'toon', 'geef', 'kan', 'kun',
    'ik', 'me', 'mij', 'ons', 'van', 'als', 'dan', 'ook', 'op', 'met', 'al',
    'the', 'a', 'an', 'and', 'or', 'for', 'to', 'of', 'in', 'on', 'how', 'what',
    'where', 'find', 'search', 'about', 'please'
  ]);

  // Gewone leerlingentaal, afkortingen en synoniemen uit de elektrotechniek.
  const SYNONYMS = {
    aardlek: ['differentieel', 'differentieelschakelaar', 'aardlekschakelaar', 'lekstroom'],
    aardlekschakelaar: ['differentieel', 'differentieelschakelaar', 'aardlek', 'lekstroom'],
    aardlekschakelaars: ['aardlekschakelaar', 'differentieel', 'differentieelschakelaar', 'aardlek'],
    verliesstroomschakelaar: ['differentieel', 'differentieelschakelaar', 'aardlek'],
    verliesstroomschakelaars: ['verliesstroomschakelaar', 'differentieel', 'aardlek'],
    differentieel: ['aardlek', 'aardlekschakelaar', 'differentieelschakelaar', 'verliesstroomschakelaar'],
    differentieelschakelaar: ['differentieel', 'aardlek', 'aardlekschakelaar', 'verliesstroomschakelaar'],
    differentieelschakelaars: ['differentieelschakelaar', 'differentieel', 'aardlek', 'aardlekschakelaar'],
    lekstroom: ['differentieel', 'aardlek', 'bescherming'],
    zekering: ['automaat', 'installatieautomaat', 'beveiliging'],
    zekeringen: ['automaat', 'installatieautomaat', 'beveiliging'],
    automaten: ['automaat', 'installatieautomaat'],
    pv: ['zonnepaneel', 'fotovoltaisch'],
    zonnepanelen: ['zonnepaneel', 'pv', 'fotovoltaisch'],
    zonnepaneel: ['zonnepanelen', 'pv', 'fotovoltaisch'],
    fotovoltaisch: ['pv', 'zonnepaneel', 'zonnepanelen'],
    solar: ['zonnepaneel', 'zonnepanelen', 'pv'],
    windmolen: ['windturbine', 'windenergie'],
    windmolens: ['windmolen', 'windturbine', 'windenergie'],
    windturbine: ['windmolen', 'windenergie'],
    windturbines: ['windturbine', 'windmolen', 'windenergie'],
    accu: ['batterij', 'thuisbatterij', 'opslag'],
    accus: ['accu', 'batterij', 'thuisbatterij'],
    batterij: ['accu', 'thuisbatterij', 'opslag'],
    batterijen: ['batterij', 'accu', 'thuisbatterij', 'opslag'],
    battery: ['accu', 'batterij', 'thuisbatterij'],
    laadpaal: ['laadpunt', 'evse', 'elektrische wagen'],
    laadpalen: ['laadpaal', 'laadpunt', 'evse'],
    laadpunt: ['laadpaal', 'evse', 'elektrische wagen'],
    laadpunten: ['laadpunt', 'laadpaal', 'evse'],
    autos: ['elektrische wagen', 'laadpaal', 'laadpunt'],
    charger: ['laadpaal', 'laadpunt', 'evse'],
    ev: ['laadpaal', 'laadpunt', 'elektrische wagen'],
    spanningsmeter: ['multimeter', 'voltmeter', 'spanning'],
    voltmeter: ['multimeter', 'spanning'],
    stroommeter: ['multimeter', 'ampere', 'stroom'],
    amperemeter: ['multimeter', 'stroom'],
    ohmmeter: ['multimeter', 'weerstand', 'ohm'],
    weerstandmeter: ['multimeter', 'weerstand', 'ohm'],
    ohm: ['weerstand', 'wet'],
    wisselschakelaar: ['wisselschakeling', 'basisschakeling'],
    kruisschakelaar: ['kruisschakeling', 'basisschakeling'],
    schakelaar: ['schakelaars', 'schakeling', 'verlichting'],
    schakelaars: ['schakelaar', 'schakeling', 'verlichting'],
    lichtschakelaar: ['schakelaar', 'basisschakeling', 'verlichting'],
    lampen: ['lamp', 'verlichting', 'basisschakeling'],
    sensoren: ['sensor', 'sensortechniek', 'detectie'],
    sensors: ['sensor', 'sensortechniek', 'detectie'],
    tijdschakelaar: ['tijdrelais', 'tijdvertraging'],
    timer: ['tijdrelais', 'ton', 'tof', 'plc'],
    timers: ['tijdrelais', 'ton', 'tof', 'plc'],
    ton: ['on', 'delay', 'tijdrelais'],
    tof: ['off', 'delay', 'tijdrelais'],
    oscilloscope: ['oscilloscoop', 'functiegenerator', 'signaal'],
    scope: ['oscilloscoop', 'functiegenerator', 'signaal'],
    transfo: ['transformator'],
    transformer: ['transformator'],
    transformatoren: ['transformator'],
    transformators: ['transformator'],
    elektromotor: ['motor', 'motorschakeling', 'motorsturing'],
    elektromotoren: ['motor', 'motoren', 'motorschakeling'],
    motoren: ['motor', 'elektromotor', 'motorschakeling'],
    motor: ['elektromotor', 'motorsturing', 'motorschakeling'],
    contactor: ['contactoren', 'motorsturing', 'relais'],
    contactoren: ['contactor', 'motorsturing', 'relais'],
    plc: ['siemens', 'logo', 'besturing'],
    ladder: ['plc', 'siemens', 'logo'],
    pneumatiek: ['pneumatica', 'perslucht'],
    perslucht: ['pneumatica', 'cilinder', 'ventiel'],
    drukknop: ['bediening', 'startknop', 'stopknop'],
    knop: ['drukknop', 'bediening'],
    symbol: ['symbool', 'symbolen'],
    symbols: ['symbool', 'symbolen'],
    symbool: ['symbolen', 'tekenen'],
    groef: ['sleuf', 'slijpen', 'uitkappen'],
    sleuven: ['sleuf', 'slijpen', 'uitkappen'],
    sleufslijper: ['slijper', 'slijpen', 'kappen'],
    slijpschijf: ['slijper', 'slijpen', 'kappen'],
    grinder: ['slijper', 'slijpen', 'sleuf'],
    sloophamer: ['uitkappen', 'kappen', 'sleuf'],
    vca: ['veiligheid', 'werf', 'checklist'],
    pbm: ['veiligheid', 'persoonlijke bescherming'],
    safety: ['veiligheid', 'vca', 'lmra', 'tra'],
    grounding: ['aarding', 'aardingsgeleider', 'pe'],
    earthing: ['aarding', 'aardingsgeleider', 'pe'],
    ground: ['aarding', 'aardingsgeleider', 'pe'],
    risk: ['risico', 'risicoanalyse', 'lmra', 'tra'],
    risico: ['risicoanalyse', 'lmra', 'tra'],
    lra: ['lmra', 'risicoanalyse'],
    huis: ['woning', 'huisinstallatie'],
    huisinstallatie: ['woning', 'meterkast', 'verdeelkast'],
    stopcontact: ['huisinstallatie', 'kring', 'installatie'],
    stopcontacten: ['stopcontact', 'huisinstallatie', 'kring'],
    schemas: ['schema', 'eendraadschema', 'bedradingsschema'],
    eendraadschemas: ['eendraadschema', 'schema', 'verdeelkast'],
    bestellijsten: ['bestellijst', 'excel', 'materiaallijst'],
    breaker: ['zekering', 'automaat', 'installatieautomaat'],
    fuse: ['zekering', 'automaat', 'installatieautomaat'],
    kast: ['verdeelkast', 'meterkast', 'kastgenerator'],

    meterbord: ['meterkast', 'digitale meter'],
    wind: ['windenergie', 'windturbine', 'windmolen']
  };

  // Extra zoektermen op dashboardmodules, ook als ze niet in de korte kaarttekst staan.
  const MODULE_KEYWORDS = {
    M01: 'elektrische symbolen symbool symbolenbibliotheek tekenen tekenbord schema tekening diagram',
    M02: 'serieschakeling parallelschakeling gemengde schakeling stroom spanning weerstand wet van ohm vervangingsweerstand rekenvoorbeeld',
    M03: 'eenpolig tweepolig wisselschakeling kruisschakeling lichtschakelaar lamp basisschakeling stroomkring',
    M04: 'niko home control domotica smart home slimme woning buskabel busbekabeling bedieningen acties routines automatisering',
    M05: 'start stop startstop voorrang start voorrang stop stuurkring vergrendeling contactor relais',
    M06: 'tijdrelais on-delay off-delay inschakelvertraging uitschakelvertraging timer TON TOF tijdsturing',
    M07: 'sinus wisselspanning wisselstroom AC frequentie periode amplitude effectieve waarde RMS oscilloscoop fase',
    M08: 'industrieel plan planlezen elektrisch schema bedradingsschema START STOP relais stuurkring tijdrelais',
    M09: 'eplan digitaal tekenen tekenprogramma elektrisch schema project pagina symbolen verbinding pdf export',
    M10: 'drukknop signaallamp signaaleenheid bedieningspaneel kleurcode standenschakelaar NO NC bediening',
    M11: 'aarding aarde aardingsgeleider PE differentieel aardlekschakelaar aardlek automaat zekering kortsluiting overbelasting lekstroom aanraakgevaar bescherming equipotentiale verbinding',
    M12: 'magneet magnetisme magneetpolen magnetisch veld veldlijnen flux permeabiliteit magnetisatie remanentie weekijzer',
    M13: 'elektromagneet elektromagnetisme spoel veldsterkte MMK rechterhandregel relais installatieautomaat kortsluiting inductie',
    M14: 'lorentzkracht linkerhandregel elektromotor elektromagnetische kracht koppel collector gelijkstroommotor universele motor',
    M15: 'multimeter meten meetpennen meetbussen voltmeter amperemeter ohmmeter spanning stroom weerstand continuiteit doorgang kortsluiting Elix 15152',
    M16: 'motorsturing motorschakeling motorbeveiliging contactor contactoren sterdriehoek ster driehoek typeplaat EPLAN foutzoeken vermogenskring stuurkring',
    M17: 'sensor inductief capacitief PNP NPN NO NC naderingsschakelaar positiesensor fotocel detectie',
    M18: 'meterkast digitale meter 25D60 aansluitkast aansluitscheider Fluvius netbeheerder aansluiting voeding aarding',
    M19: 'hernieuwbare energie zonne energie zon wind windmolen windturbine PV zonnepanelen fotovoltaisch omvormer inverter generator thuisbatterij accu opslag laadpaal laadpunt EV elektrische wagen energieverbruik kW kWh',
    M20: 'elektropneumatica pneumatiek pneumatica Festo perslucht cilinder ventiel klep 5/2 3/2 ISO poortnummer spoel snelheid sensor',
    M21: 'verdeelkast zekeringkast zekeringenkast kastgenerator installatiekast automaat differentieel kamgeleider rail Niko dimmer overspanningsbeveiliging eendraadschema materiaallijst',
    M22: 'VCA veiligheid veilig werken werf bouwplaats PBM persoonlijke beschermingsmiddelen risico gevaar checklist certificaat ladder brand evacuatie werkvergunning',
    M23: 'sleuf sleuven sleuven slijpen kappen uitkappen slijpmachine slijpschijf haakse slijper sleuvenzaag sleuvenfrees muursleuf leidingzoeker stofbescherming PBM toolboxfiche veiligheidscheck',
    M24: 'PLC Siemens LOGO logo programmeerbare sturing besturing ladder I/O ingang uitgang EN OF NIET NEN NOF XOF TON TOF RS set reset timer',
    M25: 'Simurelay relais contactor contactorbesturing stuurkring simulatie simulator app Mordia Studio',
    M26: 'huisinstallatie Trikker grondplan situatieplan eendraadschema elektrisch dossier project EPLAN bestellijst Excel kringen schema stopcontact',
    M27: 'LMRA LRA TRA taakrisicoanalyse risicoanalyse risico beoordeling gevaren preventiemaatregel restrisico risico matrix AI voorbeeld veiligheid',
    M28: 'oscilloscoop oscilloscope functiegenerator signaalgolf V/div tijd/div trigger RMS Vpp piek piek frequentie fase cursor XY meting',
    M29: 'transformator transfo transformer windingen primaire secundaire inductie magnetische flux spanningsverhouding stroomverhouding impedantie',
    M30: 'EduVolt Designer elektrisch ontwerp simulatie simulator app motorsturing PLC Ladder schema Windows Android',
    M31: 'elektromotor elektromotoren motoren DC gelijkstroom AC wisselstroom eenfasig driefasig kooirotor kooianker slip synchroonmotor synchrone snelheid BLDC rotor stator typeplaat toerental'
  };

  const FIELD_WEIGHTS = {
    id: 20,
    title: 14,
    tag: 9,
    keywords: 8,
    goals: 5,
    description: 4,
    content: 1
  };

  function normalizeSearchText(value) {
    return String(value == null ? '' : value)
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLocaleLowerCase('nl')
      .replace(/[’'`]/g, '')
      .replace(/[‐‑‒–—−]/g, ' ')
      .replace(/[^a-z0-9]+/g, ' ')
      .trim();
  }

  function meaningfulTerms(query) {
    return [...new Set(normalizeSearchText(query)
      .split(/\s+/)
      .filter(term => term && !STOP_WORDS.has(term)))];
  }

  function hasSearchTerms(query) {
    return meaningfulTerms(query).length > 0;
  }

  function editDistanceAtMostOne(a, b) {
    if (Math.abs(a.length - b.length) > 1 || a === b) return false;
    let i = 0;
    let j = 0;
    let edits = 0;
    while (i < a.length && j < b.length) {
      if (a[i] === b[j]) {
        i++;
        j++;
        continue;
      }
      if (++edits > 1) return false;
      if (a.length > b.length) i++;
      else if (b.length > a.length) j++;
      else {
        i++;
        j++;
      }
    }
    if (i < a.length || j < b.length) edits++;
    return edits <= 1;
  }

  function tokenQuality(queryToken, fieldTokens) {
    if (fieldTokens.has(queryToken)) return 1;
    let best = 0;
    for (const token of fieldTokens) {
      if (token.length < 2 || queryToken.length < 2) continue;
      if (token.startsWith(queryToken)) best = Math.max(best, 0.86);
      else if (queryToken.length >= 4 && token.includes(queryToken)) best = Math.max(best, 0.62);
      else if (Math.max(token.length, queryToken.length) >= 5 && editDistanceAtMostOne(queryToken, token)) {
        best = Math.max(best, 0.48);
      }
    }
    return best;
  }

  function getFields(module) {
    const rawId = String(module.id || '');
    const idDigits = rawId.match(/\d+/)?.[0] || '';
    const number = idDigits ? String(Number(idDigits)) : '';
    const paddedNumber = number ? number.padStart(2, '0') : '';
    return {
      id: `${rawId} module ${number} ${paddedNumber}`,
      title: module.title || '',
      tag: module.tag || '',
      keywords: MODULE_KEYWORDS[rawId] || '',
      goals: Array.isArray(module.list) ? module.list.join(' ') : '',
      description: module.desc || '',
      content: module.content || ''
    };
  }

  function searchModules(modules, query) {
    const source = Array.isArray(modules) ? modules : [];
    const terms = meaningfulTerms(query);
    if (!terms.length) return source.map((module, index) => ({ module, score: 0, index }));

    const phrase = normalizeSearchText(query);
    const results = [];
    source.forEach((module, index) => {
      const fields = getFields(module);
      const normalizedFields = {};
      const tokenSets = {};
      for (const key of Object.keys(FIELD_WEIGHTS)) {
        normalizedFields[key] = normalizeSearchText(fields[key]);
        tokenSets[key] = new Set(normalizedFields[key].split(/\s+/).filter(Boolean));
      }

      let score = 0;
      for (const term of terms) {
        const alternatives = [term, ...(SYNONYMS[term] || [])]
          .map(alias => normalizeSearchText(alias).split(/\s+/).filter(Boolean))
          .filter(words => words.length);
        let bestForTerm = 0;

        for (const words of alternatives) {
          const isDirectTerm = words.length === 1 && words[0] === term;
          const synonymPenalty = isDirectTerm ? 1 : 0.68;
          for (const [field, weight] of Object.entries(FIELD_WEIGHTS)) {
            const qualities = words.map(word => tokenQuality(word, tokenSets[field]));
            if (qualities.some(quality => quality === 0)) continue;
            const phraseQuality = Math.min(...qualities);
            bestForTerm = Math.max(bestForTerm, weight * phraseQuality * synonymPenalty);
          }
        }

        // Every meaningful word must match, so multiword searches stay precise.
        if (!bestForTerm) return;
        score += bestForTerm;
      }

      if (phrase.length >= 2) {
        for (const [field, weight] of Object.entries(FIELD_WEIGHTS)) {
          if (normalizedFields[field].includes(phrase)) score += weight * 0.55;
        }
      }
      results.push({ module, score, index });
    });

    return results.sort((a, b) => b.score - a.score || a.index - b.index);
  }

  return { normalizeSearchText, meaningfulTerms, hasSearchTerms, searchModules };
});
