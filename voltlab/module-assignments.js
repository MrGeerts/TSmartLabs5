/* TSmartLabs · extra onderdeel "Taken & opdrachten" voor modules 01–31.
   De opdrachten en voortgang zijn lokaal; de bestaande lesvoortgang blijft ongewijzigd. */
(() => {
  'use strict';

  const MODULES = {
    'symbolen.html': {
      id: 'M01', revision: 'm01-paper-redraw-p1-7-and-p8-9-v2', title: 'Symbolen correct tekenen',
      lead: 'Maak beide opdrachten met de hand op papier. Lever alle bladen in volgens de afspraak met je leerkracht.',
      tasks: [
        {type:'Opdracht 1 · op papier',title:'Teken pagina 1–7 over en vul het oefenblad in',prompt:'Teken met de hand alle symbolen op pagina 1 tot en met 7 van de bron-PDF volledig en zorgvuldig over. Behoud de originele vorm, verhoudingen, contactstand, aansluitingen, benamingen en nummers. Werk in dezelfde volgorde en sla niets over. Vul daarnaast alle vijf pagina’s van het oefenblad volledig in met de juiste symbolen. Werk duidelijk en leesbaar.',result:'Lever de zeven volledig overgetekende bronpagina’s én het volledig ingevulde oefenblad van vijf pagina’s op papier in. Controleer je tekeningen zorgvuldig met de bron.',paperOnly:true,pdfs:[{href:'assets/symbolen-bron/symbolen-opdracht-pagina-1-7.pdf',download:'symbolen-opdracht-pagina-1-7.pdf',pageCount:7,pageStart:1,imagePrefix:'assets/symbolen-bron/sympage-',label:'Symbolenlijst · pagina 1–7',attachmentLabel:'BRONMATERIAAL',openLabel:'Openen'},{href:'assets/symbolen-bron/symbolen-oefenblad-pagina-1-5.pdf',download:'symbolen-oefenblad-pagina-1-5.pdf',pageCount:5,pageStart:1,imagePrefix:'assets/symbolen-bron/oefenblad-p',label:'Oefenblad symbolen · pagina 1–5',attachmentLabel:'OEFENBLAD',openLabel:'Open oefenblad',buttonTone:'orange'}]},
        {type:'Opdracht 2 · op ruitjespapier',title:'Teken de schema’s van pagina 8 en 9 volledig over',prompt:'Maak deze opdracht met de hand op ruitjespapier, bij voorkeur van de school. Teken alle schema’s op pagina 8 en 9 van de bron-PDF volledig en identiek over. Vul daarna elk schema volledig aan met de juiste contactnummers. Schrijf, zoals afgesproken, de codeletter met het toestelnummer links van elk contact en het juiste contactnummer rechts. Controleer elk schema, toestelnummer en contactnummer zorgvuldig: fouten of ontbrekende nummers kunnen snel punten kosten.',result:'Lever de twee volledig overgetekende en aangevulde pagina’s op ruitjespapier in. Alle schema’s, codeletters, toestel- en contactnummers moeten juist, volledig en leesbaar zijn.',paperOnly:true,pdfs:[{href:'assets/symbolen-bron/symbolen-opdracht-pagina-8-9.pdf',download:'symbolen-opdracht-pagina-8-9.pdf',pageCount:2,pageStart:8,imagePrefix:'assets/symbolen-bron/sympage-',label:'Bronpagina’s 8–9 · schema’s',attachmentLabel:'BRONPAGINA’S 8–9',openLabel:'Bekijk pagina’s 8–9'}]}
      ]
    },
    'serie-parallel.html': {
      id: 'M02', revision: 'm02-paper-60-v1', title: 'Serie- en parallelschakelingen',
      lead: 'Werk op ruitjespapier van de school. Teken elke schets met lat en pen over en noteer per oefening Schets, Gegeven, Gevraagd en Oplossing.',
      tasks: window.TSM_M02_PAPER_TASKS || []
    },
    'basisschakelingen.html': {
      id: 'M03', revision: 'm03-basisschakelingen-eplan-3d-v2', title: 'Basisschakelingen',
      lead: 'Bereid de praktijk voor door de vijf basisschakelingen eerst op ruitjespapier en daarna in EPLAN uit te werken. Een derde 3D-ontwerpopdracht is voorlopig toegevoegd.',
      tasks: [
        {type:'Opdracht 1 · op ruitjespapier',title:'Teken de vijf basisschakelingen op ruitjespapier',prompt:'Teken de vijf EPLAN-tekeningen uit deze module zorgvuldig over op ruitjespapier: de eenpolige schakeling, tweepolige schakeling, serieschakeling, wisselschakeling en kruisschakeling. Neem symbolen, verbindingen, benamingen en aansluitingen correct over. Dit is de voorbereiding op het maken van de schakelingen in de praktijk; sluit nu niets echt aan.',result:'Vijf volledige, nette schema’s op ruitjespapier als voorbereiding op de praktijkopdracht.',paperOnly:true,openEplanSchemas:true},
        {type:'Opdracht 2 · in EPLAN',title:'Teken dezelfde vijf schema’s in EPLAN',prompt:'Werk dezelfde vijf EPLAN-tekeningen uit deze module opnieuw uit in EPLAN: de eenpolige schakeling, tweepolige schakeling, serieschakeling, wisselschakeling en kruisschakeling. Gebruik opdracht 1 als voorbereiding. Raadpleeg eerst in Module EPLAN het onderdeel “Tekenafspraken EPLAN” en volg die klasafspraken. Sla je project op en lever het in volgens de afspraken. De echte opbouw gebeurt later in de praktijk en alleen met begeleiding.',result:'Een opgeslagen EPLAN-project met de vijf uitgewerkte basisschakelingen, gecontroleerd volgens de klasafspraken.',openEplanSchemas:true,hideWork:true},
        {type:'Opdracht 3 · voorlopig',title:'Teken vijf ruimtes van een woning in 3D',prompt:'VOORLOPIGE OPDRACHT — de volledige uitwerking volgt nog. Gebruik de toegevoegde perspectiefschets als voorbeeld/onderlegger voor één ruimte en werk in 3D vijf ruimtes van een woning uit. Plaats lichtpunten en eventueel stopcontacten. Teken de preflexkabels tussen de onderdelen en noteer bij elke kabel hoeveel aders (draden) erin zitten. De precieze eisen en afspraken worden later toegevoegd. Dit is voorlopig een ontwerpschema; voer geen echte aansluiting uit.',result:'Een eerste 3D-plan van vijf woonruimtes met lichtpunten, eventuele stopcontacten en preflexkabels met het aantal aders erbij.',hideWork:true,image:{src:'assets/basisschakelingen/kamer-opdracht03.jpg',alt:'Perspectiefschets van een lege kamer met ramen, deuropeningen en perspectieflijnen op de vloer.',caption:'Perspectiefsjabloon voor opdracht 3. Gebruik dit als vertrekpunt voor één kamer en werk voor de opdracht in totaal vijf ruimtes uit.'}}
      ]
    },
    'niko-domotica.html': {
      id: 'M04', title: 'Domotica · Niko Home Control',
      lead: 'Werk met het grondplan, de software of de opleidingskoffer volgens de klasafspraken. Noteer telkens wat de bediening doet en wat de installatie terugmeldt.',
      resources: [
        {label:'Opdracht · PDF openen',title:'Opdracht Niko Home Control II',href:'assets/niko/opdracht.pdf',download:'niko-opdracht.pdf',previewPrefix:'assets/niko/pdf-preview/opdracht-',previewPages:12},
        {label:'Handleiding · PDF openen',title:'Handleiding Niko-opleidingskoffer',href:'assets/niko/handleiding.pdf',download:'niko-handleiding.pdf',previewPrefix:'assets/niko/pdf-preview/handleiding-',previewPages:5},
        {label:'Grondplan · PDF openen',title:'Grondplan Niko-opleidingskoffer',href:'assets/niko/grondplan.pdf',download:'niko-grondplan.pdf',previewPrefix:'assets/niko/pdf-preview/grondplan-',previewPages:1}
      ],
      tasks: [
        {type:'Ontwerpen',title:'Maak een slim kamerplan',prompt:'Kies één ruimte en plaats op het grondplan een bediening, een lichtkring en één bijkomend toestel. Beschrijf welke functie elke component krijgt.',result:'Een geannoteerd grondplan met minstens drie componenten.'},
        {type:'Programmeren',title:'Bouw één basisactie',prompt:'Maak in het oefenproject een actie waarbij één bediening een lichtgroep schakelt. Controleer de gekozen bediening, de gekoppelde actie en de betrokken toestellen.',result:'Een korte beschrijving of screenshot van de actie en de test.'},
        {type:'Automatiseren',title:'Ontwerp een routine “Alles uit”',prompt:'Bepaal welke toestellen je in een routine “Alles uit” opneemt. Leg uit hoe je de routine activeert en hoe je in de oefenomgeving controleert dat de juiste toestellen reageren.',result:'Een toestellenlijst, activeringskeuze en testresultaat. Gebruik echte hardware alleen volgens de instructies van je leerkracht.'}
      ]
    },
    'start-stop.html': {
      id: 'M05', revision: 'm05-start-stop-voorrang-dubbele-bediening-eplan-v1', title: 'Start- en stopschakelingen',
      lead: 'Ontwerp, bouw en test zes start-stopschakelingen. Begin met een 24 V DC-relais en onderzoek de spoel en wisselcontacten. Werk daarna met een contactor, stuur- en vermogenkringen, voorrang start of stop en bediening vanaf twee plaatsen.',
      workflow: [
        'Analyseer de gevraagde werking voordat je begint te tekenen.',
        'Teken de volledige schakeling op papier met de correcte elektrische symbolen.',
        'Benoem alle componenten correct en uniek.',
        'Laat je schema goedkeuren voordat je begint te bouwen.',
        'Bouw de schakeling volgens je schema.',
        'Sluit de opgegeven 24 V- en 230 V-verbruikers correct aan.',
        'Test de werking en spoor eventuele fouten op.',
        'Teken de definitieve schakeling digitaal uit in EPLAN.'
      ],
      safetyNote: 'Voorrang start is een didactische oefening en geen aanbevolen bediening voor gevaarlijke machines. Beveilig de 230 V-kringen correct. Een eventuele noodstop moet onafhankelijk van de gewone start-stoplogica werken. Bouw en test de oefenopstelling uitsluitend onder begeleiding.',
      teacherNotes: [
        'Oefeningen 1 en 2 leggen de nadruk op het herkennen van de relaisspoel en de wisselcontacten. Laat leerlingen zelf ontdekken hoe een maakcontact voor de zelfhouding kan worden gebruikt.',
        'Oefeningen 3 tot en met 6 verschuiven de aandacht naar contactoren, stuurkringen, vermogenkringen en verschillende bedieningsmogelijkheden.',
        'Oefeningen 4 en 6 hebben bewust een vergelijkbare werking. Oefening 6 kan als zelfstandige herhaling worden gemaakt, waarbij leerlingen zonder hulp de volledige schakeling ontwerpen.'
      ],
      tasks: [
        {
          type: 'Deel 1 · 24V-relais · voorrang start', title: 'Oefening 1 · Start-stop met voorrang start',
          prompt: 'Een installatie wordt ingeschakeld met een groene startdrukknop en uitgeschakeld met een rode stopdrukknop. De lamp moet na het starten blijven branden wanneer START wordt losgelaten.',
          requirements: ['Na START blijft de lamp branden, ook nadat de startdrukknop wordt losgelaten.', 'Na STOP dooft de lamp.', 'Bij het gelijktijdig indrukken van START en STOP is de installatie ingeschakeld: START heeft voorrang.'],
          materials: ['1 relais met 24 V DC-spoel en wisselcontacten', '1 groene startdrukknop', '1 rode stopdrukknop', '1 signaallamp · 24 V DC'],
          assignmentSteps: ['Onderzoek het relais en zoek de spoelaansluitingen.', 'Zoek de verschillende wisselcontacten op het relais.', 'Bepaal welke aansluitingen gemeenschappelijk, normaal open en normaal gesloten zijn.', 'Controleer de werking van de contacten.', 'Ontwerp een start-stopschakeling met voorrang start.', 'Teken de schakeling op papier.', 'Laat je schema controleren door de leerkracht.', 'Bouw de schakeling en sluit de 24 V-signaallamp aan.', 'Test de volledige werking, ook bij het gelijktijdig indrukken van START en STOP.', 'Teken de schakeling in EPLAN.'],
          result: 'Een gecontroleerd papieren schema, een gebouwde en geteste relaisopstelling en een definitieve EPLAN-tekening.',
          hideWork: true
        },
        {
          type: 'Deel 1 · 24V-relais · voorrang stop', title: 'Oefening 2 · Start-stop met voorrang stop',
          prompt: 'Een installatie wordt ingeschakeld met een groene startdrukknop en uitgeschakeld met een rode stopdrukknop. De lamp blijft na het starten branden wanneer START wordt losgelaten.',
          requirements: ['Na START blijft de lamp branden, ook nadat de startdrukknop wordt losgelaten.', 'Na STOP dooft de lamp onmiddellijk.', 'Bij het gelijktijdig indrukken van START en STOP blijft de installatie uitgeschakeld: STOP heeft voorrang.'],
          materials: ['1 relais met 24 V DC-spoel en wisselcontacten', '1 groene startdrukknop', '1 rode stopdrukknop', '1 signaallamp · 24 V DC'],
          assignmentSteps: ['Onderzoek opnieuw de aansluitingen van het relais.', 'Bepaal welke contacten je nodig hebt voor de zelfhoudschakeling.', 'Ontwerp een start-stopschakeling met voorrang stop.', 'Teken de schakeling op papier.', 'Laat je schema controleren.', 'Bouw de schakeling en sluit de 24 V-signaallamp aan.', 'Test de werking van de schakeling.', 'Controleer wat er gebeurt wanneer beide drukknoppen gelijktijdig worden ingedrukt.', 'Vergelijk de werking met oefening 1.', 'Teken de schakeling in EPLAN.'],
          result: 'Een gecontroleerd papieren schema, een gebouwde en geteste relaisopstelling en een vergelijking met oefening 1, plus de definitieve EPLAN-tekening.',
          hideWork: true
        },
        {
          type: 'Deel 2 · contactor · voorrang stop', title: 'Oefening 3 · Start-stop met contactor en voorrang stop',
          prompt: 'In een werkplaats wordt de verlichting met een contactor bediend. De installatie moet na START ingeschakeld blijven; een groene signaallamp geeft aan wanneer ze ingeschakeld is.',
          requirements: ['Na START schakelt de verlichting in en blijft ze aan wanneer START wordt losgelaten.', 'Na STOP schakelt de verlichting onmiddellijk uit.', 'De stopdrukknop heeft altijd voorrang op de startdrukknop.'],
          materials: ['1 contactor met 24 V DC-spoel en geschikt hulpcontact', '1 groene startdrukknop', '1 rode stopdrukknop'],
          consumers: ['1 halogeenspot · 230 V AC · stelt de verlichting voor', '1 groene signaallamp · 24 V DC · geeft aan dat de installatie ingeschakeld is'],
          assignmentSteps: ['Onderzoek de spoel-, hoofd- en hulpcontacten van de contactor.', 'Bepaal welke contacten je nodig hebt voor de schakeling.', 'Ontwerp een start-stopschakeling met voorrang stop.', 'Teken de stuurkring en vermogenkring op papier.', 'Laat je schema controleren.', 'Bouw de schakeling en sluit beide verbruikers aan.', 'Test de volledige werking.', 'Controleer de voorrang van de stopdrukknop.', 'Teken de volledige schakeling in EPLAN.'],
          result: 'Een gecontroleerde stuur- en vermogenkring op papier, een gebouwde en geteste contactorschakeling met beide verbruikers en de definitieve EPLAN-tekening.',
          hideWork: true
        },
        {
          type: 'Deel 2 · contactor · dubbele bediening', title: 'Oefening 4 · Start-stop met dubbele bediening',
          prompt: 'Een machine in een werkplaats moet vanaf twee verschillende bedieningsplaatsen worden bediend. Op beide plaatsen is er een groene startdrukknop en een rode stopdrukknop.',
          requirements: ['De machine kan vanaf beide bedieningsplaatsen worden gestart.', 'Een draaiende machine kan vanaf elk van beide bedieningsplaatsen worden gestopt.', 'De stopdrukknoppen hebben altijd voorrang op de startdrukknoppen.'],
          materials: ['1 contactor met 24 V DC-spoel en geschikt hulpcontact', '2 groene startdrukknoppen', '2 rode stopdrukknoppen'],
          consumers: ['1 halogeenspot · 230 V AC · stelt de machine voor', '1 groene signaallamp · 24 V DC · geeft aan dat de machine ingeschakeld is'],
          assignmentSteps: ['Onderzoek hoe je een installatie vanaf twee plaatsen kunt bedienen.', 'Bepaal hoe de startdrukknoppen aangesloten moeten worden.', 'Bepaal hoe de stopdrukknoppen aangesloten moeten worden.', 'Ontwerp de volledige start-stopschakeling.', 'Teken de stuurkring en vermogenkring op papier.', 'Laat je schema controleren.', 'Bouw de schakeling en sluit beide verbruikers aan.', 'Test beide startdrukknoppen afzonderlijk.', 'Test beide stopdrukknoppen afzonderlijk.', 'Controleer de werking bij het gelijktijdig indrukken van START en STOP.', 'Teken de schakeling in EPLAN.'],
          result: 'Een gecontroleerd papieren schema, een gebouwde en geteste contactorschakeling met bediening op twee plaatsen en de definitieve EPLAN-tekening.',
          hideWork: true
        },
        {
          type: 'Deel 2 · contactor · voorrang start', title: 'Oefening 5 · Start-stop met contactor en voorrang start',
          prompt: 'Een installatie wordt bediend met een groene startdrukknop en een rode stopdrukknop. De installatie moet na START ingeschakeld blijven.',
          requirements: ['Na START schakelt de installatie in en blijft ze ingeschakeld.', 'Na STOP schakelt de installatie uit.', 'Wanneer beide drukknoppen gelijktijdig worden ingedrukt, is de installatie ingeschakeld: START heeft voorrang.'],
          materials: ['1 contactor met 24 V DC-spoel en geschikt hulpcontact', '1 groene startdrukknop', '1 rode stopdrukknop'],
          consumers: ['1 halogeenspot · 230 V AC · stelt de installatie voor', '1 groene signaallamp · 24 V DC · geeft aan dat de installatie ingeschakeld is'],
          assignmentSteps: ['Ontwerp een start-stopschakeling met voorrang start.', 'Bepaal hoe je de voorrang van de startdrukknop realiseert.', 'Teken de stuurkring en vermogenkring op papier.', 'Laat je schema controleren.', 'Bouw de schakeling en sluit beide verbruikers aan.', 'Test de werking van de schakeling.', 'Controleer de voorrang van de startdrukknop.', 'Vergelijk de werking met oefening 3.', 'Teken de schakeling in EPLAN.'],
          result: 'Een gecontroleerde stuur- en vermogenkring op papier, een gebouwde en geteste contactorschakeling met beide verbruikers en de definitieve EPLAN-tekening.',
          hideWork: true
        },
        {
          type: 'Deel 3 · contactor · dubbele bediening', title: 'Oefening 6 · Start-stop met voorrang stop en dubbele bediening',
          prompt: 'Een industriële machine wordt vanaf twee bedieningsplaatsen bediend. Op beide plaatsen is een groene startdrukknop en een rode stopdrukknop.',
          requirements: ['De machine schakelt in en blijft ingeschakeld wanneer een van beide startdrukknoppen wordt ingedrukt.', 'De machine schakelt onmiddellijk uit wanneer een van beide stopdrukknoppen wordt ingedrukt.', 'De stopdrukknoppen hebben altijd voorrang, ongeacht welke startdrukknop wordt ingedrukt.'],
          materials: ['1 contactor met 24 V DC-spoel en geschikt hulpcontact', '2 groene startdrukknoppen', '2 rode stopdrukknoppen'],
          consumers: ['1 halogeenspot · 230 V AC · stelt de machine voor', '1 groene signaallamp · 24 V DC · geeft aan dat de machine ingeschakeld is'],
          assignmentSteps: ['Ontwerp een start-stopschakeling met dubbele bediening en voorrang stop.', 'Bepaal hoe de start- en stopdrukknoppen aangesloten moeten worden.', 'Teken de stuurkring en vermogenkring op papier.', 'Laat je schema controleren.', 'Bouw de schakeling en sluit beide verbruikers aan.', 'Test de werking vanaf beide bedieningsplaatsen.', 'Controleer alle mogelijke combinaties van start- en stopdrukknoppen.', 'Controleer of de stopdrukknoppen altijd voorrang hebben.', 'Teken de schakeling in EPLAN.'],
          result: 'Een gecontroleerde stuur- en vermogenkring op papier, een geteste contactorschakeling met twee bedieningsplaatsen en de definitieve EPLAN-tekening.',
          hideWork: true
        }
      ]
    },
    'delay.html': {
      id: 'M06', revision: 'm06-on-off-delay-praktijk-eplan-10-v1', title: 'On-delay en off-delay',
      lead: 'Maak bij elke opdracht eerst een stuurkringplan op papier en laat het controleren. Bouw daarna de praktijkversie met uitsluitend de opgegeven klasverbruikers, test de werking en teken na de praktijk alle tien schakelingen ook definitief in EPLAN.',
      assignmentText: 'Ontwerp de volledige stuurkring op papier, laat je schema controleren, bouw en test de schakeling met de vermelde klasverbruikers en teken na de praktijk de definitieve schakeling in EPLAN.',
      workflow: [
        'Lees de opdracht aandachtig en analyseer de gevraagde werking.',
        'Bepaal welke componenten nodig zijn.',
        'Kies het juiste tijdrelais: ON-delay of OFF-delay.',
        'Teken de volledige stuurkring op papier.',
        'Laat je schema controleren door de leerkracht.',
        'Bouw de schakeling op de oefenopstelling.',
        'Sluit de opgegeven verbruikers correct aan.',
        'Test de werking en controleer de ingestelde tijden.',
        'Zoek en herstel eventuele fouten.',
        'Teken na de praktijk de definitieve schakeling ook in EPLAN.'
      ],
      safetyNote: 'De spanningen bij de praktijksituaties zijn voorbeeldwaarden. Gebruik in de klas uitsluitend de vermelde oefenverbruikers. Laat de 230 V AC-kringen correct beveiligen en gescheiden houden van de 24 V DC-stuurkringen. Controleer de contactbelasting van de tijdrelaiscontacten en of de beschikbare tijdrelaisfuncties en tijdsbereiken geschikt zijn. Bouw en test echte opstellingen alleen onder begeleiding van de leerkracht.',
      tasks: [
        {
          type: 'Deel 1 · basisoefening 1/4', title: 'Oefening 1 · Vertraagde verlichting',
          prompt: 'In een werkplaats wil men de verlichtingsinstallatie aanpassen. Een werknemer bedient de groene startdrukknop en kan de installatie met een rode stopdrukknop uitschakelen.',
          requirements: ['Na het indrukken van START blijft de verlichting eerst uit en schakelt ze pas na 5 seconden in.', 'Met STOP moet de verlichting op elk moment onmiddellijk doven, ook tijdens de wachttijd.'],
          practiceLoads: ['Verlichtingsinstallatie · 230 V AC'],
          classroomLoads: ['1 halogeenspot · 230 V AC'],
          result: 'Een op papier gecontroleerd stuurkringschema, een geteste praktijkopstelling met de halogeenspot en een definitieve EPLAN-tekening.',
          hideWork: true
        },
        {
          type: 'Deel 1 · basisoefening 2/4', title: 'Oefening 2 · Verlichting in een magazijn',
          prompt: 'In een magazijn bedient een drukknop de verlichting. De lamp moet reageren op zowel het indrukken als het loslaten van de drukknop.',
          requirements: ['Zolang de drukknop wordt ingedrukt, schakelt de verlichting onmiddellijk in.', 'Na het loslaten blijft de verlichting nog 10 seconden branden en schakelt daarna automatisch uit.'],
          practiceLoads: ['Verlichtingsinstallatie · 230 V AC'],
          classroomLoads: ['1 signaallamp · 24 V DC · wit'],
          result: 'Een op papier gecontroleerd stuurkringschema, een geteste praktijkopstelling met de witte 24 V DC-signaallamp en een definitieve EPLAN-tekening.',
          hideWork: true
        },
        {
          type: 'Deel 1 · basisoefening 3/4', title: 'Oefening 3 · Vertraagde ventilator',
          prompt: 'Een elektrische kast krijgt een ventilator om de temperatuur te beperken. De installatie wordt met een groene startdrukknop gestart en met een rode stopdrukknop gestopt.',
          requirements: ['Na START begint de ventilator pas na 8 seconden te draaien.', 'Na STOP stopt de ventilator onmiddellijk.'],
          practiceLoads: ['Ventilator · 230 V AC'],
          classroomLoads: ['1 signaallamp · 24 V DC · groen'],
          result: 'Een op papier gecontroleerd stuurkringschema, een geteste praktijkopstelling met de groene 24 V DC-signaallamp en een definitieve EPLAN-tekening.',
          hideWork: true
        },
        {
          type: 'Deel 1 · basisoefening 4/4', title: 'Oefening 4 · Afzuiging in een werkplaats',
          prompt: 'Een afzuiginstallatie voert stof en dampen af in een werkplaats. Gebruik de ingeschakelde of uitgeschakelde toestand van de industriële machine als stuursignaal voor de afzuiging.',
          requirements: ['Wanneer de machine wordt ingeschakeld, begint de afzuiging onmiddellijk te werken.', 'Wanneer de machine wordt uitgeschakeld, blijft de afzuiging nog 15 seconden werken en stopt daarna automatisch.'],
          practiceLoads: ['Industriële machine · 400 V AC', 'Afzuigmotor · 400 V AC'],
          classroomLoads: ['1 halogeenspot · 230 V AC · stelt de machine voor', '1 signaallamp · 24 V DC · groen · stelt de afzuiging voor'],
          result: 'Een op papier gecontroleerd stuurkringschema, een geteste praktijkopstelling met de spot en signaallamp en een definitieve EPLAN-tekening.',
          hideWork: true
        },
        {
          type: 'Deel 2 · meerdere componenten 1/3', title: 'Oefening 5 · Twee ventilatoren',
          prompt: 'Een technische ruimte beschikt over twee ventilatoren. Met START wordt de inschakelvolgorde gestart; met STOP wordt de installatie uitgeschakeld.',
          requirements: ['Ventilator 1 begint onmiddellijk te draaien na START.', 'Ventilator 2 schakelt 10 seconden na het indrukken van START in.', 'Na STOP stoppen beide ventilatoren onmiddellijk.'],
          practiceLoads: ['Ventilator 1 · 230 V AC', 'Ventilator 2 · 230 V AC'],
          classroomLoads: ['1 signaallamp · 24 V DC · groen · stelt ventilator 1 voor', '1 signaallamp · 24 V DC · oranje · stelt ventilator 2 voor'],
          result: 'Een op papier gecontroleerd stuurkringschema, een geteste inschakelvolgorde met beide signaallampen en een definitieve EPLAN-tekening.',
          hideWork: true
        },
        {
          type: 'Deel 2 · meerdere componenten 2/3', title: 'Oefening 6 · Vertraagde uitschakeling van twee lampen',
          prompt: 'Een gang wordt verlicht door twee afzonderlijke lampen die met één schakelaar worden bediend.',
          requirements: ['Bij inschakelen beginnen beide lampen onmiddellijk te branden.', 'Bij uitschakelen dooft lamp 1 onmiddellijk.', 'Lamp 2 blijft na uitschakelen nog 12 seconden branden en dooft daarna automatisch.'],
          practiceLoads: ['Verlichting 1 · 230 V AC', 'Verlichting 2 · 230 V AC'],
          classroomLoads: ['2 halogeenspots · 230 V AC'],
          result: 'Een op papier gecontroleerd stuurkringschema, een geteste werking van beide spots en een definitieve EPLAN-tekening.',
          hideWork: true
        },
        {
          type: 'Deel 2 · meerdere componenten 3/3', title: 'Oefening 7 · Transportband met waarschuwingslamp',
          prompt: 'In een fabriek verplaatst een transportband goederen. De operator krijgt vóór de start van de transportband een waarschuwing met een oranje lamp.',
          requirements: ['Na START gaat de oranje waarschuwingslamp onmiddellijk branden.', 'Na 5 seconden start de transportband automatisch.', 'Zodra de transportband draait, dooft de waarschuwingslamp.', 'Na STOP stopt de volledige installatie onmiddellijk.'],
          practiceLoads: ['Transportbandmotor · 400 V AC', 'Oranje waarschuwingslamp · 24 V DC'],
          classroomLoads: ['1 halogeenspot · 230 V AC · stelt de transportbandmotor voor', '1 signaallamp · 24 V DC · oranje · stelt de waarschuwingslamp voor'],
          result: 'Een op papier gecontroleerd stuurkringschema, een geteste voorwaarschuwing en startvertraging en een definitieve EPLAN-tekening.',
          hideWork: true
        },
        {
          type: 'Deel 3 · uitdaging 1/3', title: 'Oefening 8 · Ventilatie met nalooptijd',
          prompt: 'Een industriële machine heeft een afzonderlijke ventilator voor de koeling. De ventilator moet de machine tijdens bedrijf koelen en na het stoppen nog even nadraaien.',
          requirements: ['Bij START beginnen de machine en de ventilator onmiddellijk te werken.', 'Bij STOP stopt de machine onmiddellijk, maar blijft de ventilator nog 20 seconden draaien.', 'Na de nalooptijd stopt de ventilator automatisch.', 'Als de machine tijdens de nalooptijd opnieuw wordt gestart, blijft de ventilator zonder onderbreking draaien.'],
          practiceLoads: ['Industriële machine · 400 V AC', 'Koelventilator · 230 V AC'],
          classroomLoads: ['1 halogeenspot · 230 V AC · stelt de machine voor', '1 signaallamp · 24 V DC · groen · stelt de ventilator voor'],
          result: 'Een op papier gecontroleerd stuurkringschema, een geteste nalooptijd inclusief herstart tijdens de naloop en een definitieve EPLAN-tekening.',
          hideWork: true
        },
        {
          type: 'Deel 3 · uitdaging 2/3', title: 'Oefening 9 · Automatische inschakeling in drie stappen',
          prompt: 'Een installatie bestaat uit drie afzonderlijke motoren. De motoren starten na elkaar om de inschakelstroom te beperken.',
          requirements: ['Na START start motor 1 onmiddellijk.', 'Motor 2 start 5 seconden na het indrukken van START.', 'Motor 3 start 10 seconden na het indrukken van START, dus 5 seconden na motor 2.', 'Na STOP stoppen alle motoren onmiddellijk.', 'Bij een nieuwe start begint de volledige inschakelvolgorde opnieuw vanaf motor 1.'],
          practiceLoads: ['Motor 1 · 400 V AC', 'Motor 2 · 400 V AC', 'Motor 3 · 400 V AC'],
          classroomLoads: ['1 signaallamp · 24 V DC · groen · stelt motor 1 voor', '1 signaallamp · 24 V DC · oranje · stelt motor 2 voor', '1 signaallamp · 24 V DC · wit · stelt motor 3 voor'],
          result: 'Een op papier gecontroleerd stuurkringschema, een geteste volgorde op t = 0 s, t = 5 s en t = 10 s en een definitieve EPLAN-tekening.',
          hideWork: true
        },
        {
          type: 'Deel 3 · uitdaging 3/3', title: 'Oefening 10 · Gecombineerde installatie',
          prompt: 'Een industriële installatie bestaat uit een transportband, een ventilator en een groene signaallamp. De start- en stopdrukknoppen bedienen de volledige installatie.',
          requirements: ['Na de groene START-knop begint de ventilator onmiddellijk te werken.', 'Na 5 seconden start de transportband automatisch.', 'De groene signaallamp brandt zodra de transportband draait.', 'Na de rode STOP-knop stoppen de transportband en de groene signaallamp onmiddellijk.', 'De ventilator blijft na STOP nog 15 seconden draaien en stopt daarna automatisch.', 'Wordt tijdens de nalooptijd opnieuw op START gedrukt, dan blijft de ventilator draaien en doorloopt de transportband opnieuw de volledige startvertraging van 5 seconden.'],
          practiceLoads: ['Transportbandmotor · 400 V AC', 'Ventilator · 230 V AC', 'Groene signaallamp · 24 V DC'],
          classroomLoads: ['1 halogeenspot · 230 V AC · stelt de transportband voor', '1 signaallamp · 24 V DC · oranje · stelt de ventilator voor', '1 signaallamp · 24 V DC · groen · geeft aan dat de transportband draait'],
          result: 'Een op papier gecontroleerd stuurkringschema, een geteste startvolgorde en nalooptijd inclusief herstart en een definitieve EPLAN-tekening.',
          hideWork: true
        }
      ]
    },
    'wisselstroom.html': {
      id: 'M07', revision: 'm07-opgave1-7-sinus-v4', title: 'Wisselspanning en wisselstroom',
      lead: 'Toon de gebruikte formules, eenheden en tussenstappen. De getallen zijn ideale sinusvormige signalen.',
      tasks: [
        {
          type:'Opgave 1 · grafiek en berekeningen',title:'Teken een wisselspanning en wisselstroom',
          prompt:'Werk de volledige opgave op de afbeelding uit. Noteer alle gevraagde berekeningen en antwoorden.',
          result:'Een duidelijke grafiek met alle gevraagde aanduidingen en berekeningen.',
          paperOnly:true,hideWork:true,
          image:{src:'assets/wisselstroom/opgave-m07-1-scherp.png',alt:'Opgave voor een sinusgrafiek: teken de wisselspanning blauw en de wisselstroom groen. Gegeven: Um = 565 V en Ieff = 9 A. Duid u = +100 V op een dalende flank en i = −3 A op een stijgende flank aan. Duid één periode aan. Bereken de periodeduur bij 50 Hz, de effectieve spanning, de maximale stroomwaarde en de gemiddelde spanning en stroomwaarde.'},
          pdfs:[{href:'assets/wisselstroom/oplossingen/M07-1-oplossing-scherp.pdf',download:'M07-1-oplossing.pdf',pageCount:1,pageStart:1,label:'Oplossing M07-1',attachmentLabel:'OPLOSSING',openLabel:'Bekijk de oplossing',previewPrefix:'assets/wisselstroom/oplossingen/M07-1-oplossing-scherp-'}]
        },
        {
          type:'Opgave 2 · grafiek en berekeningen',title:'Teken een wisselspanning en wisselstroom',
          prompt:'Werk de volledige opgave op de afbeelding uit. Noteer alle gevraagde berekeningen en antwoorden.',
          result:'Een duidelijke grafiek met alle gevraagde aanduidingen en berekeningen.',
          paperOnly:true,hideWork:true,
          image:{src:'assets/wisselstroom/opgave-m07-2-scherp.png',alt:'Opgave voor een sinusgrafiek: teken de wisselspanning blauw en de wisselstroom groen. Gegeven: Ueff = 220 V en Im = 2 A. Duid u = −80 V op een dalende flank en i = +0,5 A op een stijgende flank aan. Duid één periode aan. Bereken de periodeduur bij 60 Hz, de maximale spanning, de effectieve stroomwaarde en de gemiddelde spanning en stroomwaarde.'},
          pdfs:[{href:'assets/wisselstroom/oplossingen/M07-2-oplossing-scherp.pdf',download:'M07-2-oplossing.pdf',pageCount:1,pageStart:1,label:'Oplossing M07-2',attachmentLabel:'OPLOSSING',openLabel:'Bekijk de oplossing',previewPrefix:'assets/wisselstroom/oplossingen/M07-2-oplossing-scherp-'}]
        },
        {
          type:'Opgave 3 · grafiek en berekeningen',title:'Teken een wisselspanning en wisselstroom',
          prompt:'Werk de volledige opgave op de afbeelding uit. Noteer alle gevraagde berekeningen en antwoorden.',
          result:'Een duidelijke grafiek met de gevraagde schaal, aanduidingen en berekeningen.',
          paperOnly:true,hideWork:true,
          image:{src:'assets/wisselstroom/opgave-m07-3-scherp.png',alt:'Opgave voor een sinusgrafiek: teken de wisselspanning blauw en de wisselstroom groen. Gegeven: Um = 680 V en Ieff = 5 A. Duid u = −200 V op een dalende flank en i = +5 A op een stijgende flank aan. Duid één periode aan. Bereken de periodeduur bij 60 Hz, de effectieve spanning, de maximale stroomwaarde en de gemiddelde spanning en stroomwaarde.'}
        },
        {
          type:'Opgave 4 · grafiek en berekeningen',title:'Teken een wisselspanning en wisselstroom',
          prompt:'Werk de volledige opgave op de afbeelding uit. Noteer alle gevraagde berekeningen en antwoorden.',
          result:'Een duidelijke grafiek met de gevraagde schaal, aanduidingen en berekeningen.',
          paperOnly:true,hideWork:true,
          image:{src:'assets/wisselstroom/opgave-m07-4-scherp.png',alt:'Opgave voor een sinusgrafiek: teken de wisselspanning blauw en de wisselstroom groen. Gegeven: Um = 100 V en Im = 1 A. Duid u = +20 V op een stijgende flank en i = +0,5 A op een stijgende flank aan. Duid één periode aan. Bereken de periodeduur bij 50 Hz, de maximale spanning, de effectieve stroomwaarde en de gemiddelde spanning en stroomwaarde.'}
        },
        {
          type:'Opgave 5 · grafiek en berekeningen',title:'Teken een wisselspanning en wisselstroom',
          prompt:'Werk de volledige opgave op de afbeelding uit. Noteer alle gevraagde berekeningen en antwoorden.',
          result:'Een duidelijke grafiek met de gevraagde schaal, aanduidingen en berekeningen.',
          paperOnly:true,hideWork:true,
          image:{src:'assets/wisselstroom/opgave-m07-5-scherp.png',alt:'Opgave voor een sinusgrafiek: teken de wisselspanning blauw en de wisselstroom groen. Gegeven: Ueff = 130 V en Ieff = 1,5 A. Duid u = +40 V op een dalende flank en i = −1 A op een stijgende flank aan. Duid één periode aan. Bereken de periodeduur bij 60 Hz, de maximale spanning, de maximale stroomwaarde en de gemiddelde spanning en stroomwaarde.'}
        },
        {
          type:'Opgave 6 · grafiek en berekeningen',title:'Teken een wisselspanning en wisselstroom',
          prompt:'Werk de volledige opgave op de afbeelding uit. Noteer alle gevraagde berekeningen en antwoorden.',
          result:'Een duidelijke grafiek met de gevraagde schaal, aanduidingen en berekeningen.',
          paperOnly:true,hideWork:true,
          image:{src:'assets/wisselstroom/opgave-m07-6-scherp.png',alt:'Opgave voor een sinusgrafiek: teken de wisselspanning blauw en de wisselstroom groen. Gegeven: Ueff = 200 V en Im = 2 A. Duid u = −100 V op een dalende flank en i = −1 A op een stijgende flank aan. Duid één periode aan. Bereken de periodeduur bij 50 Hz, de maximale spanning, de effectieve stroomwaarde en de gemiddelde spanning en stroomwaarde.'}
        },
        {
          type:'Opgave 7 · grafiek en berekeningen',title:'Teken een wisselspanning en wisselstroom',
          prompt:'Werk de volledige opgave op de afbeelding uit. Noteer alle gevraagde berekeningen en antwoorden.',
          result:'Een duidelijke grafiek met de gevraagde schaal, aanduidingen en berekeningen.',
          paperOnly:true,hideWork:true,
          image:{src:'assets/wisselstroom/opgave-m07-7-scherp.png',alt:'Opgave voor een sinusgrafiek: teken de wisselspanning blauw en de wisselstroom groen. Gegeven: Um = 200 V en Ieff = 3 A. Duid u = −50 V op een stijgende flank en i = +2 A op een dalende flank aan. Duid één periode aan. Bereken de periodeduur bij 40 Hz, de effectieve spanning, de maximale stroomwaarde en de gemiddelde spanning en stroomwaarde.'}
        }
      ]
    },
    'industrieel-plan.html': {
      id: 'M08', title: 'Industrieel plan lezen',
      lead: 'Volg de verbindingen in de plannen van de module. Voorspel eerst de werking en controleer daarna je antwoord met de interactieve weergave.',
      tasks: [
        {type:'Schema lezen',title:'Traceer START en STOP',prompt:'Kies één stuurplan. Volg de stroomweg vanaf de voeding door STOP en START tot aan de relaisspoel. Noteer welk hulpcontact de zelfhoud verzorgt.',result:'Een gemarkeerde stroomweg met de namen van de contacten.'},
        {type:'Voorspellen',title:'Maak een schakeltabel',prompt:'Vul voor een start-stopplan de toestand in bij rust, START indrukken, START loslaten en STOP indrukken. Herhaal dit indien mogelijk voor het on-delay- of off-delay-plan.',result:'Een toestandtabel vóór je de simulatie controleert.'},
        {type:'Analyseren',title:'Vergelijk twee tijdschakelingen',prompt:'Kies het on-delay- en off-delay-plan uit de module. Markeer het tijdrelais, beschrijf wat er na START of STOP gebeurt en noteer het zichtbare tijdsverschil.',result:'Twee korte beschrijvingen met het relevante contact en tijdstip.'}
      ]
    },
    'eplan-les.html': {
      id: 'M09', title: 'EPLAN · tekenprogramma',
      lead: 'Maak de opdrachten in de EPLAN-oefenomgeving volgens de versie en klasafspraken. Bewaar je project en documenteer je keuzes.',
      tasks: [
        {type:'Project',title:'Maak een netjes gedocumenteerd project',prompt:'Start een oefenproject met een duidelijke projectnaam, een titelblok en minstens één schemapagina. Gebruik de afgesproken naamgeving en controleer de paginagegevens.',result:'Een projectbestand met een herkenbare naam en ingevuld titelblok.'},
        {type:'Tekenen',title:'Teken een eenvoudige stuurkring',prompt:'Plaats de symbolen uit de les voor voeding, een stopcontact, een startcontact en een spoel. Verbind ze volgens het voorbeeld en controleer de draad- en contactaanduidingen.',result:'Een overzichtelijke schemapagina die je opnieuw kunt openen.'},
        {type:'Publiceren',title:'Controleer en exporteer naar PDF',prompt:'Controleer de pagina op ontbrekende verbindingen, onduidelijke labels en tekenfouten. Exporteer het blad naar PDF en vergelijk de PDF met je projectweergave.',result:'Een gecontroleerde PDF en een korte lijst met je uitgevoerde controles.'}
      ]
    },
    'bediening.html': {
      id: 'M10', revision: 'm10-toetsvoorbereiding-vragen-1-28-papier-v2', title: 'Industriële bediening en signalering',
      lead: 'Bereid je voor op de twee toetsen over industriële bedienings- en signaaleenheden. Werk alle leerstofvragen volledig uit: eerst vragen 1–14, daarna vragen 15–28.',
      tasks: [
        {
          type:'Toetsvoorbereiding · deel 1', title:'Opzoektaak 1 · vragen 1–14',
          prompt:'Zoek de antwoorden op in de M10-leerinhoud en de symbolenlijst. Schrijf elke vraag volledig over op papier en schrijf daaronder het volledige antwoord. Gebruik de juiste vaktermen, leg je antwoorden uit en schrijf ze in eigen woorden; alleen kernwoorden volstaan niet. Voeg een schema of tekening toe waar dat gevraagd wordt. Bronvermelding is niet nodig. Neem bij vraag 8 ook de extra lesvraag mee: hoe herken je NO- en NC-contacten in rust en welke klemnummers horen daar in de leerstof bij?',
          assignmentStart: 1,
          assignmentSteps: [
            'Waarom worden bedieningselementen en signaaleenheden meestal in de stuurkring geschakeld?',
            'Wat is de functie van drukknoppen en signaaleenheden in een installatie?',
            'Waaruit zijn drukknoppen hoofdzakelijk samengesteld? Waarom bestaan ze uit verschillende componenten?',
            'Bespreek de montage van een drukknop die uit afzonderlijke componenten bestaat. Beschrijf de juiste volgorde.',
            'Is het aantal schakelcontacten bij een drukknop onbeperkt? Verklaar je antwoord en geef het voorbeeld uit de les.',
            'Geef voorbeelden van verschillende bedieningskoppen van een drukknop.',
            'Wat is de functie van het lichaam van een drukknop?',
            'Op welke manieren kunnen schakelcontacten bij drukknoppen worden aangesloten? Beschrijf de hoofdvormen en leg ook uit hoe je NO- en NC-contacten en hun gebruikelijke klemnummers herkent.',
            'Wat versta je onder een contact met momentschakeling? Leg uit wat de contactsnelheid bepaalt en geef een voorbeeld uit de leerstof.',
            'Wat versta je onder een gedwongen schakelend contact? Leg uit hoe de beweging van het contact zich verhoudt tot de bediening en geef een voorbeeld.',
            'Waarom moet je bij de keuze van een drukknop rekening houden met de gebruikscategorie, aansluitcapaciteit en maximale zekering? Leg de functie van elk begrip uit.',
            'Waaruit zijn signaallampen voornamelijk samengesteld? Benoem de onderdelen en de elektrische aansluiting.',
            'Welke functies heeft de signaallampkop?',
            'Waar wordt de lamphouder op het lichaam gemonteerd? Verklaar waarom die positie wordt gebruikt.'
          ],
          result:'Een papieren werkstuk waarin vragen 1–14 volledig zijn overgeschreven en beantwoord, inclusief de uitleg over NO/NC-contacten, klemnummers en montage.',
          paperOnly:true
        },
        {
          type:'Toetsvoorbereiding · deel 2', title:'Opzoektaak 2 · vragen 15–28',
          prompt:'Zoek de antwoorden op in de M10-leerinhoud. Schrijf elke vraag volledig over op papier en schrijf daaronder het volledige antwoord. Gebruik de juiste vaktermen, licht je antwoorden toe en formuleer ze in eigen woorden; alleen kernwoorden volstaan niet. Bronvermelding is niet nodig. Toon bij berekeningen de formule, omzettingen, invulling en eenheid; maak de gevraagde tekening op papier. Beschrijf noodstop en positief openende contacten als leerstof: ontwerp of wijzig geen echte machineveiligheidskring.',
          assignmentStart: 15,
          assignmentSteps: [
            'Welke voor- en nadelen heeft een lamphouder met beveiligde LED? Vergelijk die waar nodig met een gloeilamp.',
            'Wat versta je onder een verlichte drukknop? Beschrijf hoe de lamphouder en schakelcontacten op het lichaam worden geplaatst.',
            'Bereken het opgenomen vermogen bij 24 V – 18 mA, 120 V – 14 mA en 240 V – 10 mA. Gebruik P = U × I, zet de stroom telkens om naar ampère en noteer alle berekeningen met eenheid.',
            'Waaruit bestaat een noodstop en in welke omstandigheden is die volgens de leerstof noodzakelijk?',
            'Wat betekent “positief openend” bij een NC-contact? Verklaar hoe de mechanische verbinding werkt en geef relevante voorbeelden.',
            'Welke kleuren horen volgens de leerstof en EN 60204-1 bij drukknoppen en signaallampen? Geef per kleur de betekenis voor start, stop, noodstop, reset, waarschuwing en de verschillende signaaltoestanden.',
            'Wanneer gebruik je volgens de leerstof zwart, rood, lichtblauw en blauw als kleur voor bedrading? Koppel elke kleur aan de juiste kring of geleider.',
            'Wat versta je onder een drukknopkast? Beschrijf de opbouw en het gebruik.',
            'Waar worden hangende drukknopkasten toegepast? Geef voorbeelden en leg uit waarom ze daar geschikt zijn.',
            'Wat is het doel van standenschakelaars? Benoem de bewegingen of toestanden die ze kunnen detecteren.',
            'Waaruit is een standenschakelaar voornamelijk samengesteld? Benoem de onderdelen en hun functie.',
            'Waarvan hangt het type bedieningskop bij een standenschakelaar af? Leg uit met een tekening van minstens twee verschillende bedieningsrichtingen of -bewegingen.',
            'Welke punten moet je in acht nemen bij de montage van een standenschakelaar? Licht de kabelkromming, wartelstand, nokkenas en bevestiging toe.',
            'Wat zijn microschakelaars en welke toepassingen kennen ze? Beschrijf ook het gebruikelijke contact, de waarden die in de les genoemd worden en minstens twee toepassingen.'
          ],
          result:'Een papieren werkstuk waarin vragen 15–28 volledig zijn overgeschreven en beantwoord, inclusief alle berekeningen met eenheden en de gevraagde tekening.',
          paperOnly:true
        }
      ]
    },
    'veilige-huisinstallatie.html': {
      id: 'M11', title: 'Een veilige elektrische huisinstallatie',
      lead: 'Werk met schema’s en scenario’s. De opdrachten zijn theoretisch: laat echte installaties en beschermingen door een bevoegde begeleider controleren.',
      tasks: [
        {type:'Bescherming',title:'Koppel fout aan bescherming',prompt:'Beschrijf het verschil tussen overbelasting, kortsluiting en lekstroom. Noteer welk type beveiliging elk risico detecteert en waarom één toestel niet alle fouten op dezelfde manier afhandelt.',result:'Een tabel met drie fouten, het passende beveiligingstype en de functie.'},
        {type:'Schema lezen',title:'Volg de beschermingsweg',prompt:'Gebruik het schema uit de module om de beschermingsgeleider en de equipotentiale verbindingen te volgen. Leg uit hoe een foutstroom naar aarde kan lopen en wat de differentieel meet.',result:'Een gemarkeerde beschermingsweg met een korte uitleg.'},
        {type:'Risicoanalyse',title:'Beoordeel drie situaties',prompt:'Bedenk één situatie met een beschadigde isolatie, één met een te zwaar belaste kring en één met een ontbrekende PE-verbinding. Benoem het risico en welke controle door een bevoegde persoon nodig is.',result:'Drie risico’s met een passende preventie- of controlemaatregel.'},
        {
          type:'Opdracht · onderzoek en schetsen',
          title:'Onderzoeksvragen over een veilige huisinstallatie',
          prompt:'Beantwoord de twintig vragen grondig met informatie uit de volledige module M11. Schrijf in eigen woorden en noteer bij elk antwoord het onderdeel van de module waarop je je baseert. Maak minstens vijf duidelijke, gelabelde schetsen bij de vragen waar dat gevraagd wordt. Raadpleeg voor actuele wettelijke eisen ook de AREI-link in de module; vermeld wanneer een waarde uit de cursus van 2023 komt.',
          assignmentSteps:[
            'Welke drie beschermingslagen komen in de module aan bod? Beschrijf voor elk welk risico of welk deel van de installatie het beschermt.',
            'Maak een tabel voor overbelasting, kortsluiting en een isolatiefout naar aarde: mogelijke oorzaak, stroomweg en beveiliging die kan reageren.',
            'Teken naast elkaar een kortsluiting tussen L en N en een fout waarbij L de metalen behuizing raakt. Geef de stroomweg en de mogelijke beveiliging aan.',
            'Leg het verschil uit tussen rechtstreekse en onrechtstreekse aanraking. Geef van beide een voorbeeld uit een woning.',
            'Teken een klasse-I-toestel met een fout op de behuizing. Benoem de behuizing, PE, aardingsrail, differentieel en aardelektrode en teken de foutstroomweg.',
            'Leg uit hoe de thermische en magnetische uitschakeling van een installatieautomaat reageren. Welk soort overstroom hoort vooral bij elk mechanisme?',
            'Waarom vervangt een differentieel geen automaat of smeltveiligheid? Geef een voorbeeld van een fout waarbij de overstroombeveiliging nodig is.',
            'Leg met een tekening uit welke stromen een differentieel tijdens normale werking vergelijkt en wat er verandert bij lekstroom via PE.',
            'Wat betekenen de nominale stroom In en de aanspreekstroom IΔn? Noteer de eenheden en verklaar met een voorbeeld waarom dit twee verschillende waarden zijn.',
            'Bekijk in de module de uitschakelcurven B, C en D. Leg uit wat de assen weergeven en vergelijk de magnetische aanspreekgebieden. Bereken voor het voorbeeld C16 het bereik van 5–10 × In en leg uit waarom je altijd de curve van het exacte toestel moet raadplegen.',
            'Welke maximale aanspreekstroom vermeldt de module voor de differentieel aan het begin van een huishoudelijke installatie? Leg uit waarom die daar geplaatst wordt en controleer de actuele eis in het AREI.',
            'De module vermeldt minstens 40 A nominale stroomsterkte voor een differentieel aan het begin. Leg uit wat die 40 A betekent en waarom dit niet hetzelfde is als de aansluitstroom of IΔn.',
            'Waarom kunnen er meerdere differentiëlen aan het begin staan? Beschrijf hoe ze volgens de behandelde bron parallel worden aangesloten, wat verzegeling betekent en welke foutieve aftakwijze vermeden wordt.',
            'Wat betekent de opdruk 3000 A, 22,5 kA²s op een differentieel? Leg uit waarom een differentieel zelf geen kortsluitbeveiliging is en welke beveiliging ermee samenwerkt.',
            'Teken een TT-installatie met bron, hoofdverdeelbord, differentieel, PE en aardelektrode. Teken met pijlen de foutstroom bij een fasefout op een geaarde behuizing.',
            'Leg het verschil uit tussen hoofd- en bijkomende equipotentiale verbinding. Geef voorbeelden van metalen delen en maak een eenvoudige schets van een badkamer of woning.',
            'Wat is de spreidingsweerstand? Noteer de streefwaarde en de grenswaarde zoals de module die vermeldt, leg het verschil uit en controleer de actuele regel in het AREI.',
            'Teken de meetopstelling met aardingsmeter, te meten elektrode E en hulpelektroden B en C. Leg uit waarom de tussenliggende meetpen op een geschikte afstand moet staan en waarom je bij de meting rond het midden controleert of de waarde stabiel blijft.',
            'Vergelijk een aardingslus met een aardingspen. Noteer waarvoor elk gebruikt wordt en zoek in de module de materiaal-, plaatsings- en meetafspraken op. Maak een doorsnedeschets van één uitvoering.',
            'Wat doet de aardingsonderbreker en wie mag een meting uitvoeren? Beschrijf ook hoe je veilig reageert wanneer een differentieel uitschakelt; werk nooit aan een echte installatie voor deze opdracht.'
          ],
          result:'Een verzorgde schriftelijke uitwerking van alle twintig vragen, met minstens vijf gelabelde schetsen, correcte eenheden en bronverwijzingen naar de module en waar nodig het actuele AREI.',
          paperOnly:true
        },
        {
          type:'Opdracht · onderzoek in de klas',
          title:'Analyseer drie aangereikte beveiligingstoestellen',
          prompt:'Je leerkracht reikt drie beveiligingstoestellen uit de klas aan. Onderzoek ze als spanningsloze toestellen. Open geen toestellen, sluit niets aan en voer geen proeven uit. Gebruik de opschriften en de officiële documentatie van de fabrikant. Noteer “niet van toepassing” wanneer een kenmerk niet bij dat toestel hoort; leid ontbrekende gegevens niet zelf af.',
          materials:['Drie door de leerkracht aangereikte en spanningsloze beveiligingstoestellen','De datasheets of handleidingen van de fabrikanten','Papier of een werkblad voor drie toestelkaarten en een vergelijkingstabel'],
          templates:[
            {
              title:'Vergelijkingstabel · drie toestellen',
              columns:['Kenmerk','Toestel A','Toestel B','Toestel C'],
              rows:[
                ['Soort toestel en hoofdfunctie','…','…','…'],
                ['Fabrikant, productreeks en exact typenummer','…','…','…'],
                ['Spanning, In, aantal polen en frequentie','…','…','…'],
                ['Uitschakelcurve of differentieeltype / IΔn','…','…','…'],
                ['Kortsluitvermogen en vereiste voorbeveiliging','…','…','…'],
                ['Officiële datasheet: pagina / tabel','…','…','…']
              ]
            },
            {
              title:'Toestelkaart · kopieer voor A, B en C',
              fields:[
                ['Letter en soort beveiliging','A / B / C · …'],
                ['Fabrikant en productreeks','…'],
                ['Exact typenummer en modelnummer','…'],
                ['Functie: waartegen beschermt het?','…'],
                ['Opschrift: spanning, In, polen, frequentie','…'],
                ['Uitschakelcurve en tijd-stroomgegevens (indien van toepassing)','…'],
                ['Differentieeltype en IΔn (indien van toepassing)','…'],
                ['Kortsluitvermogen / vereiste voorbeveiliging','…'],
                ['Schets van symbool of aansluitschema','[tekenvak]'],
                ['Officiële bron: titel, pagina en URL','…']
              ]
            }
          ],
          assignmentSteps:[
            'Geef de toestellen letters A tot en met C. Noteer per toestel de fabrikant, productreeks, exacte typeaanduiding en het bestel- of modelnummer.',
            'Bepaal welk soort beveiliging het is, bijvoorbeeld installatieautomaat, smeltveiligheid, differentieel of gecombineerde differentieelautomaat. Beschrijf de hoofdtaak.',
            'Schrijf alle zichtbare elektrische gegevens over: nominale spanning, nominale stroom In, aantal polen en frequentie, voor zover vermeld.',
            'Zoek bij overstroombeveiligingen de uitschakelcurve of karakteristiek op (bijvoorbeeld B, C of D) en leg uit wat die aangeeft. Noteer ook de uitschakel- of tijd-stroomgegevens uit de datasheet.',
            'Heeft het toestel geen B/C/D-curve, zoals een gewone differentieel? Noteer dat als niet van toepassing en vermeld in plaats daarvan het differentieeltype, IΔn en de relevante aanspreekgegevens.',
            'Noteer het kortsluitafschakelvermogen (zoals Icn of Icu), de kortsluitvastheid en eventuele vereiste voorbeveiliging, als de fabrikant die vermeldt.',
            'Zoek bij differentiëlen of gecombineerde toestellen het type (AC, A, F of B indien vermeld), de aanspreekstroom en eventuele markering zoals 3000 A of 22,5 kA²s op.',
            'Teken het toestelsymbool of het aansluitschema over. Benoem de klemmen en geef aan welke aanduidingen de fabrikant geeft voor voeding en afgaande zijde.',
            'Zoek de officiële datasheet op met het exacte modelnummer. Noteer de titel, fabrikant, relevante pagina of tabel en de URL of vindplaats.',
            'Leg per toestel uit tegen welk risico het beschermt én wat het niet beschermt. Gebruik de module en fabrikantgegevens; noem geen beveiligingsfunctie die niet in de documentatie staat.',
            'Beschrijf waar zo’n toestel in een installatie kan voorkomen en met welke andere beveiliging het moet samenwerken. Baseer dit op de module en documentatie; ontwerp geen echte installatie.',
            'Vergelijk alle drie toestellen in één tabel. Bespreek minstens twee duidelijke verschillen en licht één toestel kort mondeling toe aan de klas.'
          ],
          result:'Drie toestelkaarten, een vergelijkingstabel en bronverwijzingen naar de officiële fabrikantdocumentatie, aangevuld met een korte klassikale toelichting. Uitschakelcurves worden opgenomen waar ze van toepassing zijn.',
          paperOnly:true
        },
      ]
    },
    'magnetisme.html': {
      id: 'M12', title: 'Magnetisme',
      lead: 'Gebruik de interactieve proeven en begrippen uit de module. Noteer bij berekeningen steeds de richting en eenheid.',
      tasks: [
        {type:'Tekenen',title:'Teken het veld van een staafmagneet',prompt:'Teken met de hand op papier een staafmagneet met noord- en zuidpool. Teken enkele veldlijnen en geef met pijlen de richting buiten de magneet aan. Leg uit waarom veldlijnen elkaar niet kruisen.',result:'Een met de hand op papier gemaakte, gelabelde tekening met een korte uitleg.',paperOnly:true},
        {type:'Rekenen',title:'Bereken een magnetische flux',prompt:'Werk de berekening met de hand op papier uit. Een homogeen magnetisch veld heeft B = 0,50 T en gaat loodrecht door een oppervlak A = 0,020 m². Bereken de flux met Φ = B × A en noteer de eenheid.',result:'Een met de hand uitgewerkte berekening: Φ = 0,010 Wb, met formule en eenheden.',paperOnly:true},
        {type:'Vergelijken',title:'Vergelijk weekijzer en staal',prompt:'Vergelijk weekijzer en staal op basis van hoe gemakkelijk ze magnetiseren en hoe sterk ze magnetisch blijven nadat het veld verdwijnt. Koppel elk materiaal aan een passende toepassing.',result:'Een vergelijkingstabel met twee materiaaleigenschappen en toepassingen.'},
        {
          type:'Tekenen · vergelijken',
          title:'Teken het veld bij twee andere magneetvormen',
          prompt:'Gebruik de tekenvoorbeelden in M12. Je werkt vooral met papier en pijlen; je hoeft geen formules te gebruiken. Vergelijk een hoefijzermagneet en een ringmagneet met de staafmagneet die je al tekende.',
          assignmentSteps:[
            'Teken een hoefijzermagneet. Zet N en Z bij de juiste uiteinden en teken enkele veldlijnen door de opening.',
            'Teken een ringmagneet zoals in de module: N boven en Z onder. Laat in je schets zien hoe de lijnen door de opening en rond de buitenkant lopen.',
            'Zet pijlen op de lijnen: buiten de magneet lopen ze van N naar Z en door het magneetmateriaal terug van Z naar N. Maak de lijnen gesloten, laat ze niet kruisen en teken ze dichter bij de polen dichter bij elkaar.',
            'Neem ook een kleine staafmagneet over uit het lesonderdeel. Duid daarop de poolas en de neutrale lijn aan; gebruik de uitleg en de 90°-hoek uit de module.',
            'Vergelijk de hoefijzer-, ring- en staafmagneet in twee of drie zinnen. Waar staan de veldlijnen dicht bij elkaar? Leg uit dat hun dichtheid een beeld van de veldsterkte geeft, maar dat het aantal getekende lijnen geen meting is.'
          ],
          result:'Twee duidelijke tekeningen van de hoefijzer- en ringmagneet, één kleine gelabelde staafmagneet en een korte vergelijking. Gebruik kleur of pijlen zodat de veldrichting goed te volgen is.',
          paperOnly:true
        },
        {
          type:'Proefverslag · magnetisme',
          title:'Wat gebeurt er met nietjes bij een magneet?',
          prompt:'Onderzoek de lesproef met stalen nietjes via het interactieve model in M12. Gebruik een echte magneet en nietjes alleen als de leerkracht de proef begeleidt. Het resultaat kan per nietje verschillen: de ketting blijft niet altijd hangen.',
          assignmentSteps:[
            'Voorspel eerst wat er gebeurt vóór de magneet erbij komt, wanneer de magneet een nietje raakt en nadat de magneet wordt weggehaald.',
            'Doorloop de drie stappen van het model: voor de proef, magneet erbij en magneet weg. Noteer per stap wat je ziet en of een nietje een volgend nietje kan aantrekken.',
            'Maak drie kleine schetsen bij je waarnemingen. Duid de magneet en de nietjes aan en gebruik pijlen waar dat helpt.',
            'Zoek in M12 de woorden magnetische inductie en remanent magnetisme op. Schrijf bij elk woord één korte uitleg in je eigen woorden.',
            'Schrijf een korte conclusie: hoe kan het nietje magnetisch worden, en wat kan er gebeuren nadat de magneet weg is? Vermeld ook waarom een echte proef niet altijd hetzelfde resultaat geeft.'
          ],
          result:'Een kort proefverslag op één blad met je voorspelling, een waarnemingstabel voor de drie stappen, drie schetsen en een conclusie in eigen woorden.',
          paperOnly:true
        }
      ]
    },
    'elektromagnetisme.html': {
      id: 'M13', title: 'Elektromagnetisme',
      lead: 'Gebruik de modellen en rekenvoorbeelden uit de module. Beschrijf duidelijk wat stroom, windingen en de magnetische kring doen.',
      tasks: [
        {type:'Veldrichting',title:'Bepaal de richting van het spoelveld',prompt:'Teken een spoel met aangegeven stroomrichting. Gebruik de rechterhandregel om de noord- en zuidkant te bepalen en schets de veldlijnen.',result:'Een spoeltekening met stroomrichting, polen en veldlijnen.'},
        {type:'Rekenen',title:'Bereken de magnetomotorische kracht',prompt:'Een spoel heeft 400 windingen en voert 0,25 A. Bereken de magnetomotorische kracht met MMK = N × I. Noteer de eenheid en wat de uitkomst betekent.',result:'MMK = 100 A·windingen (ampèrewindingen), met formule.'},
        {type:'Toepassen',title:'Beschrijf een relais',prompt:'Maak een toestandsbeschrijving van een relais wanneer de spoel niet en wel bekrachtigd is. Noteer wat er met één NO-contact en één NC-contact gebeurt.',result:'Een tweerijige tabel: spoel uit/aan en contact open/gesloten.'}
      ]
    },
    'elektrodynamica.html': {
      id: 'M14', title: 'Elektrodynamische krachten',
      lead: 'Gebruik de linkerhandregel en de motorsimulatie. Teken de richtingen eerst; reken daarna met de juiste grootheden en eenheden.',
      tasks: [
        {type:'Richting bepalen',title:'Pas de linkerhandregel toe',prompt:'Teken een geleider tussen noord- en zuidpool en geef zowel de veldrichting als de conventionele stroomrichting aan. Bepaal met de linkerhandregel de richting van de kracht.',result:'Een tekening met B, I en F duidelijk aangeduid.'},
        {type:'Rekenen',title:'Bereken de kracht op een geleider',prompt:'Een geleider met lengte 0,50 m staat loodrecht op een veld van 0,20 T en voert 3,0 A. Bereken F = B × I × l.',result:'F = 0,30 N, met formule, invulling en eenheid.'},
        {type:'Uitleggen',title:'Leg de rol van de collector uit',prompt:'Beschrijf hoe de stroomrichting in een draaiende winding moet veranderen om de draairichting van het koppel te behouden. Koppel je uitleg aan de collector en borstels uit de les.',result:'Een korte uitleg met een eenvoudige schets van twee rotorstanden.'},
        {
          type:'Simuleren · onderzoeken',
          title:'Test wat de kracht verandert',
          prompt:'Gebruik de schommelproef in onderdeel 02, “Kracht op een stroomvoerende geleider”, en de krachtsimulatie in onderdeel 04, “Hoe groot is de kracht?” van M14. Verander telkens maar één instelling en noteer wat je ziet. Dit is een digitale proef: sluit geen echte schakeling aan.',
          image:{src:'assets/elektrodynamica/m14-4-voorbeeld-schetsen.svg',alt:'Twee voorbeeldschetsen tussen een noordpool boven en zuidpool onder. In beide wijst het veld naar beneden. Links gaat de stroom het blad in en wijst de kracht links; rechts is alleen de stroom omgekeerd en wijst de kracht rechts.',caption:'Voorbeeldschetsen: N boven Z betekent dat B omlaag wijst. Keer alleen de stroom om en de kracht keert van links naar rechts om.'},
          materials:['Onderdeel 02 · Kracht op een stroomvoerende geleider (schommelproef)','Onderdeel 04 · Hoe groot is de kracht? (krachtsimulatie)','Papier voor een eenvoudige waarnemingstabel en schetsen'],
          templatesHeading:'VOORBEELD · WAARNEMINGSTABEL',
          templatesIntro:'De eerste rij toont hoe je een waarneming noteert. Vul de overige rijen aan na de simulaties. ⊗ = stroom van je af; ⊙ = stroom naar je toe.',
          templates:[
            {
              title:'Voorbeeld en invultabel',
              columns:['Situatie','Wat stel je in?','Waarneming / richting F','Kracht'],
              rows:[
                ['Voorbeeld · beginsituatie','N boven, Z onder; B ↓; I van je af (⊗)','F naar links (←)','Beginkracht'],
                ['Schakelaar open','I = 0; B aanwezig','…','…'],
                ['Stroom omgekeerd','B ↓; I naar je toe (⊙)','…','…'],
                ['Magneet omgekeerd','B ↑; I van je af (⊗)','…','…'],
                ['Stroom én magneet omgekeerd','B ↑; I naar je toe (⊙)','…','…'],
                ['B, I of l verhoogd','Verhoog één waarde','…','…'],
                ['Geen magneetveld of geen stroom','B = 0 of I = 0','…','…']
              ]
            }
          ],
          assignmentSteps:[
            'Start de schommelproef met de schakelaar open. Noteer of de geleider beweegt. Sluit daarna de schakelaar en noteer de richting van de kracht.',
            'Keer alleen de stroom om. Noteer wat er met de krachtzin gebeurt. Zet de stroom terug en draai daarna alleen de magneet om. Noteer opnieuw.',
            'Keer nu zowel de stroom als de magneet om. Vergelijk de krachtzin met de beginsituatie. Noteer ook wat er gebeurt wanneer de stroom uitstaat of het magneetveld ontbreekt.',
            'Open de simulatie voor de grootte van de kracht. Verander B, I en de lengte l elk apart. Noteer wat er met de krachtpijl gebeurt wanneer je één waarde verhoogt of verlaagt.',
            'Gebruik de voorbeeldtabel hieronder als model en vul alle overige rijen aan met je eigen waarnemingen. Schrijf eronder wanneer er geen kracht is, wanneer de kracht omkeert en wat de kracht groter maakt.',
            'Gebruik de voorbeeldschetsen als startpunt en maak zelf twee eenvoudige schetsen op papier: de beginsituatie en één situatie waarin je de stroom of de magneet omkeert. Duid B, I en F aan.'
          ],
          result:'Een waarnemingstabel met minstens vijf situaties, twee kleine schetsen en een korte samenvatting van wat stroom, magneetveld en geleiderlengte met de kracht doen.',
          paperOnly:true
        },
        {
          type:'Simuleren · motorwerking',
          title:'Volg de winding en de collector',
          prompt:'Gebruik de 3D-winding in onderdeel 05, “Van geleider naar winding”, en de collectorsimulatie in onderdeel 06, “De collector in werking”. Voor de vergelijking van één en meerdere windingen kijk je ook in onderdeel 09, “Oefenen & verklaren”. Kijk eerst wat er gebeurt zonder collector en vergelijk dat daarna met de werking mét collector. Teken de stroom en krachten; lange formules zijn niet nodig.',
          materials:['Onderdeel 05 · Van geleider naar winding (3D-winding)','Onderdeel 06 · De collector in werking (collectorsimulatie)','Onderdeel 09 · Oefenen & verklaren (simulatie met meerdere windingen)','Papier en kleurpotloden of twee kleuren pennen'],
          assignmentSteps:[
            'Laat de winding draaien met de collector uit. Noteer wat er gebeurt wanneer ze voorbij de neutrale stand komt.',
            'Zet de collector aan en doorloop de posities vóór en na de neutrale stand. Let op de lamellen, borstels en stroomrichting in de zijden A en B.',
            'Teken de winding net vóór en net na de neutrale stand. Duid N en Z, de veldrichting B, stroomrichtingen ⊙ en ⊗ en de krachten F aan.',
            'Vergelijk je twee tekeningen. Leg in twee of drie zinnen uit wat de collector met de stroom doet en waarom de winding daardoor verder in dezelfde draairichting blijft draaien.',
            'Open de simulatie met meerdere windingen. Vergelijk één winding met vier of meer windingen: wanneer loopt de motor volgens het model gelijkmatiger? Noteer één waarneming.'
          ],
          result:'Twee gelabelde tekeningen van de winding vóór en na de neutrale stand, plus een korte uitleg van de collector en één vergelijking van het koppel bij weinig en meerdere windingen.',
          paperOnly:true
        },
        {
          type:'Herkennen · veilig toepassen',
          title:'Maak een motoronderdelen- en veiligheidskaart',
          prompt:'Gebruik de interactieve onderdelenweergave in onderdeel 08, “Onderdelen van de motor”. De uitleg over de universele motor en de toepassingen vind je in onderdeel 07, “De universele motor”; de veiligheidsinformatie staat in onderdeel 10, “Toepassingen & veiligheid”. Je hoeft geen echte motor of handmachine open te maken, aan te sluiten of te testen. Werk met de digitale tekening en de les.',
          materials:['Onderdeel 08 · Onderdelen van de motor (interactieve explosietekening)','Onderdeel 07 · De universele motor (werking en toepassingen)','Onderdeel 10 · Toepassingen & veiligheid','Papier voor een gelabelde tekening, tabel en veiligheidskaart'], 
          motorDiagram:true,
          assignmentSteps:[
            'Gebruik de interactieve explosietekening boven deze opdracht. Klik op de onderdelen of op de cijfers 1–8 in de legenda om ze te herkennen. Teken eerst de buitenvorm, as, stator en rotor; neem daarna de nummers en namen over. Kleuren en schaduwen hoef je niet na te tekenen.',
            'Beschrijf alle acht onderdelen op de tekening. Schrijf bij elk onderdeel in één korte zin wat het doet: stator met veldspoelen, rotor (anker), collector, koolborstels, gelamelleerde kern, as en lagers, ventilator en lagerschilden.',
            'Teken met pijlen de eenvoudige stroomweg uit de les: bron → veldspoel → borstel en anker → veldspoel → terug naar de bron.',
            'Kies één toepassing uit de module, zoals een boormachine, stofzuiger, keukenmixer of slijpmachine. Noteer twee eigenschappen van de universele motor die bij zo’n toepassing passen.',
            'Maak een korte veiligheidschecklist: waarom laat je een seriemotor niet onbelast draaien tenzij de fabrikant dat toelaat? Wat doe je wanneer een motor overbelast raakt, warm wordt of de motorbeveiliging uitschakelt? Onderzoek de oorzaak voordat je opnieuw inschakelt en overbrug nooit een beveiliging.',
            'Voeg een stopregel toe: werk aan aansluitingen of onderhoud alleen spanningsloos en volgens de instructies; let ook op draaiende delen.'
          ],
          result:'Een gelabelde motoronderdelentekening, een tabel met de functie van alle acht onderdelen, één getekende stroomweg en een korte veiligheidskaart voor de gekozen toepassing.',
          paperOnly:true
        }
      ]
    },
    'multimeter.html': {
      id: 'M15', revision: 'm15-virtueel-meetpracticum-rapport-v1', title: 'Meten met de multimeter',
      lead: 'Werk één uitgebreid virtueel meetpracticum af. Meet verschillende grootheden, vul per proef de rapporttabel in en controleer je meetmethode en veiligheid.',
      tasks: [
        {type:'Virtueel meetpracticum',title:'Meet, noteer en verklaar',prompt:'Doorloop de acht interactieve meetstations. Stel de virtuele meter zelf in, noteer per proef je voorspelling en meetresultaat en lever één volledig meetrapport in.',result:'Een ingevuld en afdrukbaar meetrapport met meetinstellingen, meetpunten, kringtoestand, aflezingen mét eenheid en verklaringen. Markeer de stations als uitgevoerd en rond de veiligheidscontrole af.',multimeterAssignment:true,hideWork:true}
      ]
    },

    'motorschakelingen.html': {
      id: 'M16', revision: 'm16-motorplaat-klemmen-foutzoeken-v2', title: 'Motorschakelingen',
      lead: 'Werk de opdrachten op papier of digitaal uit met de motorplaat, klemmenbordtekening en schema’s uit de module. Een echte schakeling bouwen, meten, resetten of testen mag uitsluitend volgens de schoolprocedure en onder begeleiding.',
      tasks: [
        {type:'Componenten & stroomwegen',title:'Maak een componentenkaart van een starter',prompt:'Kies een schema uit de module en maak twee afzonderlijke markeringen: (1) de vermogenskring van L1/L2/L3 naar M1 en PE en (2) de stuurkring tot K1 A1–A2. Noteer de functie van Q1, K1, F2, K2, S0, S1 en S2 waar die in het gekozen blad voorkomen. Leg expliciet uit waarom een motorbeveiligingsschakelaar en een afzonderlijk thermisch overbelastingsrelais niet hetzelfde toestel zijn. Vermeld de NO-/NC-status van de relevante hulpcontacten en de contactnummers die je op de tekening ziet.',result:'Een geannoteerd schema en componententabel met stroomweg, referentie, functie en relevante klemnummers.'},
        {type:'Motorplaat & verbinding',title:'Vergelijk twee motorplaten op een 400 V-net',prompt:'Gebruik de illustratieve platen uit het onderdeel “Typeplaat & ster-driehoek”. Motor A: 230/400 V Δ/Y. Motor B: 400/690 V Δ/Y. Leg per motor uit welke verbinding voor normaal bedrijf bij 400 V past en of Y/Δ-start op dat net in principe mogelijk is. Bereken voor een 400 V lijnspanning de wikkelingsspanning in ster met 400/√3. Teken op een zes-klemmenbord met boven U1–V1–W1 en onder W2–U2–V2 de Y-verbinding en de drie Δ-bruggen. Noteer welke gegevens en voorwaarden je vóór een echte keuze nog bij de motor en starter moet controleren.',result:'Een vergelijkingstabel met de berekening, twee gelabelde aansluittekeningen en een korte uitleg van de zes-bereikbare-uiteinden-, last- en vergrendelingsvoorwaarden. Alle opgegeven waarden zijn lesvoorbeelden, geen productselectie.'},
        {type:'Foutzoeken & veiligheid',title:'Bouw een schema-gebaseerde foutzoekboom',prompt:'Kies één symptoom: K1 trekt niet aan; K1 valt af nadat START wordt losgelaten; F2 tript; of K3 trekt na de sterfase niet aan. Maak een veilige foutzoekboom met de betrokken stroomweg en referenties (bijvoorbeeld F1, S0, S1, S2, K1 13–14, F2 95–96, K2 67–68, K4-NC en K3 A1–A2). Beschrijf alleen welke schema-analyse of door de leerkracht toegelaten controle je zou voorstellen. Overbrug geen contact, reset niet herhaaldelijk en voer zelf geen echte meting uit.',result:'Een foutzoekboom met symptoom, hypothesen, schema-contacten om met de leerkracht te bespreken en een expliciete veiligheidsgrens.'}
      ]
    },
    'elektromotoren.html': {
      id: 'M31', revision: 'm31-elektromotoren-opbouw-slip-bldc-v1', title: 'Elektromotoren: opbouw, soorten en werking',
      lead: 'Werk de opdrachten met de interactieve modellen en de fictieve typeplaat uit. Gebruik de uitkomsten als voorbereiding op de les; ze zijn geen aansluit-, onderhouds- of meetinstructie voor een echte motor.',
      tasks: [
        {type:'Herkennen & verklaren',title:'Maak een motorherkenningskaart',prompt:'Gebruik de motorwerkplaats en de motorvergelijker in Module 31. Kies drie verschillende motortypen. Noteer per type de voedingsbron, rotor-/statorconstructie, werkingsprincipe en wijze van commutatie. Voeg één eigenschap toe waarmee je het type van een ander onderscheidt.',result:'Een vergelijkingstabel met voeding, constructie, werkingsprincipe, commutatie en een herkenningskenmerk voor drie motortypen.'},
        {type:'Rekenen · synchrone snelheid & slip',title:'Bereken toerental en slip',prompt:'Opgave A: een vierpolige inductiemotor krijgt 50 Hz en draait 1420 min⁻¹. Bereken nₛ met nₛ = 120 f/P en bereken daarna de slip s = (nₛ − nᵣ)/nₛ als percentage. Opgave B: een zespolige motor krijgt 50 Hz en draait 960 min⁻¹. Bereken opnieuw nₛ en s. Schrijf bij P expliciet dat dit het totale aantal polen is en gebruik min⁻¹ voor toerental.',result:'A: nₛ = 1500 min⁻¹; s = 5,33%. B: nₛ = 1000 min⁻¹; s = 4,00%. Toon formule, invulling, verhouding en procent.'},
        {type:'Typeplaat & motorschakelingen',title:'Bereid de analyse van een motorschakeling voor',prompt:'Gebruik de fictieve typeplaat in Hoofdstuk 10. Maak een lijst van de gegevens die je uit de plaat kunt lezen (voeding/fasen, spanningen en Δ/Y-markering, frequentie, P₂, nominale stroom, nₙ, cos φ en IP-code). Noteer welke gegevens je nog nodig hebt om samen met de leerkracht een passend schema, starter, beveiliging of regelaar te bespreken. Verbind je antwoord met M16 · Motorschakelingen. Leid uit de fictieve plaat geen echte aansluiting of toestelkeuze af en voer geen bedrading, meting of test uit.',result:'Een geannoteerde gegevenslijst en een korte toelichting hoe typeplaat, motorsoort, starter en beveiliging samen moeten worden beoordeeld. Bespreek echte opstellingen uitsluitend volgens de schoolprocedure en onder begeleiding.'}
      ]
    },
    'sensoren.html': {
      id: 'M17', title: 'Sensoren',
      lead: 'Kies sensoren op basis van het object, de afstand en de omgeving. Controleer altijd het typeplaatje en de fabrikantgegevens.',
      tasks: [
        {type:'Kiezen',title:'Kies een sensor voor elk object',prompt:'Kies voor een metalen onderdeel, een kunststof voorwerp en een transparant voorwerp telkens een passend sensortype uit de module. Motiveer je keuze en benoem één mogelijke beperking.',result:'Een tabel met object, sensortype, reden en beperking.'},
        {type:'Aansluiten',title:'Vergelijk PNP en NPN',prompt:'Teken een principeschema met een sensoruitgang naar een PLC-ingang. Vergelijk hoe PNP en NPN de ingang schakelen en controleer de voedings- en uitgangsgegevens in een sensorfiche.',result:'Twee gelabelde schema’s met een korte vergelijking. Gebruik geen echte aansluiting zonder begeleiding.'},
        {type:'Afstellen',title:'Maak een testplan voor een naderingssensor',prompt:'Beschrijf hoe je een sensor op een oefenopstelling zou uitlijnen en testen. Neem detectieafstand, statusindicatie, montage en mogelijke invloed van de omgeving mee.',result:'Een testplan met minimaal vijf controlepunten.'}
      ]
    },
    'meterkast.html': {
      id: 'M18', title: 'Digitale meterkast',
      lead: 'Werk met de schema’s en richtlijnen uit de module. De aansluiting en verzegelde meetinrichting zijn geen leerlingenoefening; volg de voorschriften van de distributiebeheerder.',
      tasks: [
        {type:'Herkennen',title:'Label de onderdelen van de meterkast',prompt:'Duid op de oefentekening de voedingskabel, aansluitscheider, digitale meter, communicatiepoort en aardingsaansluiting aan. Noteer welke partij elk onderdeel beheert volgens de les.',result:'Een gelabelde tekening met functie en verantwoordelijke partij.'},
        {type:'Schema',title:'Teken de basisopstelling',prompt:'Maak een principeschema van de basisopstelling uit de module. Volg de voorgeschreven volgorde en noteer waar je de actuele gegevens van de distributiebeheerder moet controleren.',result:'Een schema met componentnamen en bronvermelding van de gebruikte richtlijn.'},
        {type:'Controleren',title:'Beoordeel een plaatsingsplan',prompt:'Gebruik de checklist uit de module om een voorbeeldplan te beoordelen op bereikbaarheid, vrije ruimte, opstellingsplaats en benodigde documentatie. Noteer elk punt dat nog door een bevoegde persoon of beheerder bevestigd moet worden.',result:'Een ingevulde checklist met goedgekeurde punten en open vragen.'}
      ]
    },
    'hernieuwbaar.html': {
      id: 'M19', title: 'Hernieuwbare energie',
      lead: 'Maak eenvoudige functionele schema’s en verklaringen. Gebruik ze niet als aansluitschema of als toestemming om aan een echte installatie te werken.',
      tasks: [
        {type:'Blokschema',title:'Teken de energieroute van een woning',prompt:'Teken een eenvoudig blokschema met zon, windturbine, woning, thuisbatterij, laadpaal met elektrische auto en het elektriciteitsnet. Zet bij elk onderdeel de functie: opwekken, omzetten, bewaren of gebruiken. Laat met pijlen een mogelijke energieroute zien; noteer dat de echte route per installatie kan verschillen.',result:'Een blokschema met minstens zes onderdelen en gelabelde functies. Geen bedrading of aansluitwaarden.'},
        {type:'Uitleg',title:'Leg uit wat een generator doet',prompt:'Schrijf drie of vier korte zinnen die de route wind → wieken/rotor → generator → elektrische energie uitleggen. Beschrijf ook het eenvoudige basisidee van een magneet en spoel: relatieve beweging kan een spanning opwekken. Je hoeft geen formules te gebruiken.',result:'Een korte uitleg waarin beweging de generator aandrijft en de generator elektrische energie opwekt.'},
        {type:'Toepassen',title:'Vergelijk middag en avond',prompt:'Vergelijk een zonnige middag met een avond waarop de woning energie gebruikt. Beschrijf wat zonnepanelen kunnen doen, hoe een thuisbatterij kan helpen en wat de laadpaal doet wanneer de auto is aangesloten. Vermijd vaste voorrangsregels: die hangen af van de toestellen en instellingen. Noem ook waarom beveiliging en deskundige begeleiding belangrijk zijn.',result:'Een korte vergelijking met de functies van PV, batterij en laadpaal plus één veiligheidsgrens.'}
      ]
    },
    'pneumatica.html': {
      id: 'M20', title: 'Elektro-pneumatica',
      lead: 'Gebruik de Festo-stijl symbolen en de oefenbundel. Volg de klasafspraken en laat perslucht- en machineopstellingen alleen onder begeleiding bedienen.',
      tasks: [
        {type:'Herkennen',title:'Koppel component aan functie',prompt:'Kies een cilinder, een richtingsventiel, een elektrische spoel en een positiesensor uit de module. Noteer per component het symbool, de functie en de relevante aansluit- of positienummers.',result:'Een tabel met vier componenten en hun functie.'},
        {type:'Schema lezen',title:'Volg een elektropneumatische beweging',prompt:'Kies een schema uit de Festo-oefeningen. Volg het elektrische signaal naar de spoel en daarna de persluchtweg naar de cilinder. Beschrijf wat de eindpositiesensor doet.',result:'Een gemarkeerd schema met een beschrijving van signaal, ventiel en cilinder.'},
        {type:'Oefenen',title:'Werk een cilindersequentie uit',prompt:'Werk op papier of in de digitale oefenomgeving een eenvoudige sequentie A+ → B+ → B− → A− uit. Noteer welke positiesensoren de volgende stap vrijgeven en controleer de volgorde met de oefenoplossing.',result:'Een sequentietabel of stappenplan. Bedien echte perslucht alleen met toestemming en toezicht.'}
      ]
    },
    'kastgenerator.html': {
      id: 'M21', title: 'Kastgenerator · de verdeelkast',
      lead: 'Gebruik de kastgenerator als oefenmodel en de meegegeven gegevens. Definitieve componentkeuze en dimensionering moeten altijd aan de actuele regels en begeleiding worden getoetst.',
      tasks: [
        {type:'Indelen',title:'Maak een overzichtelijke kastindeling',prompt:'Gebruik de oefengegevens om de componenten in de kastgenerator te rangschikken. Groepeer de toestellen logisch per kring en houd ruimte voor herkenbare labels en een nette bedrading.',result:'Een opgeslagen of afgebeelde kastindeling met kringlabels.'},
        {type:'Motiveren',title:'Leg de beveiligingskeuzes uit',prompt:'Kies in de oefening differentieelschakelaars en automaten op basis van de opgegeven lesfiche. Motiveer de functie van elk toestel en noteer welke gegevens je nodig hebt voordat je een echte waarde zou bepalen.',result:'Een componentenlijst met functie en benodigde ontwerpgegevens.'},
        {type:'Documenteren',title:'Maak een schema en materiaallijst',prompt:'Genereer vanuit je kastindeling een eendraadschema en materiaallijst. Controleer of elk circuit, beveiligingstoestel en label overeenkomt met de oefengegevens.',result:'Een gecontroleerd schema en een materiaallijst, met open punten voor de leerkracht.'}
      ]
    },
    'vca.html': {
      id: 'M22', title: 'Veiligheid · VCA',
      lead: 'Gebruik de risico’s, maatregelenhiërarchie, pictogrammen en PBM uit deze module. Noteer steeds waarom je een maatregel kiest.',
      tasks: [
        {type:'Risicoanalyse',title:'Maak een korte LMRA',prompt:'Neem een werksituatie uit een ontdek-lab. Benoem minstens drie gevaren, wie eraan blootgesteld kan worden en wat er mis kan gaan.',result:'Een overzicht met gevaar, risico en betrokken personen.'},
        {type:'Maatregelen',title:'Pas de maatregelenhiërarchie toe',prompt:'Kies één risico uit je LMRA. Zoek achtereenvolgens een maatregel aan de bron, een collectieve maatregel, een organisatorische maatregel en passende PBM. Leg uit waarom PBM niet automatisch de eerste oplossing is.',result:'Vier maatregelen in volgorde van voorkeur, met motivatie.'},
        {type:'Pictogrammen & PBM',title:'Maak een veiligheidskaart',prompt:'Kies drie gevarenpictogrammen of werfsituaties. Koppel elk aan een passende preventieve actie en het PBM dat eventueel aanvullend nodig is.',result:'Een veiligheidskaart met drie combinaties van gevaar, actie en PBM.'}
      ]
    },
    'kappen-slijpen.html': {
      id: 'M23', title: 'Kappen & slijpen',
      lead: 'Werk deze opdrachten als risicoanalyse of in een goedgekeurde oefenomgeving uit. Gebruik de veiligheidsfiche en volg altijd de instructies van de leerkracht.',
      tasks: [
        {type:'Risicoanalyse',title:'Bereid een sleufopdracht voor',prompt:'Stel je voor dat je een sleuf voor een leiding moet plannen. Noteer eerst welke informatie je nodig hebt over verborgen leidingen, materiaal, stof, lawaai, omgeving en afscherming.',result:'Een voorbereidingschecklist met risico’s en te controleren informatie.'},
        {type:'Veilig werken',title:'Zet de werkstappen op volgorde',prompt:'Maak op basis van de veiligheidsfiche een volgorde voor de voorbereiding, controle van machine en schijf, afscherming, stofbeheersing, persoonlijke bescherming en opruiming. Neem een stopmoment op wanneer iets niet veilig is.',result:'Een genummerd werkplan dat je met de leerkracht bespreekt.'},
        {type:'Materiaalkeuze',title:'Controleer schijf en machine',prompt:'Gebruik de fabrikantgegevens uit de les om te bepalen welke informatie je vóór gebruik op schijf en machine moet vergelijken. Beschrijf ook wanneer je het materiaal onmiddellijk buiten gebruik stelt.',result:'Een controlelijst met minimaal vijf punten en drie stopcriteria.'}
      ]
    },
    'plc.html': {
      id: 'M24', revision: 'm24-logo-course-20261211-v1', title: 'PLC · Siemens LOGO!',
      lead: 'Maak de opdrachten met de lesinhoud en de ingebouwde simulators. Gebruik de oefeningen voor concepten en logica; sluit geen echte machine-uitgang aan zonder goedgekeurd ontwerp en bevoegde begeleiding.',
      tasks: [
        {type:'Toestel & I/O',title:'Maak een modelbewust I/O-plan',prompt:'Gebruik het LOGO!-toestel dat in de klas is afgesproken. Noteer het volledige typenummer en raadpleeg de bijbehorende handleiding. Maak daarna een abstract I/O-plan met I1 = START, I2 = STOP en Q1 = signaallamp. Noteer per signaal de logische betekenis en vermeld dat pinnummers en elektrische waarden uit de toestelhandleiding moeten komen.',result:'Een I/O-tabel met exact toesteltype, signaaladres, naam, logische functie en bronverwijzing naar de juiste handleiding. Dit is geen bedradingsschema.'},
        {type:'Logica',title:'Vertaal serie en parallel naar functieblokken',prompt:'Werk met de simulators of op papier. Teken twee voorwaarden in serie en vertaal ze naar EN; teken daarna twee parallelle voorwaarden en vertaal ze naar OF. Vul voor beide gevallen de vier regels van de waarheidstabel in en controleer minstens één rij in de interactieve poortsimulator.',result:'Twee gelabelde schema’s, twee waarheidstabellen en een korte uitleg van het verschil tussen EN en OF.'},
        {type:'Timer & geheugen',title:'Test TON, TOF en resetprioriteit',prompt:'Voer in de veilige simulator een TON- en een TOF-oefening uit. Noteer wanneer Q1 aan- en uitgaat. Test daarna het RS-blok met S, R en S+R tegelijk. Beschrijf wat resetprioriteit betekent en vergelijk de herstartdemo met retentie aan en uit.',result:'Een testtabel met invoer, tijdgedrag, Q-toestand, resultaat van gelijktijdig S/R en een korte toelichting over retentie.'}
      ]
    },
    'simurelay.html': {
      id: 'M25', title: 'Simurelay · de originele simulator',
      lead: 'Gebruik de officiële Simurelay-app voor deze opdrachten. De webpagina linkt alleen naar de ongewijzigde app van Mordia Studio; de simulatie draait buiten TSmartLabs.',
      tasks: [
        {type:'Verkennen',title:'Herken de basissymbolen',prompt:'Open Simurelay en zoek een voedingsbron, drukknop, relaisspoel en NO- en NC-contact. Noteer hoe de app elk onderdeel afbeeldt en waarvoor het wordt gebruikt.',result:'Een symbolenlijst met vijf onderdelen en hun functie.'},
        {type:'Simuleren',title:'Bouw en test een start-stopkring',prompt:'Maak in de simulator een eenvoudige start-stopsturing met zelfhoud. Test de rusttoestand, START indrukken, START loslaten en STOP indrukken. Volg de veiligheids- en spanningskeuze uit de les.',result:'Een schema of screenshot plus een toestandtabel voor de vier situaties.'},
        {type:'Uitbreiden',title:'Voeg signalisatie toe',prompt:'Breid je oefenkring in Simurelay uit met een bedrijfslamp die de bekrachtigde toestand aangeeft. Test wanneer de lamp aan en uit is en leg uit welk contact je daarvoor gebruikt.',result:'Een tweede simulatieschema met een korte beschrijving van de lampwerking.'}
      ]
    },
    'eduvolt-designer.html': {
      id: 'M30', revision: 'm30-eduvolt-designer-tasks-v1', title: 'EduVolt Designer',
      lead: 'Gebruik de officiële app met een oefenproject dat je leerkracht aanwijst. Een simulatie is geen echt aansluitschema.',
      tasks: [
        {type:'Verkennen',title:'Zoek onderdelen in de app',prompt:'Open een oefenproject. Zoek een drukknop, contactor en motor. Wat doet elk onderdeel?',result:'Noem de drie onderdelen en hun functie.'},
        {type:'Simuleren',title:'Volg een start-stopkring',prompt:'Open het start-stopvoorbeeld. Noteer wat er gebeurt bij START, loslaten en STOP.',result:'Een korte beschrijving van de drie stappen.'},
        {type:'Controleren',title:'Bekijk de modelreactie',prompt:'Bekijk een voorbeeld dat je leerkracht aanwijst. Noteer wat de simulatie laat zien en wat ze niet kan bewijzen.',result:'Eén waarneming en één beperking van de simulatie.'}
      ]
    },

    'elektrisch-dossier.html': {
      id: 'M26', revision: 'm26-project-huisinstallatie-20261211-v1', title: 'Project huisinstallatie',
      lead: 'Trikker is verplicht voor het situatieplan én het eendraadschema. Maak ook de verplichte Kastsimulator-oefening om de praktische kastopbouw waar te nemen en lever de Excel-bestellijst als schoolproduct in. De simulatoruitvoer en bestellijst horen niet bij het normale keuringsverslag van een echte installatie.',
      workflow: [
        'Lees de projectopdracht en TO DO-checklist; noteer wat je voor de schoolopdracht moet inleveren.',
        'Maak een ruimte- en punteninventaris en markeer onduidelijkheden.',
        'Maak in Trikker de woningondergrond; bouw het gekoppelde situatieplan verder af nadat de kringen in hetzelfde projectbestand zijn aangemaakt.',
        'Maak het eendraadschema in Trikker (verplicht), koppel de punten aan dezelfde kringen en maak de gevraagde papieren/EPLAN-versies. Doorloop ook de verplichte Kastsimulator-oefening om de praktische kastopbouw waar te nemen.',
        'Teken zeven basisschakelingen in EPLAN en op papier; telkens met één verbruiker.',
        'Maak de verplichte Excel-bestellijst voor de schoolopdracht, kruiscontroleer de documenten en print/bundel de schoolbundel. De simulatoruitvoer en bestellijst zijn geen vereiste onderdelen van het normale keuringsverslag.'
      ],
      safetyNote: 'M26 is een schoolse teken- en dossieropdracht. De aangeleverde projectvoeding is een oefengegeven, geen vaststelling van een echte aansluiting. Open, wijzig, meet of bedraad geen echte installatie; laat technische keuzes en officiële controle aan bevoegde personen.',
      teacherNotes: [
        'Gebruik p. 9–11 van de projectopdracht als ruimte-eisen. De algemene theorie op p. 2–6 bevat samenvattende technische claims; beoordeel die niet als actuele AREI-ontwerprichtlijn zonder controle.',
        'Laat leerlingen onduidelijkheden expliciet noteren (onder andere dimbare lampen woonkamer, halbedieningen, badkamerindeling en dimensionering). Beoordeel traceerbaarheid en consistentie; geef componentwaarden alleen volgens de actuele les- en AREI-afspraken.',
        'PMG-links zijn aanvullend leesmateriaal en kunnen achter een viewer/account zitten. FOD/AREI en de leerkracht zijn leidend voor actuele regels.'
      ],
      tasks: [
        {
          type: 'Projectstart · eisenlijst', title: 'Maak de eisenlijst per ruimte',
          prompt: 'Gebruik de originele projectopdracht (vooral de ruimte-eisen op p. 9–11) en de TO DO-checklist. Maak eerst één register met alle ruimten, aantallen, functies en open vragen.',
          requirements: ['Neem alle gevraagde lichtpunten, bedieningen, contactdozen, vaste toestellen en PV mee.', 'Noteer de projectvoeding 3×400 V + N + PE als opdrachtgegeven, niet als meting van een echte woning.', 'Markeer onduidelijkheden en technische gegevens die de opdracht niet geeft.'],
          assignmentSteps: [
            'Open de projectopdracht en de aparte TO DO-checklist; zet alle gevraagde eindproducten op je eigen checklist.',
            'Maak een tabel per ruimte: type punt, aantal, bedieningsplaatsen, bijzonderheden en voorlopig ID.',
            'Neem woonkamer, badkamer, tuin, hal, slaapkamers 1–3, garage, berging, bureau, keuken, kelder en PV op.',
            'Noteer open vragen, waaronder of de 4 dimbare woonkamerlampen binnen de 6 impuls-lampen vallen.',
            'Vraag vóór de definitieve tekeningen de ontbrekende ontwerpgegevens en beoordelingsafspraken aan de leerkracht.'
          ],
          result: 'Een volledige ruimte- en punteninventaris, een lijst met open vragen en een afgevinkte lijst van alle gevraagde eindproducten.',
          hideWork: true,
          references: [
            {label:'Project Huisinstallatie · originele opdrachtbrief (PDF)',href:'assets/m26/project-huisinstallatie.pdf?v=m26-project-brief-20261211-v1'},
            {label:'TO DO · originele inleverchecklist (PDF)',href:'assets/m26/to-do-opdracht.pdf?v=m26-project-brief-20261211-v1'},
            {label:'PMG · AREI en keuring (aanvullend)',href:'https://techschoolsolutions.pmg.be/nl/viewer/magazine/DTSbe0010C01/article/ETSbe2630W02_01',note:'De viewer kan aanmelding of toegang vereisen; geen vervanging van het actuele AREI.'}
          ]
        },
        {
          type: 'Grondplan · Trikker', title: 'Maak het grondplan en situatieplan',
          prompt: 'Trikker is verplicht. Maak de woningondergrond in één Trikker-projectbestand. Nadat je het eendraadschema in opdracht 3 hebt gemaakt, plaats je vanuit dezelfde kringen de gekoppelde symbolen op het situatieplan.',
          requirements: ['Een papieren tekening, losse afbeelding of ander tekenprogramma vervangt het Trikker-situatieplan niet.', 'Neem alle ruimte-eisen over en toon verdiepingen, ruimtenamen en een leesbare legenda.', 'Gebruik de kringletters en puntlabels die Trikker toont; controleer badkamerzones met de actuele AREI-regels en je leerkracht.'],
          assignmentSteps: [
            'Open of maak één Trikker-dossier en teken de bouwkundige basis: muren, ramen, deuren, trap en vaste inrichting.',
            'Gebruik pagina’s per verdieping; voeg ruimtenamen en titel toe en stel een passende schaal in of noteer “niet op schaal”.',
            'Maak eerst het eendraadschema in opdracht 3. Ga daarna terug naar het tabblad Situatieplan en plaats per kring de gekoppelde symbolen op de fysieke plek.',
            'Gebruik de Trikker-kringletters en labels; voeg een legenda toe. Teken geen verborgen kabelroute zonder informatie uit de opdracht.',
            'Controleer elk aantal en elke functie tegen je eisenlijst; bewaar het Trikker-project en maak de gevraagde nette papieren versie.'
          ],
          result: 'Een bouwkundige ondergrond en een volledig Trikker-situatieplan met de gekoppelde punten, labels, verdiepingen en legenda, plus de gevraagde papieren versie.',
          hideWork: true,
          references: [
            {label:'FOD · officiële grafische symbolen',href:'https://economie.fgov.be/sites/default/files/Files/Energy/Symboles-nl.pdf'},
            {label:'Trikker · officiële handleiding met screenshots',href:'https://www.trikker.be/handleiding'},
            {label:'Module 1 · Symbolen',href:'symbolen.html'},
            {label:'FOD · voorbeeld situatieplan',href:'https://economie.fgov.be/sites/default/files/Files/Energy/arei-situatieschema.pdf'},
            {label:'PMG · Installatieschema’s en documenten (aanvullend)',href:'https://techschoolsolutions.pmg.be/nl/viewer/magazine/DTSbe0010C01/article/ETSbe2630W02_02',note:'De viewer kan aanmelding of toegang vereisen; gebruik actuele officiële regels voor ontwerpkeuzes.'}
          ]
        },
        {
          type: 'Schema · verdeelbord · PV', title: 'Maak het eendraadschema en kastoverzicht',
          prompt: 'Trikker is verplicht voor het eendraadschema. Werk in hetzelfde projectbestand als je woningondergrond, gebruik Trikkers toevoegpunten en rond daarna het gekoppelde situatieplan af.',
          requirements: ['Trikker is de verplichte digitale bron; een EPLAN-tekening of papieren overschrijving vervangt het Trikker-eendraadschema niet.', 'De TO DO-lijst vraagt daarnaast papier en noemt ook EPLAN voor het eendraadschema.', 'Teken het kastoverzicht met dezelfde Trikker-kringletters en voeg PV alleen met bevestigde projectgegevens toe.', 'De Kastsimulator in Module 21 is een verplicht onderdeel van de M26-schoolopdracht om de praktische kastopbouw waar te nemen; de simulatoruitvoer is geen vereist onderdeel van een normaal keuringsverslag en vervangt geen officiële schema’s.'],
          assignmentSteps: [
            'Maak een kringregister met Trikker-kringletter, ruimten/verbruikers, bron van de keuze en nog te bevestigen gegevens.',
            'Teken in Trikker: kies Tekenen, selecteer een symbool uit de bibliotheek en klik op een passend oranje toevoegpunt. Trikker maakt de verbindingen en kringletters; verzin geen waarden.',
            'Ga in hetzelfde Trikker-dossier terug naar Situatieplan. Kies per kring het bijbehorende tabblad en plaats de gekoppelde symbolen op de juiste plek.',
            'Werk het Trikker-eendraadschema netjes over op papier en maak ook de EPLAN-versie die de TO DO-lijst voor jouw klas vraagt.',
            'Teken de verdeelkast met dezelfde kringverwijzingen. Voeg PV toe volgens de schoolgegevens en laat onbekende componentwaarden/beveiligingen open tot ze bevestigd zijn.',
            'Doorloop de verplichte Kastsimulator in Module 21 en observeer de praktische kastopbouw en indeling. De simulatoruitvoer is geen onderdeel van het normale keuringsverslag; volg de leerkracht voor eventueel aanvullend schoolbewijs.'
          ],
          result: 'Eén Trikker-project met eendraadschema en gekoppeld situatieplan, plus de gevraagde papieren/EPLAN-versies, kastoverzicht en PV-vermelding met open punten, en de verplichte Kastsimulator-oefening.',
          hideWork: true,
          references: [
            {label:'Trikker · officiële handleiding met screenshots',href:'https://www.trikker.be/handleiding'},
            {label:'Module 1 · Symbolen',href:'symbolen.html'},
            {label:'FOD · voorbeeld eendraadschema',href:'https://economie.fgov.be/sites/default/files/Files/Energy/arei-eendraadschema.pdf'},
            {label:'FOD · actuele AREI-Boeken 1, 2 en 3',href:'https://economie.fgov.be/nl/publicaties/algemeen-reglement-op-de'},
            {label:'FOD · huishoudelijke installaties en dossierstukken',href:'https://economie.fgov.be/nl/themas/energie/bronnen-en-dragers-van-energie/elektriciteit/veiligheid-en-controle-van/controle-van-huishoudelijke'},
            {label:'Condui · voorbeeld eendraadschema/situatieplan/bord (kijkvoorbeeld)',href:'https://condui.be/downloads/voorbeeld-eendraadschema-situatieschema.pdf',note:'Alleen visueel voorbeeld uit andere software; Trikker blijft verplicht. Kopieer geen technische waarden.'},
            {label:'Module 21 · verplichte Kastsimulator-oefening',href:'kastgenerator.html',note:'Verplicht voor M26 om de praktische kastopbouw waar te nemen; de simulatoruitvoer is niet vereist in het normale keuringsverslag.'}
          ]
        },
        {
          type: 'EPLAN · basisschakelingen', title: 'Teken de zeven basisschakelingen',
          prompt: 'Werk de zeven gevraagde stroombaanschema’s uit. Gebruik telkens één verbruiker en lever zowel een EPLAN-versie als een nette papieren versie in.',
          requirements: ['Enkelpolig, dubbelpolig, wissel, serie, kruis, impuls en dimmer.', 'Gebruik de symbolen, bladindeling en nummering die je leerkracht heeft opgegeven.', 'Dit is een tekenopdracht, geen instructie om een echte schakeling aan te sluiten.'],
          assignmentSteps: [
            'Maak een aparte, duidelijke tekening voor elk van de zeven schakelingen.',
            'Noteer bovenaan de bedoelde functie en toon telkens één verbruiker.',
            'Teken de schema’s digitaal in EPLAN en bewaar het bewerkbare projectbestand.',
            'Teken de zeven schema’s met lat en kleur over op papier volgens de klasafspraken.',
            'Vergelijk per schema functie, symbolen en aansluitlabels tussen papier en EPLAN; vraag feedback bij twijfel.'
          ],
          result: 'Zeven herkenbare basisschakelingen in EPLAN én op papier, telkens met één verbruiker en een korte functienaam.',
          hideWork: true,
          references: [
            {label:'FOD · officiële grafische symbolen',href:'https://economie.fgov.be/sites/default/files/Files/Energy/Symboles-nl.pdf'}
          ]
        },
        {
          type: 'Excel · eindbundel', title: 'Maak de bestellijst en lever je bundel in',
          prompt: 'Tel onderdelen vanuit je gecontroleerde plannen en schema’s. Bundel alle gevraagde bestanden en papieren bladen volgens de TO DO-checklist.',
          requirements: ['De Excel-bestellijst is verplicht voor de M26-schoolopdracht; ze is geen vereist onderdeel van het normale keuringsverslag van een echte installatie.', 'Neem realistische en terugvindbare prijzen op.', 'Toon bedragen exclusief btw, btw en inclusief btw.', 'Print en bundel alle schoolopdrachtproducten volgens de instructie van je leerkracht.'], 
          assignmentSteps: [
            'Maak een Excel-bestellijst met ID, omschrijving, aantal, stukprijs excl. btw, btw-percentage, totaal incl. btw, prijsbron en controledatum.',
            'Gebruik formules voor subtotaal en btw; controleer dat aantallen terug te vinden zijn op het plan, schema of kastoverzicht.',
            'Leg de eindbundel in deze volgorde: eisenlijst, grondplan/situatieplan, eendraadschema/kast, zeven basisschakelingen, bestellijst en controleblad.',
            'Controleer naam, klas, datum, projecttitel, revisie en leesbaarheid op elk blad; print en bind de bundel.',
            'De checklist vermeldt inleveren tijdens het eerste lesuur op 31 maart; bevestig het jaartal en de klasafspraak bij je leerkracht.'
          ],
          result: 'Een controleerbare, verplichte Excel-bestellijst voor de schoolopdracht en een volledige, afgedrukte en gebundelde projectmap met de gevraagde digitale bestanden. Dit is geen normaal keuringsverslag voor een echte installatie.',
          hideWork: true,
          references: [
            {label:'TO DO · originele inleverchecklist (PDF)',href:'assets/m26/to-do-opdracht.pdf?v=m26-project-brief-20261211-v1'},
            {label:'FOD · actuele AREI-Boeken 1, 2 en 3',href:'https://economie.fgov.be/nl/publicaties/algemeen-reglement-op-de'}
          ]
        }
      ]
    }
  };

  const page = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
  const module = MODULES[page];
  if (!module) return;

  const STORAGE_KEY = 'tsm-module-assignments-v1';
  let stored = {};
  try { stored = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}') || {}; }
  catch (_) { stored = {}; }

  function stateForModule() {
    const saved = stored[module.id] || {};
    const revisionMatches = !module.revision || saved.revision === module.revision;
    if (module.id === 'M26' && !revisionMatches && Object.keys(saved).length) {
      try {
        const archiveKey = 'tsm-module-assignments-M26-legacy-project-v1';
        if (!localStorage.getItem(archiveKey)) localStorage.setItem(archiveKey, JSON.stringify(saved));
      } catch (_) {}
    }
    const migrateM01Tasks = module.id === 'M01' && saved.revision === 'm01-paper-redraw-p1-7-v1';
    const migrateM07FromRevision3 = module.id === 'M07' && saved.revision === 'm07-opgave1-5-sinus-v3' && module.revision === 'm07-opgave1-7-sinus-v4';
    const migrateM07FromRevision2 = module.id === 'M07' && saved.revision === 'm07-opgave1-2-sinus-v2' && module.revision === 'm07-opgave1-7-sinus-v4';
    const migrateM07FromRevision1 = module.id === 'M07' && saved.revision === 'm07-opgave1-sinus-565v-9a-v1' && module.revision === 'm07-opgave1-7-sinus-v4';
    const preserveM07Task = index => migrateM07FromRevision3 ? index < 5 : migrateM07FromRevision2 ? index < 2 : migrateM07FromRevision1 && index === 0;
    return {
      done: module.tasks.map((_, index) => {
        if (revisionMatches) return Boolean(saved.done && saved.done[index]);
        // The former two paper tasks are now grouped: p. 1–7 plus its worksheet.
        // Count that combined task complete only if both old checks were complete.
        if (migrateM01Tasks) return index === 0 && Boolean(saved.done && saved.done[0] && saved.done[1]);
        // M07-6/7 are new; keep progress only for unchanged M07 tasks from prior revisions.
        if (preserveM07Task(index)) return Boolean(saved.done && saved.done[index]);
        return false;
      }),
      notes: module.tasks.map((_, index) => revisionMatches || preserveM07Task(index) ? String(saved.notes && saved.notes[index] || '') : '')
    };
  }

  let state = stateForModule();
  const esc = value => String(value).replace(/[&<>"']/g, character => ({
    '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'
  })[character]);

  function saveState() {
    stored[module.id] = {...(module.revision ? {revision: module.revision} : {}), done: state.done, notes: state.notes};
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(stored));
      return true;
    } catch (_) {
      return false;
    }
  }

  function completionCount() {
    return state.done.filter(Boolean).length;
  }

  function renderExerciseCard(exercise, index, task, taskIndex) {
    const taskCode = `${module.id}-${taskIndex + 1}`;
    const exerciseCode = `${taskCode}-${index + 1}`;
    const list = items => `<ul>${(items || []).map(item => `<li>${esc(item)}</li>`).join('')}</ul>`;
    const hasSummary = Boolean(exercise.summary);
    const givenContent = exercise.paperFillFields ? '<p class="tsm-assignment-field-question">?</p>' : list(exercise.given);
    const askedContent = exercise.paperFillFields ? '<p class="tsm-assignment-field-question">?</p>' : list(exercise.asked);
    const promptText = exercise.writtenProblem || exercise.questionPrompt || '';
    const problemLabel = exercise.writtenProblem ? 'OPGAVE' : 'TE DOEN';
    const problem = promptText ? `<div class="tsm-assignment-exercise-problem"><b>${problemLabel}</b><p>${esc(promptText)}</p></div>` : '';
    const sketchCaption = exercise.drawFromText ? 'SCHETS · TEKEN ZELF UIT DE OPGAVE' : 'SCHETS · TEKEN OVER MET LAT EN PEN';
    const sketchInstruction = exercise.sketchInstruction || (exercise.drawFromText ? 'Teken de beschreven schakeling zelf op schoolruitjespapier, met lat en pen.' : 'Kopieer de schets nauwkeurig op je ruitjespapier.');
    return `<article class="tsm-assignment-exercise" data-assignment-code="${esc(exerciseCode)}">
      <div class="tsm-assignment-exercise-head${hasSummary ? '' : ' tsm-assignment-exercise-head--no-summary'}"><span class="tsm-assignment-exercise-no">${esc(exerciseCode)}</span><span class="tsm-assignment-exercise-title">${esc(exercise.title)}</span>${hasSummary ? `<span class="tsm-assignment-exercise-summary">${esc(exercise.summary)}</span>` : ''}</div>
      ${problem}
      <div class="tsm-assignment-exercise-body">
        <figure class="tsm-assignment-exercise-sketch"><div class="tsm-assignment-exercise-caption">${esc(sketchCaption)}</div>${exercise.svg}<figcaption>${esc(sketchInstruction)}</figcaption></figure>
        <div class="tsm-assignment-exercise-fields">
          <section><h4>Gegeven</h4>${givenContent}</section>
          <section><h4>Gevraagd</h4>${askedContent}</section>
          <section class="tsm-assignment-exercise-solution"><h4>Oplossing op papier</h4><p>${esc(exercise.solutionPrompt || task.exerciseInstruction || 'Werk je antwoord volledig uit en noteer de eenheden.')}</p></section>
        </div>
      </div>
    </article>`;
  }

  function renderExerciseSet(task, taskIndex) {
    if (!Array.isArray(task.exercises) || !task.exercises.length) return '';
    const count = task.exercises.length;
    return `<div class="tsm-assignment-exercise-set">
      <div class="tsm-assignment-exercise-set-head"><span>OEFENREEKS</span><b>${count} oefeningen · allemaal open</b><span>Werk van boven naar beneden</span></div>
      <div class="tsm-assignment-exercise-list">${task.exercises.map((exercise, index) => renderExerciseCard(exercise, index, task, taskIndex)).join('')}</div>
    </div>`;
  }

  function renderPdfAttachment(pdf) {
    const downloadName = pdf.download || 'symbolen-opdracht.pdf';
    const label = pdf.label || 'Symbolenlijst';
    const buttonClass = `tsm-assignment-pdf-open${pdf.buttonTone === 'orange' ? ' tsm-assignment-pdf-open--orange' : ''}`;
    const openButton = pdf.previewPrefix
      ? `<button class="${buttonClass}" type="button" data-assignment-resource-open data-resource-href="${esc(pdf.href)}" data-resource-title="${esc(label)}" data-resource-download="${esc(downloadName)}" data-resource-preview-prefix="${esc(pdf.previewPrefix)}" data-resource-page-count="${Math.max(1, Number(pdf.pageCount) || 1)}" data-resource-same-tab="true">${esc(pdf.openLabel || 'Openen')}</button>`
      : `<button class="${buttonClass}" type="button" data-assignment-pdf-open data-pdf-page="${Math.max(1, Number(pdf.pageStart) || 1)}" data-pdf-page-start="${Math.max(1, Number(pdf.pageStart) || 1)}" data-pdf-page-count="${Number(pdf.pageCount) || 9}" data-pdf-title="${esc(label)}" data-pdf-download-href="${esc(pdf.href)}" data-pdf-download-name="${esc(downloadName)}" data-pdf-image-prefix="${esc(pdf.imagePrefix || '')}">${esc(pdf.openLabel || 'Openen')}</button>`;
    return `<div class="tsm-assignment-attachments"><span>${esc(pdf.attachmentLabel || 'BRONMATERIAAL')}</span><div>${openButton}<a class="tsm-assignment-pdf-download" href="${esc(pdf.href)}" download="${esc(downloadName)}">Download PDF ↓</a></div></div>`;
  }

  function renderAssignmentTemplates(task) {
    if (!Array.isArray(task.templates) || !task.templates.length) return '';
    const sections = task.templates.map(template => {
      const tableBlock = Array.isArray(template.columns) && Array.isArray(template.rows)
        ? `<div class="tsm-assignment-template-table-wrap" role="region" aria-label="Horizontaal scrollbare vergelijkingstabel" tabindex="0"><table class="tsm-assignment-template-table"><thead><tr>${template.columns.map(column => `<th scope="col">${esc(column)}</th>`).join('')}</tr></thead><tbody>${template.rows.map(row => `<tr>${row.map(cell => `<td>${esc(cell)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`
        : '';
      const fieldsBlock = Array.isArray(template.fields) && template.fields.length
        ? `<dl class="tsm-assignment-template-fields">${template.fields.map(([label, value]) => `<div><dt>${esc(label)}</dt><dd>${esc(value)}</dd></div>`).join('')}</dl>`
        : '';
      return `<section class="tsm-assignment-template"><h4>${esc(template.title || 'Sjabloon')}</h4>${tableBlock}${fieldsBlock}</section>`;
    }).join('');
    const heading = esc(task.templatesHeading || 'SJABLONEN · NEEM OVER OP PAPIER');
    const intro = esc(task.templatesIntro || 'Vul één toestelkaart per beveiliging in en gebruik de tabel om de drie toestellen te vergelijken.');
    return `<div class="tsm-assignment-templates"><div class="tsm-assignment-templates-heading"><b>${heading}</b><p>${intro}</p></div>${sections}</div>`;
  }

  function renderAssignmentMotorDiagram() {
    const motor = window.EDD || {};
    const parts = Array.isArray(motor.motorParts) ? motor.motorParts : [];
    if (typeof motor.motorSvg !== 'function' || !parts.length) {
      return `<figure class="tsm-assignment-motor-fallback"><img src="assets/elektrodynamische-krachten/motor-opbouw.png" alt="Explosietekening van een elektromotor met de onderdelen aangeduid"><figcaption>De interactieve tekening is niet geladen. Gebruik deze afbeelding als referentie.</figcaption></figure>`;
    }
    const partButtons = parts.map((part, index) => `<button type="button" data-assignment-motor-part="${index}" aria-pressed="false"><span>${index + 1}</span>${esc(part)}</button>`).join('');
    const initialInline = motor.motorSvg(-1);
    const initialZoom = motor.motorSvg(-1);
    const initialInfo = '<b>Kies een onderdeel.</b><br>Klik op een deel van de tekening of op een cijfer om de naam en functie te bekijken.';
    return `<section class="tsm-assignment-motor-diagram" data-assignment-motor-diagram aria-label="Interactieve explosietekening van de motor">
      <div class="tsm-assignment-motor-heading">
        <div><span>INTERACTIEVE EXPLOSIETEKENING · ONDERDEEL 08</span><h4>Motor in losse onderdelen</h4><p>Klik op een onderdeel of cijfer. Het gekozen deel licht op en de functie verschijnt eronder.</p></div>
        <button class="tsm-assignment-motor-expand" type="button" data-assignment-motor-expand aria-haspopup="dialog" aria-expanded="false">Vergroot tekening <span aria-hidden="true">↗</span></button>
      </div>
      <figure class="tsm-assignment-motor-figure">
        <div class="tsm-assignment-motor-art" data-assignment-motor-art="inline">${initialInline}</div>
        <figcaption>De genummerde onderdelen zijn uit elkaar getrokken getekend. Gebruik de legenda om alle acht delen te herkennen.</figcaption>
      </figure>
      <div class="tsm-assignment-motor-parts" role="group" aria-label="Kies een genummerd motoronderdeel">${partButtons}</div>
      <div class="tsm-assignment-motor-info" data-assignment-motor-info role="status" aria-live="polite">${initialInfo}</div>
      <p class="tsm-assignment-motor-copy-tip"><b>TEKENTIP</b> Begin met de lange as en de buitenvorm. Teken daarna de losse delen eromheen en neem de cijfers en namen over. De kleurvlakken en kleine schaduwen hoef je niet na te tekenen.</p>
      <dialog class="tsm-assignment-motor-dialog" data-assignment-motor-dialog aria-labelledby="tsm-assignment-motor-dialog-title">
        <div class="tsm-assignment-motor-dialog-head"><div><span>VERGROOTTE WEERGAVE</span><h4 id="tsm-assignment-motor-dialog-title">Explosietekening van dichtbij</h4></div><button type="button" data-assignment-motor-close aria-label="Vergrote tekening sluiten">Sluiten ×</button></div>
        <p class="tsm-assignment-motor-dialog-help">Klik ook hier op een onderdeel om het te herkennen. Op een smal scherm kun je horizontaal schuiven.</p>
        <div class="tsm-assignment-motor-dialog-viewport" data-assignment-motor-art="zoom">${initialZoom}</div>
        <div class="tsm-assignment-motor-info" data-assignment-motor-info role="status" aria-live="polite">${initialInfo}</div>
      </dialog>
    </section>`;
  }

  function selectAssignmentMotorPart(root, index, source) {
    const motor = window.EDD || {};
    const parts = Array.isArray(motor.motorParts) ? motor.motorParts : [];
    index = Number(index);
    if (!root || !Number.isInteger(index) || index < 0 || index >= parts.length || typeof motor.motorSvg !== 'function') return;
    const name = parts[index];
    const detail = Array.isArray(motor.motorDetails) && motor.motorDetails[index] ? motor.motorDetails[index][1] : '';
    const focusHost = source && source.closest ? source.closest('[data-assignment-motor-art]') : null;
    root.querySelectorAll('[data-assignment-motor-part]').forEach(button => {
      button.setAttribute('aria-pressed', String(Number(button.dataset.assignmentMotorPart) === index));
    });
    root.querySelectorAll('[data-assignment-motor-info]').forEach(info => {
      info.innerHTML = `<b>${index + 1} · ${esc(name)}</b>${detail ? `<br>${detail}` : ''}`;
    });
    root.querySelectorAll('[data-assignment-motor-art]').forEach(art => {
      art.innerHTML = motor.motorSvg(index);
    });
    if (focusHost) focusHost.querySelector(`.ed-part[data-part="${index}"]`)?.focus();
  }

  function renderTaskCard(task, index) {
    const taskCode = `${module.id}-${index + 1}`;
    const pdfs = task.pdfs || (task.pdf ? [task.pdf] : []);
    const eplanSchemaButton = task.openEplanSchemas ? `<div class="tsm-assignment-attachments"><span>EPLAN-SCHEMA’S · BLADEN 1–5</span><div><button type="button" class="tsm-assignment-pdf-open tsm-assignment-pdf-open--orange" data-eplan-view="1">5 Eplan - basisschakelingen</button></div></div>` : '';
    const requirementsBlock = Array.isArray(task.requirements) && task.requirements.length
      ? `<div class="tsm-assignment-requirements"><h4>Gevraagde werking</h4><ol>${task.requirements.map(item => `<li>${esc(item)}</li>`).join('')}</ol></div>`
      : '';
    const materialsBlock = Array.isArray(task.materials) && task.materials.length
      ? `<div class="tsm-assignment-detail-list"><h4>Benodigd materiaal</h4><ul>${task.materials.map(item => `<li>${esc(item)}</li>`).join('')}</ul></div>`
      : '';
    const consumerBlock = task.practiceLoads || task.classroomLoads
      ? `<div class="tsm-assignment-consumers"><section><h4>Verbruikers in de praktijk</h4><ul>${(task.practiceLoads || []).map(item => `<li>${esc(item)}</li>`).join('')}</ul></section><section><h4>Aan te sluiten in de klas</h4><ul>${(task.classroomLoads || []).map(item => `<li>${esc(item)}</li>`).join('')}</ul></section></div>`
      : '';
    const classroomConsumersBlock = Array.isArray(task.consumers) && task.consumers.length
      ? `<div class="tsm-assignment-detail-list"><h4>Aan te sluiten verbruikers</h4><ul>${task.consumers.map(item => `<li>${esc(item)}</li>`).join('')}</ul></div>`
      : '';
    const assignmentText = task.assignment || module.assignmentText || '';
    const assignmentStart = Number.isInteger(task.assignmentStart) && task.assignmentStart > 0 ? ` start="${task.assignmentStart}"` : '';
    const assignmentBlock = Array.isArray(task.assignmentSteps) && task.assignmentSteps.length
      ? `<div class="tsm-assignment-action"><b>Opdracht</b><ol${assignmentStart}>${task.assignmentSteps.map(step => `<li>${esc(step)}</li>`).join('')}</ol></div>`
      : assignmentText ? `<div class="tsm-assignment-action"><b>Opdracht</b><p>${esc(assignmentText)}</p></div>` : '';
    const templatesBlock = renderAssignmentTemplates(task);
    const referencesBlock = Array.isArray(task.references) && task.references.length
      ? `<div class="tsm-assignment-references"><h4>Bronnen en werkbladen</h4><div>${task.references.map(reference => `<a href="${esc(reference.href || '#')}" target="_blank" rel="noopener noreferrer">${esc(reference.label || 'Open bron')} <span aria-hidden="true">↗</span></a>${reference.note ? `<small>${esc(reference.note)}</small>` : ''}`).join('')}</div></div>`
      : '';
    const workField = task.paperOnly
      ? '<div class="tsm-assignment-paper-note">Maak deze opdracht met de hand op papier en lever ze in bij je leerkracht.</div>'
      : task.hideWork ? '' : `<label class="tsm-assignment-work"><span>MIJN UITWERKING <small>optioneel · lokaal bewaard</small></span><textarea data-assignment-note="${index}" rows="3" maxlength="2400" placeholder="Noteer je berekening, stappen of conclusie…">${esc(state.notes[index])}</textarea></label>`;
    const illustrationBlock = task.image && task.image.src
      ? `<figure class="tsm-assignment-illustration"><img src="${esc(task.image.src)}" alt="${esc(task.image.alt || task.title)}" loading="lazy" decoding="async">${task.image.caption ? `<figcaption>${esc(task.image.caption)}</figcaption>` : ''}</figure>`
      : '';
    const motorDiagramBlock = task.motorDiagram ? renderAssignmentMotorDiagram() : '';
    const multimeterAssignmentBlock = task.multimeterAssignment && module.id === 'M15' && window.M15Assignment ? window.M15Assignment.render() : '';
    return `<article class="tsm-assignment-task${state.done[index] ? ' is-complete' : ''}${task.motorDiagram ? ' tsm-assignment-task--motor-diagram' : ''}" data-assignment-task="${index}" data-assignment-code="${esc(taskCode)}"${module.id === 'M02' ? ` id="tsm-assignment-sheet-panel-${index}" role="tabpanel" aria-labelledby="tsm-assignment-sheet-tab-${index}" data-assignment-sheet="${index}"${index > 0 ? ' hidden' : ''}` : ''}>
      <div class="tsm-assignment-task-top"><span class="tsm-assignment-number">${esc(taskCode)}</span><span class="tsm-assignment-kind">${esc(task.type)}</span></div>
      <h3>${esc(task.title)}</h3>
      <p class="tsm-assignment-prompt">${esc(task.prompt)}</p>
      ${illustrationBlock}
      ${motorDiagramBlock}
      ${requirementsBlock}
      ${materialsBlock}
      ${consumerBlock}
      ${classroomConsumersBlock}
      ${assignmentBlock}
      ${referencesBlock}
      ${multimeterAssignmentBlock}
      ${templatesBlock}
      <div class="tsm-assignment-result"><b>Wat lever je op?</b><span>${esc(task.result)}</span></div>
      ${renderExerciseSet(task, index)}
      ${pdfs.map(renderPdfAttachment).join('')}
      ${eplanSchemaButton}
      ${workField}
      <label class="tsm-assignment-done"><input type="checkbox" data-assignment-done="${index}" ${state.done[index] ? 'checked' : ''}><span>${task.paperOnly ? 'Ik heb het papierwerk afgewerkt en ingeleverd' : 'Deze opdracht is klaar'}</span></label>
      ${module.id === 'M02' ? `<div class="tsm-assignment-sheet-bottom"><span>${esc(taskCode)} · opdracht ${index + 1} van ${module.tasks.length}</span>${index > 0 ? `<button type="button" data-assignment-sheet-jump="${index - 1}">← Vorige opdracht</button>` : ''}${index < module.tasks.length - 1 ? `<button type="button" data-assignment-sheet-jump="${index + 1}">Volgende opdracht →</button>` : '<span>Einde van de opdrachten</span>'}</div>` : ''}
    </article>`;
  }

  function renderModuleResources() {
    const resources = Array.isArray(module.resources) ? module.resources : [];
    if (!resources.length) return '';
    return `<div class="tsm-assignment-attachments tsm-assignment-materials" data-assignment-materials role="group" aria-label="Materiaal uit de Niko-opleidingskoffer">
      <span>MATERIAAL UIT DE OPLEIDINGSKOFFER · OPEN IN DEZE PAGINA</span>
      <div>${resources.map(resource => `<button type="button" class="tsm-assignment-pdf-open" data-assignment-resource-open data-resource-href="${esc(resource.href)}" data-resource-title="${esc(resource.title || resource.label)}" data-resource-download="${esc(resource.download || 'document.pdf')}" data-resource-preview-prefix="${esc(resource.previewPrefix || '')}" data-resource-page-count="${Math.max(1, Number(resource.previewPages) || 1)}">${esc(resource.label)}</button>`).join('')}</div>
    </div>`;
  }

  function renderModuleWorkflow() {
    if (!Array.isArray(module.workflow) || !module.workflow.length) return '';
    return `<section class="tsm-assignment-workflow" aria-labelledby="tsm-assignment-workflow-title">
      <div class="tsm-assignment-workflow-head"><span>ALGEMENE WERKWIJZE</span><h3 id="tsm-assignment-workflow-title">Doorloop deze stappen bij elke oefening</h3></div>
      <ol>${module.workflow.map(step => `<li>${esc(step)}</li>`).join('')}</ol>
      ${module.safetyNote ? `<aside class="tsm-assignment-safety"><b>Belangrijk · veiligheid en oefenmateriaal</b><p>${esc(module.safetyNote)}</p></aside>` : ''}
      ${Array.isArray(module.teacherNotes) && module.teacherNotes.length ? `<aside class="tsm-assignment-teacher-note"><b>Belangrijk voor de leerkracht</b><ul>${module.teacherNotes.map(note => `<li>${esc(note)}</li>`).join('')}</ul></aside>` : ''}
    </section>`;
  }

  function renderResourceViewer() {
    const resources = Array.isArray(module.resources) ? module.resources : [];
    const hasTaskPdfPreviews = module.tasks.some(task => (task.pdfs || (task.pdf ? [task.pdf] : [])).some(pdf => Boolean(pdf.previewPrefix)));
    if (!resources.length && !hasTaskPdfPreviews) return '';
    return `<dialog class="tsm-assignment-resource-dialog" data-assignment-resource-dialog aria-labelledby="tsm-assignment-resource-dialog-title">
      <header class="tsm-assignment-resource-dialog-head"><div><span>PDF-BEELDWEERGAVE</span><h3 id="tsm-assignment-resource-dialog-title" data-assignment-resource-title>Document</h3></div><span class="tsm-assignment-resource-page-indicator" data-assignment-resource-page-indicator>Pagina 1 / 1</span><button type="button" data-assignment-resource-close aria-label="Viewer sluiten">×</button></header>
      <nav class="tsm-assignment-resource-toolbar" aria-label="PDF-pagina's"><button type="button" data-assignment-resource-page-delta="-1" disabled>← Vorige</button><span data-assignment-resource-page-label>Pagina 1 van 1</span><button type="button" data-assignment-resource-page-delta="1" disabled>Volgende →</button></nav>
      <div class="tsm-assignment-resource-preview"><img data-assignment-resource-page-image alt="PDF-pagina 1" loading="eager"></div>
      <footer class="tsm-assignment-resource-dialog-actions"><a data-assignment-resource-new-tab href="#" target="_blank" rel="noopener noreferrer">Open PDF in nieuw tabblad ↗</a><a data-assignment-resource-download href="#" download>Download PDF ↓</a><button type="button" data-assignment-resource-close>Sluiten</button></footer>
    </dialog>`;
  }

  function renderSection() {
    const allDone = completionCount() === module.tasks.length;
    return `<section class="tsm-assignment-section${module.id === 'M25' || module.id === 'M30' ? ' tsm-assignment-section--launcher' : ''}" aria-labelledby="tsm-assignment-title">
      <div class="tsm-assignment-panel">
        <div class="tsm-assignment-kicker"><span>EXTRA ONDERDEEL</span><span>${esc(module.id)} · TSmartLabs</span></div>
        <div class="tsm-assignment-heading">
          <div>
            <div class="tsm-assignment-label">TAKEN &amp; OPDRACHTEN</div>
            <h2 id="tsm-assignment-title">Taken &amp; opdrachten<span>.</span></h2>
            <p>${esc(module.lead)}</p>
          </div>
          <div class="tsm-assignment-progress" aria-live="polite"><b data-assignment-count>${completionCount()} / ${module.tasks.length}</b><span>taken klaar</span></div>
        </div>
        <p class="tsm-assignment-code-note"><b>Zoekcode:</b> ${esc(module.id)}-1 is opdracht 1 in module ${esc(module.id)}. Een oefening binnen een opdracht krijgt een extra nummer, bijvoorbeeld ${esc(module.id)}-1-1.</p>
        ${renderModuleWorkflow()}
        ${renderModuleResources()}
        ${module.id === 'M02' ? `<nav class="tsm-assignment-sheet-nav" aria-label="Opdrachten">
          <div class="tsm-assignment-sheet-tabs" role="tablist" aria-label="Kies een opdracht">${module.tasks.map((task, index) => `<button type="button" role="tab" id="tsm-assignment-sheet-tab-${index}" aria-controls="tsm-assignment-sheet-panel-${index}" aria-selected="${index === 0}" tabindex="${index === 0 ? '0' : '-1'}" aria-label="${esc(module.id)}-${index + 1}, opdracht ${index + 1}, ${task.exercises.length} oefeningen" class="${index === 0 ? 'is-active' : ''}" data-assignment-sheet-button="${index}" data-assignment-code="${esc(module.id)}-${index + 1}"><span>${esc(module.id)}-${index + 1}</span><small>${task.exercises.length} oefeningen</small></button>`).join('')}</div>
          <div class="tsm-assignment-sheet-controls"><button type="button" data-assignment-sheet-prev disabled>← Vorige opdracht</button><b data-assignment-sheet-indicator>${esc(module.id)}-1 · opdracht 1 van ${module.tasks.length}</b><button type="button" data-assignment-sheet-next>Volgende opdracht →</button></div>
        </nav>` : ''}
        <div class="tsm-assignment-list${module.id === 'M01' || module.id === 'M02' || module.id === 'M26' ? ' tsm-assignment-list--stacked' : ''}">
          ${module.tasks.map(renderTaskCard).join('')}
        </div>
        ${renderResourceViewer()}
        <div class="tsm-assignment-footnote"><b>${allDone ? 'Mooi werk!' : 'Werk op jouw tempo.'}</b> Je uitwerkingen en vinkjes worden lokaal in deze browser bewaard. De opdrachten hebben een aparte voortgang en veranderen de bestaande lesvoortgang niet. Lever je werk in volgens de afspraak met je leerkracht.</div>
      </div>
    </section>`;
  }

  function refreshTaskUI() {
    const root = document.querySelector('#lessonContent [aria-labelledby="tsm-assignment-title"]') || document.querySelector('[data-tsm-launcher-assignments]');
    if (!root) return;
    root.querySelectorAll('[data-assignment-task]').forEach(card => {
      const index = Number(card.dataset.assignmentTask);
      const checkbox = card.querySelector(`[data-assignment-done="${index}"]`);
      if (checkbox) checkbox.checked = Boolean(state.done[index]);
      card.classList.toggle('is-complete', Boolean(state.done[index]));
    });
    const count = root.querySelector('[data-assignment-count]');
    if (count) count.textContent = `${completionCount()} / ${module.tasks.length}`;
    const footnote = root.querySelector('.tsm-assignment-footnote');
    if (footnote) {
      const allDone = completionCount() === module.tasks.length;
      footnote.innerHTML = `<b>${allDone ? 'Mooi werk!' : 'Werk op jouw tempo.'}</b> Je uitwerkingen en vinkjes worden lokaal in deze browser bewaard. De opdrachten hebben een aparte voortgang en veranderen de bestaande lesvoortgang niet. Lever je werk in volgens de afspraak met je leerkracht.`;
    }
    updateNavItem();
  }

  function handleWorkInput(event) {
    const note = event.target.closest('[data-assignment-note]');
    if (note) {
      const index = Number(note.dataset.assignmentNote);
      if (!Number.isInteger(index) || index < 0 || index >= module.tasks.length) return;
      state.notes[index] = note.value;
      const saved = saveState();
      note.closest('.tsm-assignment-task')?.classList.toggle('save-error', !saved);
      return;
    }
    const checkbox = event.target.closest('[data-assignment-done]');
    if (!checkbox) return;
    const index = Number(checkbox.dataset.assignmentDone);
    if (!Number.isInteger(index) || index < 0 || index >= module.tasks.length) return;
    state.done[index] = checkbox.checked;
    const saved = saveState();
    checkbox.closest('.tsm-assignment-task')?.classList.toggle('save-error', !saved);
    refreshTaskUI();
  }

  if (module.id === 'M25' || module.id === 'M30') {
    const main = document.querySelector('main');
    const footer = main && main.querySelector('footer');
    if (!main || !footer) return;
    const section = document.createElement('div');
    section.id = 'tsmLauncherAssignments';
    section.dataset.tsmLauncherAssignments = 'true';
    section.innerHTML = renderSection();
    footer.before(section);
    section.addEventListener('input', handleWorkInput);
    section.addEventListener('change', handleWorkInput);
    return;
  }

  const nav = document.getElementById('lessonNav');
  const content = document.getElementById('lessonContent');
  const previous = document.getElementById('prev') || document.getElementById('previous');
  const next = document.getElementById('next');
  if (!nav || !content || !previous || !next) return;

  let assignmentActive = false;
  let assignmentNav = null;
  let stepTrackWasHidden = false;

  function realNavButtons() {
    return Array.from(nav.querySelectorAll('button')).filter(button => button !== assignmentNav && button.id !== 'tsmAssignmentsNav');
  }

  function assignmentStateIsComplete() {
    return completionCount() === module.tasks.length;
  }

  function updateNavItem() {
    if (module.id === 'M25' || module.id === 'M30') return;
    if (!nav.isConnected) return;
    const buttons = realNavButtons();
    if (!buttons.length) return;
    if (!assignmentNav || !assignmentNav.isConnected) {
      assignmentNav = document.createElement('button');
      assignmentNav.id = 'tsmAssignmentsNav';
      assignmentNav.type = 'button';
      assignmentNav.className = 'tsm-assignments-nav';
      assignmentNav.setAttribute('aria-label', 'Open het extra onderdeel Taken en opdrachten');
    }
    const number = String(buttons.length + 1).padStart(2, '0');
    const check = assignmentStateIsComplete() ? '✓' : '';
    const html = `<span class="number nav-number n">${number}</span><span class="nav-label t">Taken &amp; opdrachten</span><span class="navcheck nav-check">${check}</span>`;
    if (assignmentNav.innerHTML !== html) assignmentNav.innerHTML = html;
    const classNames = ['tsm-assignments-nav'];
    if (module.id === 'M20') classNames.push('m20-chapter-nav');
    const desiredClassName = classNames.join(' ');
    if (assignmentNav.className !== desiredClassName && assignmentNav.className !== `${desiredClassName} active` && assignmentNav.className !== `${desiredClassName} is-done` && assignmentNav.className !== `${desiredClassName} active is-done` && assignmentNav.className !== `${desiredClassName} is-done active`) {
      assignmentNav.className = desiredClassName;
    }
    assignmentNav.classList.toggle('is-done', assignmentStateIsComplete());
    assignmentNav.classList.toggle('active', assignmentActive);
    if (assignmentActive) {
      if (assignmentNav.getAttribute('aria-current') !== 'step') assignmentNav.setAttribute('aria-current', 'step');
    } else if (assignmentNav.hasAttribute('aria-current')) {
      assignmentNav.removeAttribute('aria-current');
    }
    if (assignmentNav.parentElement !== nav || assignmentNav !== nav.lastElementChild) nav.appendChild(assignmentNav);
    syncButtons();
  }

  function setCurrentRealNavButton(button) {
    realNavButtons().forEach(item => {
      if (item === button) {
        item.classList.add('active');
        if (item.getAttribute('aria-current') !== 'step') item.setAttribute('aria-current', 'step');
      } else {
        item.classList.remove('active');
        if (item.hasAttribute('aria-current')) item.removeAttribute('aria-current');
      }
    });
  }

  function isLastRealChapterActive() {
    const buttons = realNavButtons().filter(button => !button.hidden && button.getAttribute('aria-hidden') !== 'true');
    if (!buttons.length) return false;
    const activeButton = buttons.find(button => button.classList.contains('active') || button.getAttribute('aria-current') === 'step');
    if (!activeButton || buttons.indexOf(activeButton) !== buttons.length - 1) return false;
    const stepTrack = document.getElementById('stepTrack');
    if (stepTrack && !stepTrack.hidden) {
      const steps = Array.from(stepTrack.querySelectorAll('button')).filter(button => !button.hidden && button.getAttribute('aria-hidden') !== 'true');
      if (steps.length) {
        const activeStep = steps.find(button => button.classList.contains('active') || button.getAttribute('aria-current') === 'step');
        if (activeStep && steps.indexOf(activeStep) < steps.length - 1) return false;
        // Long-course modules must let the final Next click record the last lesson step before opening assignments.
        if ((module.id === 'M19' || module.id === 'M26') && activeStep && !activeStep.classList.contains('done')) return false;
      }
    }
    return true;
  }

  function setButtonLabel(button, label, ariaLabel) {
    if (!button) return;
    if (button.textContent.trim() !== label) button.textContent = label;
    if (ariaLabel && button.getAttribute('aria-label') !== ariaLabel) button.setAttribute('aria-label', ariaLabel);
  }

  function syncButtons() {
    if (assignmentActive) {
      previous.disabled = false;
      next.disabled = false;
      setButtonLabel(previous, '← Laatste lesonderdeel', 'Terug naar het laatste lesonderdeel');
      setButtonLabel(next, 'Terug naar dashboard →', 'Terug naar het dashboard');
      const chapterCount = document.getElementById('chapterCount') || document.querySelector('.tsm-module-step-count');
      if (chapterCount && chapterCount.textContent !== 'EXTRA ONDERDEEL') chapterCount.textContent = 'EXTRA ONDERDEEL';
      return;
    }
    if (isLastRealChapterActive()) {
      next.disabled = false;
      setButtonLabel(next, 'Taken & opdrachten →', 'Open Taken en opdrachten');
    }
  }

  function showAssignmentSheet(index, scrollToTop = true) {
    if (module.id !== 'M02') return;
    const sheets = Array.from(content.querySelectorAll('[data-assignment-sheet]'));
    if (!sheets.length) return;
    index = Math.max(0, Math.min(sheets.length - 1, Number(index) || 0));
    sheets.forEach((sheet, sheetIndex) => {
      const hidden = sheetIndex !== index;
      sheet.hidden = hidden;
      sheet.setAttribute('aria-hidden', String(hidden));
    });
    content.querySelectorAll('[data-assignment-sheet-button]').forEach((button, sheetIndex) => {
      const active = sheetIndex === index;
      button.setAttribute('aria-selected', String(active));
      button.tabIndex = active ? 0 : -1;
      button.classList.toggle('is-active', active);
    });
    const indicator = content.querySelector('[data-assignment-sheet-indicator]');
    if (indicator) indicator.textContent = `${module.id}-${index + 1} · opdracht ${index + 1} van ${sheets.length}`;
    const previousSheet = content.querySelector('[data-assignment-sheet-prev]');
    const nextSheet = content.querySelector('[data-assignment-sheet-next]');
    if (previousSheet) previousSheet.disabled = index === 0;
    if (nextSheet) nextSheet.disabled = index === sheets.length - 1;
    if (scrollToTop) content.querySelector('#tsm-assignment-title')?.scrollIntoView({behavior:'smooth', block:'start'});
  }

  function openAssignments() {
    assignmentActive = true;
    const activeButton = realNavButtons().find(button => button.classList.contains('active') || button.getAttribute('aria-current') === 'step');
    if (activeButton) setCurrentRealNavButton(null);
    updateNavItem();
    document.body.classList.add('tsm-task-view');
    const stepTrack = document.getElementById('stepTrack');
    if (stepTrack) {
      stepTrackWasHidden = stepTrack.hidden;
      stepTrack.hidden = true;
    }
    content.innerHTML = renderSection();
    if (module.id === 'M15' && window.M15Assignment) window.M15Assignment.init();
    if (module.id === 'M02') showAssignmentSheet(0, false);
    const chapterCount = document.getElementById('chapterCount') || document.querySelector('.tsm-module-step-count');
    if (chapterCount) chapterCount.textContent = 'EXTRA ONDERDEEL';
    document.title = `Taken & opdrachten · ${module.title} | TSmartLabs`;
    syncButtons();
    window.scrollTo({top: 0, behavior: 'smooth'});
    document.getElementById('sidebar')?.classList.remove('open');
  }

  function closeAssignments() {
    assignmentActive = false;
    document.body.classList.remove('tsm-task-view');
    const stepTrack = document.getElementById('stepTrack');
    if (stepTrack) stepTrack.hidden = stepTrackWasHidden;
    updateNavItem();
  }

  function dashboardHref() {
    const link = document.querySelector('a.back[href], a.back-link[href]') || document.querySelector('a[href="index.html"]');
    return link ? link.getAttribute('href') : 'index.html';
  }

  function showAssignmentResourcePage(dialog, requestedPage) {
    const pageCount = Math.max(1, Number(dialog.dataset.resourcePageCount) || 1);
    const page = Math.max(1, Math.min(pageCount, Number(requestedPage) || 1));
    const prefix = dialog.dataset.resourcePreviewPrefix || '';
    const title = dialog.dataset.resourceTitle || 'Document';
    const image = dialog.querySelector('[data-assignment-resource-page-image]');
    if (!image || !prefix) return;
    dialog.dataset.resourcePage = String(page);
    image.src = `${prefix}${page}.webp`;
    image.alt = `${title}, pagina ${page} van ${pageCount}`;
    const pageLabel = dialog.querySelector('[data-assignment-resource-page-label]');
    const pageIndicator = dialog.querySelector('[data-assignment-resource-page-indicator]');
    const previous = dialog.querySelector('[data-assignment-resource-page-delta="-1"]');
    const next = dialog.querySelector('[data-assignment-resource-page-delta="1"]');
    if (pageLabel) pageLabel.textContent = `Pagina ${page} van ${pageCount}`;
    if (pageIndicator) pageIndicator.textContent = `Pagina ${page} / ${pageCount}`;
    if (previous) previous.disabled = page <= 1;
    if (next) next.disabled = page >= pageCount;
  }

  function openAssignmentResource(button) {
    const dialog = content.querySelector('[data-assignment-resource-dialog]');
    const image = dialog && dialog.querySelector('[data-assignment-resource-page-image]');
    const href = button.dataset.resourceHref;
    const prefix = button.dataset.resourcePreviewPrefix;
    if (!dialog || !image || !href || !prefix) return;
    const title = button.dataset.resourceTitle || 'Document';
    const downloadName = button.dataset.resourceDownload || 'document.pdf';
    const pageCount = Math.max(1, Number(button.dataset.resourcePageCount) || 1);
    const titleElement = dialog.querySelector('[data-assignment-resource-title]');
    const newTabLink = dialog.querySelector('[data-assignment-resource-new-tab]');
    const downloadLink = dialog.querySelector('[data-assignment-resource-download]');
    if (titleElement) titleElement.textContent = title;
    dialog.dataset.resourcePreviewPrefix = prefix;
    dialog.dataset.resourcePageCount = String(pageCount);
    dialog.dataset.resourceTitle = title;
    if (newTabLink) {
      newTabLink.href = href;
      newTabLink.hidden = button.dataset.resourceSameTab === 'true';
    }
    if (downloadLink) {
      downloadLink.href = href;
      downloadLink.download = downloadName;
    }
    showAssignmentResourcePage(dialog, 1);
    if (!dialog.dataset.bound) {
      dialog.addEventListener('close', () => { image.removeAttribute('src'); });
      dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
      dialog.dataset.bound = 'true';
    }
    if (typeof dialog.showModal === 'function') dialog.showModal();
    else window.open(href, '_blank', 'noopener');
  }

  document.addEventListener('click', event => {
    const target = event.target;
    const motorRoot = target && target.closest ? target.closest('[data-assignment-motor-diagram]') : null;
    if (motorRoot) {
      const expandButton = target.closest('[data-assignment-motor-expand]');
      if (expandButton) {
        const dialog = motorRoot.querySelector('[data-assignment-motor-dialog]');
        if (dialog) {
          if (!dialog.dataset.assignmentMotorBound) {
            dialog.addEventListener('close', () => expandButton.setAttribute('aria-expanded', 'false'));
            dialog.dataset.assignmentMotorBound = 'true';
          }
          expandButton.setAttribute('aria-expanded', 'true');
          if (typeof dialog.showModal === 'function') dialog.showModal();
          else dialog.setAttribute('open', '');
          dialog.querySelector('[data-assignment-motor-close]')?.focus();
        }
        return;
      }
      const closeMotorButton = target.closest('[data-assignment-motor-close]');
      if (closeMotorButton) {
        const dialog = closeMotorButton.closest('[data-assignment-motor-dialog]');
        if (dialog && typeof dialog.close === 'function') dialog.close();
        else if (dialog) dialog.removeAttribute('open');
        motorRoot.querySelector('[data-assignment-motor-expand]')?.setAttribute('aria-expanded', 'false');
        return;
      }
      const partButton = target.closest('[data-assignment-motor-part]');
      if (partButton) {
        selectAssignmentMotorPart(motorRoot, partButton.dataset.assignmentMotorPart, partButton);
        return;
      }
      const svgPart = target.closest('[data-part]');
      if (svgPart) {
        selectAssignmentMotorPart(motorRoot, svgPart.dataset.part, svgPart);
        return;
      }
      const motorDialog = target.closest('[data-assignment-motor-dialog]');
      if (motorDialog && target === motorDialog) {
        if (typeof motorDialog.close === 'function') motorDialog.close();
        else motorDialog.removeAttribute('open');
        motorRoot.querySelector('[data-assignment-motor-expand]')?.setAttribute('aria-expanded', 'false');
        return;
      }
    }
    const resourceOpenButton = target && target.closest ? target.closest('[data-assignment-resource-open]') : null;
    if (resourceOpenButton) {
      event.preventDefault();
      event.stopImmediatePropagation();
      openAssignmentResource(resourceOpenButton);
      return;
    }
    const resourceCloseButton = target && target.closest ? target.closest('[data-assignment-resource-close]') : null;
    if (resourceCloseButton) {
      event.preventDefault();
      event.stopImmediatePropagation();
      content.querySelector('[data-assignment-resource-dialog]')?.close();
      return;
    }
    const resourcePageButton = target && target.closest ? target.closest('[data-assignment-resource-page-delta]') : null;
    if (resourcePageButton) {
      event.preventDefault();
      event.stopImmediatePropagation();
      const dialog = resourcePageButton.closest('[data-assignment-resource-dialog]');
      const currentPage = Number(dialog && dialog.dataset.resourcePage) || 1;
      showAssignmentResourcePage(dialog, currentPage + Number(resourcePageButton.dataset.assignmentResourcePageDelta));
      return;
    }
    const pdfOpenButton = target && target.closest ? target.closest('[data-assignment-pdf-open]') : null;
    if (pdfOpenButton) {
      event.preventDefault();
      event.stopImmediatePropagation();
      const page = Number(pdfOpenButton.dataset.pdfPage || 1);
      const pageCount = Number(pdfOpenButton.dataset.pdfPageCount || 9);
      const options = {
        pageStart: Number(pdfOpenButton.dataset.pdfPageStart || 1),
        pageCount,
        title: pdfOpenButton.dataset.pdfTitle || 'Symbolenlijst',
        downloadHref: pdfOpenButton.dataset.pdfDownloadHref,
        downloadName: pdfOpenButton.dataset.pdfDownloadName,
        imagePrefix: pdfOpenButton.dataset.pdfImagePrefix || undefined
      };
      if (typeof window.openPdfModal === 'function') window.openPdfModal(page, options);
      else if (options.downloadHref) window.open(options.downloadHref, '_blank', 'noopener');
      return;
    }

    const assignmentButton = target && target.closest ? target.closest('#tsmAssignmentsNav') : null;
    if (assignmentButton) {
      event.preventDefault();
      event.stopImmediatePropagation();
      openAssignments();
      return;
    }

    const previousButton = target && target.closest ? target.closest('#prev, #previous') : null;
    if (assignmentActive && previousButton) {
      event.preventDefault();
      event.stopImmediatePropagation();
      closeAssignments();
      const last = realNavButtons().slice(-1)[0];
      if (last) last.click();
      else syncButtons();
      return;
    }

    const nextButton = target && target.closest ? target.closest('#next') : null;
    if (assignmentActive && nextButton) {
      event.preventDefault();
      event.stopImmediatePropagation();
      window.location.href = dashboardHref();
      return;
    }
    if (!assignmentActive && nextButton && isLastRealChapterActive()) {
      event.preventDefault();
      event.stopImmediatePropagation();
      openAssignments();
      return;
    }

    const ordinaryNavButton = target && target.closest ? target.closest('#lessonNav button') : null;
    if (assignmentActive && ordinaryNavButton && ordinaryNavButton !== assignmentNav && ordinaryNavButton.id !== 'tsmAssignmentsNav') {
      closeAssignments();
      window.setTimeout(syncButtons, 0);
    }
  }, true);

  content.addEventListener('input', handleWorkInput);
  content.addEventListener('change', handleWorkInput);
  content.addEventListener('keydown', event => {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    const target = event.target;
    const motorRoot = target && target.closest ? target.closest('[data-assignment-motor-diagram]') : null;
    const svgPart = target && target.closest ? target.closest('.ed-part[data-part]') : null;
    if (!motorRoot || !svgPart) return;
    event.preventDefault();
    selectAssignmentMotorPart(motorRoot, svgPart.dataset.part, svgPart);
  });
  content.addEventListener('click', event => {
    if (module.id !== 'M02') return;
    const target = event.target;
    const tab = target.closest('[data-assignment-sheet-button]');
    if (tab) {
      event.preventDefault();
      showAssignmentSheet(Number(tab.dataset.assignmentSheetButton));
      tab.focus();
      return;
    }
    const previousSheet = target.closest('[data-assignment-sheet-prev]');
    if (previousSheet) {
      event.preventDefault();
      const activeIndex = Array.from(content.querySelectorAll('[data-assignment-sheet]')).findIndex(sheet => !sheet.hidden);
      showAssignmentSheet(activeIndex - 1);
      return;
    }
    const nextSheet = target.closest('[data-assignment-sheet-next]');
    if (nextSheet) {
      event.preventDefault();
      const activeIndex = Array.from(content.querySelectorAll('[data-assignment-sheet]')).findIndex(sheet => !sheet.hidden);
      showAssignmentSheet(activeIndex + 1);
      return;
    }
    const jump = target.closest('[data-assignment-sheet-jump]');
    if (jump) {
      event.preventDefault();
      showAssignmentSheet(Number(jump.dataset.assignmentSheetJump));
    }
  });
  content.addEventListener('keydown', event => {
    if (module.id !== 'M02') return;
    const tab = event.target.closest('[data-assignment-sheet-button]');
    if (!tab || !['ArrowLeft','ArrowRight','Home','End'].includes(event.key)) return;
    event.preventDefault();
    const tabs = Array.from(content.querySelectorAll('[data-assignment-sheet-button]'));
    const current = tabs.indexOf(tab);
    const nextIndex = event.key === 'Home' ? 0 : event.key === 'End' ? tabs.length - 1 : (current + (event.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length;
    showAssignmentSheet(nextIndex);
    tabs[nextIndex]?.focus();
  });
  const observer = new MutationObserver(() => {
    updateNavItem();
    if (assignmentActive) syncButtons();
  });
  observer.observe(nav, {childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'aria-current', 'hidden']});
  const stepTrack = document.getElementById('stepTrack');
  if (stepTrack) observer.observe(stepTrack, {childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'aria-current', 'hidden']});
  updateNavItem();
  syncButtons();
})();
