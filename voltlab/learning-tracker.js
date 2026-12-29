'use strict';

(function attachLearningTracker(root, factory) {
  const api = factory(root);
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.TSMLearningTracker = api;
})(typeof window !== 'undefined' ? window : globalThis, function createLearningTracker(root) {
  const STORAGE_KEY = 'tsm-learning-tracker-v1';
  const SELF_EVALUATIONS = Object.freeze([
    Object.freeze({id: 'understood', label: 'Ik begrijp het', icon: '🟢'}),
    Object.freeze({id: 'practice', label: 'Ik moet nog oefenen', icon: '🟠'}),
    Object.freeze({id: 'help', label: 'Ik heb extra uitleg nodig', icon: '🔴'})
  ]);
  // Stable IDs belong to lesson parts, not their display names or changing numeric positions.
  // Each module has explicit stable IDs. Module-specific adapters are enabled only after tests.
  const MODULE_DEFINITIONS = Object.freeze({
    M01: Object.freeze({title: "Symbolen correct tekenen", route: "symbolen.html", lessons: Object.freeze([
      Object.freeze({id: "m01-welkom-leerdoelen", title: "Welkom & leerdoelen"}),
      Object.freeze({id: "m01-symbolen-contactnummers", title: "Symbolen & contactnummers"}),
      Object.freeze({id: "m01-symbolenbibliotheek", title: "Symbolenbibliotheek"}),
      Object.freeze({id: "m01-tekenregels", title: "Tekenregels"}),
      Object.freeze({id: "m01-tekenbord", title: "Tekenbord"}),
      Object.freeze({id: "m01-symbolen-in-schema", title: "Symbolen in een schema"}),
      Object.freeze({id: "m01-vergelijk-verbeter", title: "Vergelijk & verbeter"}),
      Object.freeze({id: "m01-oefenen-samenvatten", title: "Oefenen & samenvatten"}),
    ])}),
    M02: Object.freeze({title: "Serie- en parallelschakelingen", route: "serie-parallel.html", lessons: Object.freeze([
      Object.freeze({id: "m02-welkom-en-leerdoelen", title: "Welkom & leerdoelen"}),
      Object.freeze({id: "m02-stroom-spanning-en-weerstand", title: "Stroom, spanning en weerstand"}),
      Object.freeze({id: "m02-de-wet-van-ohm", title: "De wet van Ohm"}),
      Object.freeze({id: "m02-de-serieschakeling", title: "De serieschakeling"}),
      Object.freeze({id: "m02-de-parallelschakeling", title: "De parallelschakeling"}),
      Object.freeze({id: "m02-gemengde-schakelingen", title: "Gemengde schakelingen"}),
      Object.freeze({id: "m02-vervangingsweerstand", title: "Vervangingsweerstand"}),
      Object.freeze({id: "m02-elektrisch-vermogen", title: "Elektrisch vermogen"}),
      Object.freeze({id: "m02-soortelijke-weerstand-wet-van-pouillet", title: "Soortelijke weerstand · Wet van Pouillet"}),
      Object.freeze({id: "m02-oefenen-en-samenvatten", title: "Oefenen & samenvatten"}),
    ]), defaultStart: 'intro'}),
    M03: Object.freeze({title: "Basisschakelingen", route: "basisschakelingen.html", lessons: Object.freeze([
      Object.freeze({id: "m03-welkom-en-veiligheid", title: "Welkom & veiligheid"}),
      Object.freeze({id: "m03-eenpolige-schakeling", title: "Eenpolige schakeling"}),
      Object.freeze({id: "m03-tweepolige-schakeling", title: "Tweepolige schakeling"}),
      Object.freeze({id: "m03-serieschakeling", title: "Serieschakeling"}),
      Object.freeze({id: "m03-wisselschakeling", title: "Wisselschakeling"}),
      Object.freeze({id: "m03-kruisschakeling", title: "Kruisschakeling"}),
      Object.freeze({id: "m03-kiezen-en-plan-lezen", title: "Kiezen & plan lezen"}),
      Object.freeze({id: "m03-in-de-bouw-preflex", title: "In de bouw - Preflex"}),
      Object.freeze({id: "m03-oefenen-en-samenvatten", title: "Oefenen & samenvatten"}),
    ])}),
    M04: Object.freeze({title: "Domotica Niko Home Control", route: "niko-domotica.html", lessons: Object.freeze([
      Object.freeze({id: "m04-welkom-en-leerdoelen", title: "Welkom & leerdoelen"}),
      Object.freeze({id: "m04-wat-is-domotica", title: "Wat is domotica?"}),
      Object.freeze({id: "m04-de-opleidingskoffer", title: "De opleidingskoffer"}),
      Object.freeze({id: "m04-ontdek-het-grondplan", title: "Ontdek het grondplan"}),
      Object.freeze({id: "m04-nieuw-project-en-ruimtes", title: "Nieuw project & ruimtes"}),
      Object.freeze({id: "m04-bedieningen-en-toestellen", title: "Bedieningen & toestellen"}),
      Object.freeze({id: "m04-een-basisactie-maken", title: "Een basisactie maken"}),
      Object.freeze({id: "m04-acties-per-ruimte", title: "Acties per ruimte"}),
      Object.freeze({id: "m04-routines-en-automatisatie", title: "Routines & automatisatie"}),
      Object.freeze({id: "m04-routine-alles-uit", title: "Routine: alles uit"}),
      Object.freeze({id: "m04-tijdschema-en-digital-black", title: "Tijdschema & Digital black"}),
      Object.freeze({id: "m04-koffer-aansluiten-en-testen", title: "Koffer aansluiten & testen"}),
      Object.freeze({id: "m04-oefenen-en-samenvatten", title: "Oefenen & samenvatten"}),
    ])}),
    M05: Object.freeze({title: "Start- en stopschakelingen", route: "start-stop.html", lessons: Object.freeze([
      Object.freeze({id: "m05-welkom-en-leerdoelen", title: "Welkom & leerdoelen"}),
      Object.freeze({id: "m05-contacten-en-klemnummers", title: "Contacten & klemnummers"}),
      Object.freeze({id: "m05-eplan-tekeningen", title: "EPLAN-tekeningen"}),
      Object.freeze({id: "m05-symbolen-uit-de-tekening", title: "Symbolen uit de tekening"}),
      Object.freeze({id: "m05-voorrang-stop", title: "Voorrang stop"}),
      Object.freeze({id: "m05-voorrang-start", title: "Voorrang start"}),
      Object.freeze({id: "m05-simuleer-beide-schakelingen", title: "Simuleer beide schakelingen"}),
      Object.freeze({id: "m05-schema-lezen-en-tekenen", title: "Schema lezen & tekenen"}),
      Object.freeze({id: "m05-oefenen-en-samenvatten", title: "Oefenen & samenvatten"}),
    ])}),
    M06: Object.freeze({title: "On-delay en off-delay", route: "delay.html", lessons: Object.freeze([
      Object.freeze({id: "m06-welkom-en-leerdoelen", title: "Welkom & leerdoelen"}),
      Object.freeze({id: "m06-tijdrelais-en-symbolen", title: "Tijdrelais & symbolen"}),
      Object.freeze({id: "m06-on-delay", title: "ON-delay"}),
      Object.freeze({id: "m06-off-delay", title: "OFF-delay"}),
      Object.freeze({id: "m06-vergelijk-beide-functies", title: "Vergelijk beide functies"}),
      Object.freeze({id: "m06-simulatie-en-tijdgrafiek", title: "Simulatie & tijdgrafiek"}),
      Object.freeze({id: "m06-toepassen-en-foutzoeken", title: "Toepassen & foutzoeken"}),
      Object.freeze({id: "m06-oefenen-en-samenvatten", title: "Oefenen & samenvatten"}),
      Object.freeze({id: "m06-verkeerslicht-schema-en-simulatie", title: "Verkeerslicht · schema & simulatie"}),
    ])}),
    M07: Object.freeze({title: "Enkelvoudige wisselspanning en wisselstroomketens", route: "wisselstroom.html", lessons: Object.freeze([
      Object.freeze({id: "m07-start-en-de-bron", title: "Start & de bron"}),
      Object.freeze({id: "m07-gelijkspanning-en-wisselspanning", title: "Gelijkspanning en wisselspanning"}),
      Object.freeze({id: "m07-wisselspanning-en-wisselstroom-op-de-grafiek", title: "Wisselspanning en wisselstroom op de grafiek"}),
      Object.freeze({id: "m07-periode-en-frequentie", title: "Periode & frequentie"}),
      Object.freeze({id: "m07-maximum-effectief-en-gemiddeld", title: "Maximum, effectief & gemiddeld"}),
      Object.freeze({id: "m07-oscilloscoop-simulatie", title: "Oscilloscoop · simulatie"}),
      Object.freeze({id: "m07-enkelvoudige-ketens-en-impedantie", title: "Enkelvoudige ketens & impedantie"}),
      Object.freeze({id: "m07-van-vector-tot-sinus", title: "Van vector tot sinus"}),
      Object.freeze({id: "m07-lijn-en-fasespanning", title: "Lijn- en fasespanning"}),
      Object.freeze({id: "m07-teken-en-rekenopdracht", title: "Teken- en rekenopdracht"}),
      Object.freeze({id: "m07-oefenen-en-samenvatten", title: "Oefenen & samenvatten"}),
      Object.freeze({id: "m07-r-l-en-c-stap-voor-stap", title: "R, L en C · stap voor stap"}),
    ])}),
    M08: Object.freeze({title: "Industrieel plan lezen", route: "industrieel-plan.html", lessons: Object.freeze([
      Object.freeze({id: "m08-welkom-en-leeswijzer", title: "Welkom & leeswijzer"}),
      Object.freeze({id: "m08-het-plan-in-rust", title: "Het plan in rust"}),
      Object.freeze({id: "m08-start-stap-voor-stap", title: "START: stap voor stap"}),
      Object.freeze({id: "m08-stop-stap-voor-stap", title: "STOP: stap voor stap"}),
      Object.freeze({id: "m08-quizschakeling", title: "Quizschakeling"}),
      Object.freeze({id: "m08-on-delay", title: "On-delay"}),
      Object.freeze({id: "m08-off-delay", title: "Off-delay"}),
      Object.freeze({id: "m08-de-bedradingslijst", title: "De bedradingslijst"}),
      Object.freeze({id: "m08-de-kruisverwijzing", title: "De kruisverwijzing"}),
      Object.freeze({id: "m08-zelf-plannen-lezen", title: "Zelf plannen lezen"}),
      Object.freeze({id: "m08-kennischeck", title: "Kennischeck"}),
    ])}),
    M09: Object.freeze({title: "Eplan - tekenprogramma", route: "eplan-les.html", lessons: Object.freeze([
      Object.freeze({id: "m09-start-met-eplan", title: "Start met Eplan"}),
      Object.freeze({id: "m09-een-project-maken", title: "Een project maken"}),
      Object.freeze({id: "m09-een-schemapagina-maken", title: "Een schemapagina maken"}),
      Object.freeze({id: "m09-symbolen-plaatsen", title: "Symbolen plaatsen"}),
      Object.freeze({id: "m09-elektrische-verbindingen", title: "Elektrische verbindingen"}),
      Object.freeze({id: "m09-grafische-lijnen-en-pdf", title: "Grafische lijnen & pdf"}),
      Object.freeze({id: "m09-klasafspraken", title: "Klasafspraken"}),
      Object.freeze({id: "m09-plannen-samenvoegen-in-een-pdf", title: "Plannen samenvoegen in één PDF"}),
      Object.freeze({id: "m09-oefenen", title: "Oefenen"}),
    ])}),
    M10: Object.freeze({title: "Industriële bedienings- en signaaleenheden", route: "bediening.html", lessons: Object.freeze([
      Object.freeze({id: "m10-stuurkring-en-functie", title: "Stuurkring & functie"}),
      Object.freeze({id: "m10-drukknoppen-opbouwen", title: "Drukknoppen opbouwen"}),
      Object.freeze({id: "m10-contacten-en-klemmen", title: "Contacten & klemmen"}),
      Object.freeze({id: "m10-signaaleenheden", title: "Signaaleenheden"}),
      Object.freeze({id: "m10-noodstop-en-kleurcodes", title: "Noodstop & kleurcodes"}),
      Object.freeze({id: "m10-drukknopkast-en-standenschakelaar", title: "Drukknopkast & standenschakelaar"}),
      Object.freeze({id: "m10-simuleer-een-bedieningspaneel", title: "Simuleer een bedieningspaneel"}),
      Object.freeze({id: "m10-oefenen-en-samenvatten", title: "Oefenen & samenvatten"}),
    ])}),
    M11: Object.freeze({title: "Een veilige elektrische huisinstallatie", route: "veilige-huisinstallatie.html", lessons: Object.freeze([
      Object.freeze({id: "m11-het-veilige-geheel", title: "Het veilige geheel"}),
      Object.freeze({id: "m11-kortsluiting-en-overbelasting", title: "Kortsluiting & overbelasting"}),
      Object.freeze({id: "m11-de-differentieel", title: "De differentieel"}),
      Object.freeze({id: "m11-een-fout-in-de-behuizing", title: "Een fout in de behuizing"}),
      Object.freeze({id: "m11-de-weg-naar-aarde", title: "De weg naar aarde"}),
      Object.freeze({id: "m11-de-aardingsonderbreker", title: "De aardingsonderbreker"}),
      Object.freeze({id: "m11-aardingslus-en-aardingspen", title: "Aardingslus en aardingspen"}),
      Object.freeze({id: "m11-equipotentiaal", title: "Equipotentiaal"}),
      Object.freeze({id: "m11-aardingsweerstand", title: "Aardingsweerstand"}),
      Object.freeze({id: "m11-wat-zou-jij-doen", title: "Wat zou jij doen?"}),
      Object.freeze({id: "m11-kennischeck", title: "Kennischeck"}),
    ])}),
    M12: Object.freeze({title: "Magnetisme", route: "magnetisme.html", lessons: Object.freeze([
      Object.freeze({id: "m12-welkom-bij-magnetisme", title: "Welkom bij magnetisme"}),
      Object.freeze({id: "m12-soorten-en-vormen", title: "Soorten & vormen"}),
      Object.freeze({id: "m12-veldlijnen-en-magnetisch-veld", title: "Veldlijnen & magnetisch veld"}),
      Object.freeze({id: "m12-neutrale-lijn-poolas-en-poolpunten", title: "Neutrale lijn, poolas & poolpunten"}),
      Object.freeze({id: "m12-polen-en-een-gebroken-magneet", title: "Polen & een gebroken magneet"}),
      Object.freeze({id: "m12-magnetische-materialen", title: "Magnetische materialen"}),
      Object.freeze({id: "m12-magnetische-inductie-en-remanentie", title: "Magnetische inductie & remanentie"}),
      Object.freeze({id: "m12-flux-en-fluxdichtheid", title: "Flux & fluxdichtheid"}),
      Object.freeze({id: "m12-permeabiliteit-en-veldsterkte", title: "Permeabiliteit & veldsterkte"}),
      Object.freeze({id: "m12-aarde-toepassingen-en-afscherming", title: "Aarde, toepassingen & afscherming"}),
      Object.freeze({id: "m12-kennistest-en-samenvatting", title: "Kennistest & samenvatting"}),
    ])}),
    M13: Object.freeze({title: "Elektromagnetisme", route: "elektromagnetisme.html", lessons: Object.freeze([
      Object.freeze({id: "m13-welkom-bij-elektromagnetisme", title: "Welkom bij elektromagnetisme"}),
      Object.freeze({id: "m13-veld-rond-een-geleider", title: "Veld rond een geleider"}),
      Object.freeze({id: "m13-veld-rond-een-winding", title: "Veld rond een winding"}),
      Object.freeze({id: "m13-de-stroomvoerende-spoel", title: "De stroomvoerende spoel"}),
      Object.freeze({id: "m13-de-elektromagneet-met-kern", title: "De elektromagneet met kern"}),
      Object.freeze({id: "m13-magnetische-kring-en-luchtspleet", title: "Magnetische kring & luchtspleet"}),
      Object.freeze({id: "m13-mmk-en-veldsterkte-h", title: "MMK & veldsterkte H"}),
      Object.freeze({id: "m13-rekenen-met-mmk-en-h", title: "Rekenen met MMK en H"}),
      Object.freeze({id: "m13-de-gelijk-en-wisselstroombel", title: "De gelijk- en wisselstroombel"}),
      Object.freeze({id: "m13-relais-automaat-en-motor", title: "Relais, automaat & motor"}),
      Object.freeze({id: "m13-kennistest-en-samenvatting", title: "Kennistest & samenvatting"}),
    ])}),
    M14: Object.freeze({title: "Elektrodynamische krachten", route: "elektrodynamica.html", lessons: Object.freeze([
      Object.freeze({id: "m14-welkom-en-voorkennis", title: "Welkom & voorkennis"}),
      Object.freeze({id: "m14-kracht-op-een-geleider", title: "Kracht op een geleider"}),
      Object.freeze({id: "m14-linkerhandregel-oefenen", title: "Linkerhandregel oefenen"}),
      Object.freeze({id: "m14-hoe-groot-is-de-kracht", title: "Hoe groot is de kracht?"}),
      Object.freeze({id: "m14-van-geleider-naar-winding", title: "Van geleider naar winding"}),
      Object.freeze({id: "m14-de-collector-in-werking", title: "De collector in werking"}),
      Object.freeze({id: "m14-de-universele-motor", title: "De universele motor"}),
      Object.freeze({id: "m14-onderdelen-van-de-motor", title: "Onderdelen van de motor"}),
      Object.freeze({id: "m14-oefenen-en-verklaren", title: "Oefenen & verklaren"}),
      Object.freeze({id: "m14-toepassingen-en-veiligheid", title: "Toepassingen & veiligheid"}),
      Object.freeze({id: "m14-kennistest-en-samenvatting", title: "Kennistest & samenvatting"}),
    ])}),
    M15: Object.freeze({title: "Meten met de multimeter", route: "multimeter.html", lessons: Object.freeze([
      Object.freeze({id: "m15-welkom-en-leerdoelen", title: "Welkom & leerdoelen"}),
      Object.freeze({id: "m15-de-multimeter", title: "De multimeter"}),
      Object.freeze({id: "m15-veilig-meten", title: "Veilig meten"}),
      Object.freeze({id: "m15-spanning-meten", title: "Spanning meten"}),
      Object.freeze({id: "m15-stroom-meten", title: "Stroom meten"}),
      Object.freeze({id: "m15-de-stroomtang", title: "De stroomtang"}),
      Object.freeze({id: "m15-weerstand-meten", title: "Weerstand meten"}),
      Object.freeze({id: "m15-doorgang-en-kortsluiting", title: "Doorgang & kortsluiting"}),
      Object.freeze({id: "m15-meetlabo-de-meter-bedienen", title: "Meetlabo: de meter bedienen"}),
      Object.freeze({id: "m15-materiaal-uitmeten", title: "Materiaal uitmeten"}),
      Object.freeze({id: "m15-schakeling-uitmeten-spanningsloos", title: "Schakeling uitmeten: spanningsloos"}),
      Object.freeze({id: "m15-schakeling-uitmeten-onder-spanning", title: "Schakeling uitmeten: onder spanning"}),
      Object.freeze({id: "m15-foutzoeken-de-methode", title: "Foutzoeken: de methode"}),
      Object.freeze({id: "m15-foutzoek-simulator", title: "Foutzoek-simulator"}),
      Object.freeze({id: "m15-meetrapport", title: "Meetrapport"}),
      Object.freeze({id: "m15-virtuele-meetopdracht", title: "Virtuele meetopdracht"}),
      Object.freeze({id: "m15-kennistest-en-samenvatting", title: "Kennistest & samenvatting"}),
    ])}),
    M16: Object.freeze({title: "Motorschakelingen", route: "motorschakelingen.html", lessons: Object.freeze([
      Object.freeze({id: "m16-start-veiligheid", title: "Start & veiligheid"}),
      Object.freeze({id: "m16-motor-componenten", title: "Motor & componenten"}),
      Object.freeze({id: "m16-directe-start-zelfhouding", title: "Directe start & zelfhouding"}),
      Object.freeze({id: "m16-typeplaat-ster-driehoek", title: "Typeplaat & ster-driehoek"}),
      Object.freeze({id: "m16-draairichting-omkeren", title: "Draairichting omkeren"}),
      Object.freeze({id: "m16-beveiliging-foutzoeken", title: "Beveiliging & foutzoeken"}),
      Object.freeze({id: "m16-opbouw-eindcontrole", title: "Opbouw & eindcontrole"}),
      Object.freeze({id: "m16-live-eplan-trainer", title: "Live EPLAN-trainer"}),
      Object.freeze({id: "m16-frequentieregelaar", title: "Frequentieregelaar"}),
    ])}),
    M17: Object.freeze({title: "Sensoren", route: "sensoren.html", lessons: Object.freeze([
      Object.freeze({id: "m17-welkom-en-lpd-18-23", title: "Welkom & LPD 18* · 23*"}),
      Object.freeze({id: "m17-wat-is-een-sensor", title: "Wat is een sensor?"}),
      Object.freeze({id: "m17-mechanisch-en-magnetisch", title: "Mechanisch & magnetisch"}),
      Object.freeze({id: "m17-inductieve-sensor", title: "Inductieve sensor"}),
      Object.freeze({id: "m17-capacitieve-sensor", title: "Capacitieve sensor"}),
      Object.freeze({id: "m17-optische-sensoren", title: "Optische sensoren"}),
      Object.freeze({id: "m17-ultrasoon-en-andere-sensoren", title: "Ultrasoon & andere sensoren"}),
      Object.freeze({id: "m17-aansluiten-en-schakelen", title: "Aansluiten & schakelen"}),
      Object.freeze({id: "m17-monteren-en-afstellen", title: "Monteren & afstellen"}),
      Object.freeze({id: "m17-praktijkopdrachten", title: "Praktijkopdrachten"}),
      Object.freeze({id: "m17-kennistest-en-samenvatting", title: "Kennistest & samenvatting"}),
    ])}),
    M18: Object.freeze({title: "Digitale meterkast", route: "meterkast.html", lessons: Object.freeze([
      Object.freeze({id: "m18-welkom-en-lpd-24", title: "Welkom & LPD 24*"}),
      Object.freeze({id: "m18-de-meterkast-in-kaart", title: "De meterkast in kaart"}),
      Object.freeze({id: "m18-de-voedingskabel", title: "De voedingskabel"}),
      Object.freeze({id: "m18-de-aansluitscheider", title: "De aansluitscheider"}),
      Object.freeze({id: "m18-de-digitale-meter", title: "De digitale meter"}),
      Object.freeze({id: "m18-poorten-en-modules", title: "Poorten & modules"}),
      Object.freeze({id: "m18-de-verbindingskabel", title: "De verbindingskabel"}),
      Object.freeze({id: "m18-de-aarding", title: "De aarding"}),
      Object.freeze({id: "m18-plaatsen-volgens-de-richtlijnen", title: "Plaatsen volgens de richtlijnen"}),
      Object.freeze({id: "m18-praktijkopdrachten", title: "Praktijkopdrachten"}),
      Object.freeze({id: "m18-kennistest-en-samenvatting", title: "Kennistest & samenvatting"}),
    ])}),
    M19: Object.freeze({title: "Hernieuwbare energie", route: "hernieuwbaar.html", lessons: Object.freeze([
      Object.freeze({id: "m19-van-bron-naar-woning", title: "Van bron naar woning"}),
      Object.freeze({id: "m19-zonnepanelen", title: "Zonnepanelen"}),
      Object.freeze({id: "m19-wind-en-generator", title: "Wind en generator"}),
      Object.freeze({id: "m19-de-thuisbatterij", title: "De thuisbatterij"}),
      Object.freeze({id: "m19-de-laadpaal", title: "De laadpaal"}),
      Object.freeze({id: "m19-alles-samen", title: "Alles samen"}),
    ])}),
    M20: Object.freeze({title: "Elektro-pneumatica", route: "pneumatica.html", lessons: Object.freeze([
      Object.freeze({id: "m20-inleiding-pneumatiek", title: "Inleiding pneumatiek"}),
      Object.freeze({id: "m20-cilinders-bouw-en-werking", title: "Cilinders: bouw en werking"}),
      Object.freeze({id: "m20-ventielen-en-symbolen-lezen", title: "Ventielen en symbolen lezen"}),
      Object.freeze({id: "m20-wegventielen-types-en-werking", title: "Wegventielen: types en werking"}),
      Object.freeze({id: "m20-terugslag-en-stroomregelventielen", title: "Terugslag- en stroomregelventielen"}),
      Object.freeze({id: "m20-elektro-pneumatische-ventielen", title: "Elektro-pneumatische ventielen"}),
      Object.freeze({id: "m20-geheugen-en-cilindersensoren", title: "Geheugen en cilindersensoren"}),
      Object.freeze({id: "m20-oefeningen-festo-schema-en-uitleg", title: "Oefeningen Festo schema en uitleg"}),
    ])}),
    M21: Object.freeze({title: "Kastgenerator: de verdeelkast", route: "kastgenerator.html", lessons: Object.freeze([
      Object.freeze({id: "m21-welkom-en-opdracht", title: "Welkom & opdracht"}),
      Object.freeze({id: "m21-de-verdeelkast-in-kaart", title: "De verdeelkast in kaart"}),
      Object.freeze({id: "m21-differentieel-en-automaat-kiezen", title: "Differentieel & automaat kiezen"}),
      Object.freeze({id: "m21-kamgeleiders-klemmen-dimmers-en-overspanning", title: "Kamgeleiders, klemmen, dimmers & overspanning"}),
      Object.freeze({id: "m21-de-kastgenerator", title: "De kastgenerator"}),
      Object.freeze({id: "m21-kringlijst-eendraadschema-en-materiaal", title: "Kringlijst, eendraadschema & materiaal"}),
      Object.freeze({id: "m21-kennistest-en-samenvatting", title: "Kennistest & samenvatting"}),
    ])}),
    M22: Object.freeze({title: "Veiligheid VCA", route: "vca.html", lessons: Object.freeze([
      Object.freeze({id: "m22-welkom-en-veiligheidscultuur", title: "Welkom & veiligheidscultuur"}),
      Object.freeze({id: "m22-wetgeving-en-verantwoordelijkheden", title: "Wetgeving & verantwoordelijkheden"}),
      Object.freeze({id: "m22-veilig-gedrag-en-preventie", title: "Veilig gedrag & preventie"}),
      Object.freeze({id: "m22-veiligheidssignalisatie", title: "Veiligheidssignalisatie"}),
      Object.freeze({id: "m22-persoonlijke-beschermingsmiddelen", title: "Persoonlijke Beschermingsmiddelen"}),
      Object.freeze({id: "m22-arbeidsmiddelen-en-gereedschap", title: "Arbeidsmiddelen & gereedschap"}),
      Object.freeze({id: "m22-werken-op-hoogte", title: "Werken op hoogte"}),
      Object.freeze({id: "m22-gevaarlijke-stoffen-ghs-clp", title: "Gevaarlijke stoffen (GHS/CLP)"}),
      Object.freeze({id: "m22-elektrische-veiligheid", title: "Elektrische veiligheid"}),
      Object.freeze({id: "m22-brand-en-explosiegevaar", title: "Brand & explosiegevaar"}),
      Object.freeze({id: "m22-gezondheid-ergonomie-en-milieu", title: "Gezondheid, ergonomie & milieu"}),
      Object.freeze({id: "m22-ongevallen-en-noodsituaties", title: "Ongevallen & noodsituaties"}),
      Object.freeze({id: "m22-oefenen-en-oefenomgeving", title: "Oefenen & oefenomgeving"}),
      Object.freeze({id: "m22-voortgang-en-eindexamen", title: "Voortgang & eindexamen"}),
    ])}),
    M23: Object.freeze({title: "Kappen & slijpen", route: "kappen-slijpen.html", lessons: Object.freeze([
      Object.freeze({id: "m23-voorbereiden", title: "Voorbereiden · plan, leidingen & bescherming"}),
      Object.freeze({id: "m23-aftekenen", title: "Aftekenen · traject & inbouwdozen"}),
      Object.freeze({id: "m23-slijpen", title: "Slijpen · twee evenwijdige sneden"}),
      Object.freeze({id: "m23-uitkappen", title: "Uitkappen · materiaal verwijderen & controleren"}),
      Object.freeze({id: "m23-veiligheid", title: "Veiligheid"}),
      Object.freeze({id: "m23-test-jezelf", title: "Test jezelf"}),
    ])}),
    M24: Object.freeze({title: "PLC · Siemens LOGO!", route: "plc.html", lessons: Object.freeze([
      Object.freeze({id: "m24-logo-en-automatiseren", title: "LOGO! en automatiseren"}),
      Object.freeze({id: "m24-toestel-montage-en-bedrading", title: "Toestel, montage & bedrading"}),
      Object.freeze({id: "m24-opstarten-stop-run-en-geheugenkaart", title: "Opstarten, STOP / RUN & geheugenkaart"}),
      Object.freeze({id: "m24-klemmen-toestanden-en-blokken", title: "Klemmen, toestanden & blokken"}),
      Object.freeze({id: "m24-basisfuncties-en-lad-fbd-notatie", title: "Basisfuncties & LAD/FBD-notatie"}),
      Object.freeze({id: "m24-start-stop-fbd-en-lad-ontwerpen", title: "START-STOP → FBD & LAD ontwerpen"}),
      Object.freeze({id: "m24-links-rechts-omkeerschakeling", title: "Links-Rechts-omkeerschakeling"}),
      Object.freeze({id: "m24-bedienen-en-programma-invoeren", title: "Bedienen & programma invoeren"}),
      Object.freeze({id: "m24-speciale-functies-en-fouten-zoeken", title: "Speciale functies & fouten zoeken"}),
      Object.freeze({id: "m24-vertraagde-timers", title: "Vertraagde timers"}),
      Object.freeze({id: "m24-relais-rs-en-retentie", title: "Relais, RS & retentie"}),
      Object.freeze({id: "m24-synthese-en-evaluatie", title: "Synthese & evaluatie"}),
    ])}),
    M25: Object.freeze({title: "Simurelay · relais- en contactorsimulatie", route: "simurelay.html", lessons: Object.freeze([
      Object.freeze({id: "m25-simurelay-simuleren", title: "Simurelay · simuleren"}),
    ])}),
    M26: Object.freeze({title: "Project huisinstallatie", route: "elektrisch-dossier.html", lessons: Object.freeze([
      Object.freeze({id: "m26-start-met-de-opdracht", title: "Start met de opdracht"}),
      Object.freeze({id: "m26-lees-de-eisen-per-ruimte", title: "Lees de eisen per ruimte"}),
      Object.freeze({id: "m26-grondplan-en-situatieplan", title: "Grondplan & situatieplan"}),
      Object.freeze({id: "m26-eendraadschema-en-verdeelbord", title: "Eendraadschema & verdeelbord"}),
      Object.freeze({id: "m26-basisschakelingen-in-eplan", title: "Basisschakelingen in EPLAN"}),
      Object.freeze({id: "m26-bestellijst-en-inleveren", title: "Bestellijst & inleveren"}),
    ])}),
    M27: Object.freeze({title: "Veilig werken | LMRA & TRA", route: "lra-tra.html", lessons: Object.freeze([
      Object.freeze({id: "m27-welkom-en-info", title: "Welkom & info"}),
      Object.freeze({id: "m27-keuze-lmra-of-tra", title: "Keuze LMRA of TRA"}),
    ])}),
    M28: Object.freeze({title: "Oscilloscoop & functiegenerator", route: "oscilloscoop.html", lessons: Object.freeze([
      Object.freeze({id: "m28-de-werkbank", title: "De werkbank"}),
      Object.freeze({id: "m28-snelstart", title: "Snelstart"}),
      Object.freeze({id: "m28-schalen-lezen", title: "Schalen lezen"}),
      Object.freeze({id: "m28-trigger-instellen", title: "Trigger instellen"}),
      Object.freeze({id: "m28-probes-en-koppeling", title: "Probes & koppeling"}),
      Object.freeze({id: "m28-meten-en-cursors", title: "Meten & cursors"}),
      Object.freeze({id: "m28-oefenopstellingen", title: "Oefenopstellingen"}),
      Object.freeze({id: "m28-volledige-handleiding", title: "Volledige handleiding"}),
      Object.freeze({id: "m28-kennischeck", title: "Kennischeck"}),
    ])}),
    M29: Object.freeze({title: "De ideale transformator", route: "transformator.html", lessons: Object.freeze([
      Object.freeze({id: "m29-wat-doet-een-transformator", title: "Wat doet een transformator?"}),
      Object.freeze({id: "m29-wisselende-flux-en-inductie", title: "Wisselende flux & inductie"}),
      Object.freeze({id: "m29-windingen-en-spanning", title: "Windingen & spanning"}),
      Object.freeze({id: "m29-stroom-vermogen-en-energie", title: "Stroom, vermogen & energie"}),
      Object.freeze({id: "m29-simulator-ideale-transformator", title: "Simulator · ideale transformator"}),
      Object.freeze({id: "m29-belasting-en-impedantie", title: "Belasting & impedantie"}),
      Object.freeze({id: "m29-ideaal-model-en-echte-trafo", title: "Ideaal model & echte trafo"}),
      Object.freeze({id: "m29-veelvoorkomende-fouten", title: "Veelvoorkomende fouten"}),
      Object.freeze({id: "m29-veelgestelde-vragen", title: "Veelgestelde vragen"}),
      Object.freeze({id: "m29-kennistest-en-samenvatting", title: "Kennistest & samenvatting"}),
    ])}),
    M30: Object.freeze({title: "EduVolt Designer", route: "eduvolt-designer.html", lessons: Object.freeze([
      Object.freeze({id: "m30-eduvolt-designer-verkennen", title: "EduVolt Designer verkennen"}),
    ])}),
    M31: Object.freeze({title: "Elektromotoren: opbouw, soorten en werking", route: "elektromotoren.html", lessons: Object.freeze([
      Object.freeze({id: "m31-motor-energie-en-magnetisme", title: "Motor, energie en magnetisme"}),
      Object.freeze({id: "m31-opbouw-de-virtuele-motorwerkplaats", title: "Opbouw · de virtuele motorwerkplaats"}),
      Object.freeze({id: "m31-klassieke-dc-motor-borstels-en-collector", title: "Klassieke DC-motor · borstels en collector"}),
      Object.freeze({id: "m31-een-en-driefasige-ac-motoren", title: "Een- en driefasige AC-motoren"}),
      Object.freeze({id: "m31-inductiemotor-slip-en-belasting", title: "Inductiemotor · slip en belasting"}),
      Object.freeze({id: "m31-kooiankermotor-rotor-en-koppel", title: "Kooiankermotor · rotor en koppel"}),
      Object.freeze({id: "m31-synchrone-motor-vergelijken", title: "Synchrone motor · vergelijken"}),
      Object.freeze({id: "m31-bldc-elektronische-commutatie", title: "BLDC · elektronische commutatie"}),
      Object.freeze({id: "m31-motoren-vergelijken", title: "Motoren vergelijken"}),
      Object.freeze({id: "m31-herkennen-typeplaat-en-berekenen", title: "Herkennen · typeplaat en berekenen"}),
    ])}),
  });
  const MODULE_CATALOG = Object.freeze(Object.fromEntries(Object.entries(MODULE_DEFINITIONS).map(([moduleId, definition]) => [moduleId, Object.freeze({
    title: definition.title,
    route: definition.route,
    defaultStart: definition.defaultStart || null,
    lessons: definition.lessons
  })])));
  const VALID_EVALUATION_IDS = new Set(SELF_EVALUATIONS.map(item => item.id));
  const EVALUATION_LABELS = Object.freeze(Object.fromEntries(SELF_EVALUATIONS.map(item => [item.id, item.label])));

  function isRecord(value) {
    return value !== null && typeof value === 'object' && !Array.isArray(value);
  }

  function resolveStorage(storage) {
    if (storage && typeof storage.getItem === 'function' && typeof storage.setItem === 'function') return storage;
    try {
      const candidate = root && root.localStorage;
      return candidate && typeof candidate.getItem === 'function' && typeof candidate.setItem === 'function'
        ? candidate
        : null;
    } catch (_) {
      return null;
    }
  }

  function emptyState() {
    return {schemaVersion: 1, lastPosition: null, modules: {}};
  }

  function readState(storage) {
    const target = resolveStorage(storage);
    if (!target) return {state: emptyState(), supported: true};
    let raw;
    try {
      raw = target.getItem(STORAGE_KEY);
    } catch (_) {
      return {state: emptyState(), supported: false};
    }
    if (raw === null || typeof raw === 'undefined') return {state: emptyState(), supported: true};

    let parsed;
    try {
      parsed = JSON.parse(String(raw));
    } catch (_) {
      // This is the new, separate tracker key; legacy lesson and assignment keys are untouched.
      return {state: emptyState(), supported: true};
    }
    if (!isRecord(parsed) || parsed.schemaVersion !== 1 || !isRecord(parsed.modules)) {
      return {state: emptyState(), supported: false};
    }
    return {
      state: {
        schemaVersion: 1,
        lastPosition: isRecord(parsed.lastPosition) ? parsed.lastPosition : null,
        modules: parsed.modules
      },
      supported: true
    };
  }

  function writeState(state, storage) {
    const target = resolveStorage(storage);
    if (!target) return false;
    try {
      target.setItem(STORAGE_KEY, JSON.stringify(state));
      return true;
    } catch (_) {
      return false;
    }
  }

  function catalogFor(moduleId) {
    return MODULE_CATALOG[moduleId] || null;
  }

  function lessonFor(moduleId, lessonId) {
    const catalog = catalogFor(moduleId);
    return catalog ? catalog.lessons.find(lesson => lesson.id === lessonId) || null : null;
  }

  function normalizePosition(position) {
    if (!isRecord(position)) return null;
    const catalog = catalogFor(position.moduleId);
    const lesson = catalog && lessonFor(position.moduleId, position.lessonId);
    if (!catalog || !lesson) return null;
    return {
      moduleId: position.moduleId,
      moduleTitle: catalog.title,
      lessonId: lesson.id,
      lessonTitle: lesson.title,
      visitedAt: Number.isFinite(position.visitedAt) ? position.visitedAt : null
    };
  }

  function getModuleCatalog(moduleId) {
    const catalog = catalogFor(moduleId);
    return catalog ? {
      moduleId,
      title: catalog.title,
      route: catalog.route,
      defaultStart: catalog.defaultStart,
      lessons: catalog.lessons.map(lesson => ({...lesson}))
    } : null;
  }

  function getModuleLastPosition(moduleId, storage) {
    const {state} = readState(storage);
    const moduleState = isRecord(state.modules[moduleId]) ? state.modules[moduleId] : {};
    const candidates = [
      moduleState.lastPosition,
      state.lastPosition && state.lastPosition.moduleId === moduleId ? state.lastPosition : null,
      {moduleId, lessonId: moduleState.lastVisitedLessonId, visitedAt: moduleState.lastVisitedAt}
    ];
    for (const candidate of candidates) {
      const position = normalizePosition(candidate);
      if (position) return position;
    }
    return null;
  }

  function hasVisitedLesson(moduleId, lessonId, storage) {
    if (!lessonFor(moduleId, lessonId)) return false;
    const {state} = readState(storage);
    const moduleState = isRecord(state.modules[moduleId]) ? state.modules[moduleId] : {};
    return Array.isArray(moduleState.visitedLessonIds) && moduleState.visitedLessonIds.includes(lessonId);
  }

  function getSelfEvaluation(moduleId, lessonId, storage) {
    if (!lessonFor(moduleId, lessonId)) return null;
    const {state} = readState(storage);
    const moduleState = isRecord(state.modules[moduleId]) ? state.modules[moduleId] : {};
    const evaluations = isRecord(moduleState.selfEvaluations) ? moduleState.selfEvaluations : {};
    const stored = evaluations[lessonId];
    const value = isRecord(stored) ? stored.value : stored;
    return VALID_EVALUATION_IDS.has(value) ? value : null;
  }

  function recordLessonVisit(moduleId, lessonId, storage) {
    const catalog = catalogFor(moduleId);
    const lesson = lessonFor(moduleId, lessonId);
    if (!catalog || !lesson) return false;
    const loaded = readState(storage);
    if (!loaded.supported) return false;
    const state = loaded.state;
    const moduleState = isRecord(state.modules[moduleId]) ? state.modules[moduleId] : {};
    const visited = Array.isArray(moduleState.visitedLessonIds) ? [...moduleState.visitedLessonIds] : [];
    if (!visited.includes(lessonId)) visited.push(lessonId);
    const lessonTitles = isRecord(moduleState.lessonTitles) ? moduleState.lessonTitles : {};
    const now = Date.now();
    const position = {
      moduleId,
      moduleTitle: catalog.title,
      lessonId: lesson.id,
      lessonTitle: lesson.title,
      visitedAt: now
    };
    state.modules[moduleId] = {
      ...moduleState,
      moduleTitle: catalog.title,
      openedAt: Number.isFinite(moduleState.openedAt) ? moduleState.openedAt : now,
      lastVisitedLessonId: lesson.id,
      lastVisitedAt: now,
      lastPosition: position,
      visitedLessonIds: visited,
      lessonTitles: {...lessonTitles, [lesson.id]: lesson.title}
    };
    state.lastPosition = position;
    return writeState(state, storage);
  }

  function setSelfEvaluation(moduleId, lessonId, value, storage) {
    const catalog = catalogFor(moduleId);
    const lesson = lessonFor(moduleId, lessonId);
    if (!catalog || !lesson || !VALID_EVALUATION_IDS.has(value)) return false;
    const loaded = readState(storage);
    if (!loaded.supported) return false;
    const state = loaded.state;
    const moduleState = isRecord(state.modules[moduleId]) ? state.modules[moduleId] : {};
    const selfEvaluations = isRecord(moduleState.selfEvaluations) ? moduleState.selfEvaluations : {};
    const lessonTitles = isRecord(moduleState.lessonTitles) ? moduleState.lessonTitles : {};
    state.modules[moduleId] = {
      ...moduleState,
      moduleTitle: catalog.title,
      lessonTitles: {...lessonTitles, [lesson.id]: lesson.title},
      selfEvaluations: {
        ...selfEvaluations,
        [lesson.id]: {value, updatedAt: Date.now()}
      }
    };
    return writeState(state, storage);
  }

  function getOverview(storage) {
    const {state} = readState(storage);
    const visitedLessonIds = new Set();
    const reviewItems = [];
    for (const [moduleId, catalog] of Object.entries(MODULE_CATALOG)) {
      const moduleState = isRecord(state.modules[moduleId]) ? state.modules[moduleId] : {};
      const validLessonIds = new Set(catalog.lessons.map(lesson => lesson.id));
      if (Array.isArray(moduleState.visitedLessonIds)) {
        moduleState.visitedLessonIds.forEach(lessonId => {
          if (validLessonIds.has(lessonId)) visitedLessonIds.add(`${moduleId}:${lessonId}`);
        });
      }
      const evaluations = isRecord(moduleState.selfEvaluations) ? moduleState.selfEvaluations : {};
      for (const [lessonId, stored] of Object.entries(evaluations)) {
        const lesson = validLessonIds.has(lessonId) ? lessonFor(moduleId, lessonId) : null;
        const value = isRecord(stored) ? stored.value : stored;
        if (!lesson || !VALID_EVALUATION_IDS.has(value) || value === 'understood') continue;
        reviewItems.push({
          moduleId,
          moduleTitle: catalog.title,
          lessonId,
          lessonTitle: lesson.title,
          evaluation: value,
          evaluationLabel: EVALUATION_LABELS[value],
          updatedAt: isRecord(stored) && Number.isFinite(stored.updatedAt) ? stored.updatedAt : null
        });
      }
    }
    reviewItems.sort((a, b) => {
      const priority = value => value === 'help' ? 0 : 1;
      return priority(a.evaluation) - priority(b.evaluation)
        || a.moduleId.localeCompare(b.moduleId)
        || a.lessonId.localeCompare(b.lessonId);
    });
    let lastPosition = normalizePosition(state.lastPosition);
    if (!lastPosition) {
      const candidates = Object.keys(MODULE_CATALOG).map(moduleId => getModuleLastPosition(moduleId, storage))
        .filter(Boolean)
        .sort((a, b) => (b.visitedAt || 0) - (a.visitedAt || 0));
      lastPosition = candidates[0] || null;
    }
    return {
      visitedLessonCount: visitedLessonIds.size,
      lastPosition,
      reviewItems
    };
  }

  return Object.freeze({
    STORAGE_KEY,
    SELF_EVALUATIONS,
    MODULE_CATALOG,
    getModuleCatalog,
    getModuleLastPosition,
    hasVisitedLesson,
    getSelfEvaluation,
    recordLessonVisit,
    setSelfEvaluation,
    getOverview
  });
});
