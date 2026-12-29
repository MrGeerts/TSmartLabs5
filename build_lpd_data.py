#!/usr/bin/env python3
"""Build the module curriculum-reference asset from the supplied III-ElIn-a plan.

The LPD records are extracted from the official January 2024 PDF. Module matches
are deliberately curated below and distinguish a direct match from a supporting
partial match; the latter must never be read as coverage of a whole objective.
"""
from __future__ import annotations

import json
import re
from pathlib import Path

import pymupdf

SOURCE_PDF = Path('/home/user/uploads/III-ElIn-a_januari_24.pdf')
OUTPUT_JS = Path('/home/user/TSmartLabs-site/voltlab/lpd-reference-data.js')

SOURCE = {
    'title': 'Elektrische installaties',
    'description': '3de graad A-finaliteit · III-ElIn-a · versie januari 2024',
    'code': 'D/2024/13.758/310',
    'edition': 'januari 2024',
    'pdf': SOURCE_PDF.name,
}

# Manually reviewed against the actual module content, the January 2024
# LPD text (pp. 12–23), the concordance table (pp. 27–28), and BK descriptions
# (p. 29). Use 'partial' for an evidenced subset or digital preparation; omit
# links that are only contextual or prerequisite overlap.
MODULES = {
    'symbolen.html': {
        'id': 'M01', 'title': 'Symbolen',
        'references': [
            ('9', 'partial', 'De module focust op het herkennen en tekenen van elektrische symbolen in schema’s. LPD 9 omvat daarnaast installatieschema’s en bredere technische dossiers.'),
        ],
    },
    'serie-parallel.html': {
        'id': 'M02', 'title': 'Serie- en parallelschakelingen',
        'references': [
            ('31', 'direct', 'De module vergelijkt de spanning- en stroomverdeling in serie- en parallelschakelingen en oefent de berekening daarvan; dat is precies de kern van LPD 31.'),
        ],
    },
    'basisschakelingen.html': {
        'id': 'M03', 'title': 'Basisschakelingen',
        'references': [
            ('9', 'partial', 'Leerlingen lezen en tekenen bedradingsschema’s voor vijf lichtschakelingen; het bredere doel omvat ook installatieschema’s en technische dossiers.'),
            ('25', 'partial', 'De module oefent specifieke eenfasige lichtschakelingen. Dat is een deel van LPD 25; driefasige vermogens- en ruimere stuurschakelingen vallen buiten deze module.'),
        ],
    },
    'niko-domotica.html': {
        'id': 'M04', 'title': 'Domotica · Niko Home Control',
        'references': [
            ('18', 'direct', 'De Niko Home Control-koffer is een concrete domotica-installatie op zeer lage spanning; de module behandelt de onderdelen en hun aansluiting.'),
            ('29', 'direct', 'De module laat leerlingen de programmeerbare domoticaschakeling op de opleidingskoffer aansluiten en een I/O-test uitvoeren, zoals LPD 29 beschrijft.'),
        ],
    },
    'start-stop.html': {
        'id': 'M05', 'title': 'Start-stop schakelingen',
        'references': [
            ('9', 'partial', 'De module laat leerlingen twee EPLAN-start-stopplannen en hun contactaanduidingen lezen; andere schema- en dossieronderdelen van LPD 9 vallen erbuiten.'),
            ('25', 'partial', 'Start-stop-stuurkringen staan expliciet als voorbeeld bij LPD 25. De module leest en simuleert enkele kringen, maar realiseert niet het volledige doel voor een- en driefasige vermogen- en stuurschakelingen.'),
        ],
    },
    'delay.html': {
        'id': 'M06', 'title': 'Tijdsturingen · On- en off-delay',
        'references': [
            ('9', 'partial', 'De module leest EPLAN-symbolen en schema’s van tijdrelais; de overige schema-, installatieplan- en dossieronderdelen van LPD 9 komen niet volledig aan bod.'),
            ('25', 'partial', 'Tijdrelais staan als voorbeeld bij LPD 25. De module behandelt hun werking en simuleert een verkeerslichtkring, maar dekt niet de volledige realisatie van vermogen- en stuurschakelingen.'),
        ],
    },
    'wisselstroom.html': {
        'id': 'M07', 'title': 'Wisselspanning en wisselstroom',
        'references': [
            ('35', 'direct', 'Periode, frequentie, maximum- en effectieve waarde, lijn- en fasespanning en impedantie komen rechtstreeks en als hoofdinhoud aan bod.'),
        ],
    },
    'industrieel-plan.html': {
        'id': 'M08', 'title': 'Industrieel plan lezen',
        'references': [
            ('9', 'partial', 'De module laat leerlingen industriële elektrische schema’s, bedradingslijsten en kruisverwijzingen lezen; dit is een afgebakend deel van LPD 9.'),
            ('10', 'partial', 'Leerlingen gebruiken een industrieel plan en bijhorende documentatie om de werking te analyseren. Dat is een voorbeeld van dossieranalyse, niet de volledige opdracht- en werkvoorbereiding.'),
        ],
    },
    'eplan-les.html': {
        'id': 'M09', 'title': 'EPLAN tekenprogramma',
        'references': [
            ('9', 'partial', 'De module leert elektrische schema’s opbouwen en symbolen en verbindingen tekenen met CAD-software, zoals in de wenk bij LPD 9. Installatieschema’s en bredere technische dossieranalyse vallen erbuiten.'),
        ],
    },
    'bediening.html': {
        'id': 'M10', 'title': 'Industriële bedienings- en signaaleenheden',
        'references': [
            ('25', 'partial', 'Drukknoppen, contacten, noodstop en signalering zijn componenten van een stuurschakeling; de module realiseert niet de volledige vermogen- en stuurschakeling uit LPD 25.'),
        ],
    },
    'veilige-huisinstallatie.html': {
        'id': 'M11', 'title': 'Veilige elektrische huisinstallatie',
        'references': [
            ('19', 'direct', 'De module behandelt de aardingsketen en hoofd- en bijkomende equipotentiale verbindingen als centrale leerinhoud van de veilige huisinstallatie.'),
            ('20', 'partial', 'De module licht een TT-net toe als één voorbeeld; ze vergelijkt de opbouw en eigenschappen van TT-, TN- en IT-netten niet volledig.'),
            ('21', 'partial', 'De module verklaart de functies van automaat, differentieel en aarding en gebruikt een TT-foutscenario; de volledige context van beveiligingen in TT-, IT- en TN-netten wordt niet behandeld.'),
        ],
    },
    'magnetisme.html': {
        'id': 'M12', 'title': 'Magnetisme',
        'references': [
            ('32', 'partial', 'De module behandelt de magnetische polen, veldlijnen, magnetiseren en remanentie die in de wenken bij LPD 32 staan; de werking van de elektromagneet zelf staat in de module Elektromagnetisme.'),
        ],
    },
    'elektromagnetisme.html': {
        'id': 'M13', 'title': 'Elektromagnetisme',
        'references': [
            ('32', 'direct', 'De module behandelt stroomvoerende geleiders, spoelen, kernen en de werking en toepassingen van een elektromagneet.'),
        ],
    },
    'elektrodynamica.html': {
        'id': 'M14', 'title': 'Elektrodynamische krachten',
        'references': [
            ('33', 'partial', 'De module verklaart de kracht op een stroomvoerende geleider en past die toe op onder meer een universele motor; LPD 33 vraagt ook het werkingsprincipe van driefasige en eenfasige wisselstroommotoren toe te lichten.'),
        ],
    },
    'multimeter.html': {
        'id': 'M15', 'title': 'Meten met de multimeter',
        'references': [
            ('7', 'partial', 'Leerlingen kiezen, gebruiken en controleren een multimeter bij spannings-, stroom-, weerstands- en doorgangsmetingen; andere machines en gereedschappen uit LPD 7 vallen buiten deze module.'),
            ('10', 'partial', 'De module gebruikt schema’s, bedradingslijsten en meetgegevens om één meet- of foutzoekopdracht te analyseren; ze behandelt niet elk type technisch dossier.'),
            ('12+', 'partial', 'Leerlingen noteren meetpunten, instellingen, verwachte en gemeten waarden en conclusies in een meetrapport. Dat is een beperkte vorm van werkdocumentatie, niet het volledige pakket opvolgdocumenten uit LPD 12+.'),
        ],
    },
    'motorschakelingen.html': {
        'id': 'M16', 'title': 'Motorschakelingen',
        'references': [
            ('2', 'partial', 'De module oefent veiligstellen, spanningsloos controleren en gecontroleerd testen; dit is een deel van LPD 2, dat ook kwaliteits- en milieunormen omvat.'),
            ('9', 'partial', 'Leerlingen lezen EPLAN-schema’s van stuur- en vermogenskringen; andere installatieplannen en technische dossiers uit LPD 9 vallen erbuiten.'),
            ('10', 'direct', 'De module laat leerlingen de motoropdracht analyseren met onder meer schema, stuklijst, motorplaat en toestelnummers, de centrale handeling van LPD 10.'),
            ('22', 'direct', 'De module bouwt en bedraadt motorstuur- en vermogenskringen in een schakelkast volgens schema en lay-out; dit sluit rechtstreeks aan bij het bedraden van borden in LPD 22.'),
            ('23', 'partial', 'De module behandelt motoren en bijhorende installatiecomponenten uit de ruimere componentenlijst van LPD 23, maar niet de volledige lijst.'),
            ('25', 'partial', 'De module bouwt motorgerelateerde stuur- en vermogensschakelingen volgens schema; dat is een afgebakende toepassing van het bredere doel voor een- en driefasige installatieschakelingen.'),
            ('37', 'partial', 'De module oefent motorcontroles en isolatiemetingen; aanloopstroom en cos φ van een asynchrone motor worden niet allebei als volledige meetopdracht uitgewerkt.'),
            ('38', 'partial', 'De module behandelt controles, foutzoeken, herstel en hertest van motorschakelingen; ze behandelt niet het volledige toepassingsgebied van herstellen en vervangen in elektrische installaties.'),
        ],
    },
    'sensoren.html': {
        'id': 'M17', 'title': 'Sensoren',
        'references': [
            ('18', 'partial', 'De module behandelt sensoren als één toepassing van extra-lagespanningsinstallaties; andere domeinen die LPD 18 noemt vallen erbuiten.'),
            ('23', 'partial', 'De module leert sensoren kiezen, plaatsen, monteren en aansluiten; sensoren zijn één onderdeel van de ruimere materialen- en componentenlijst in LPD 23.'),
        ],
    },
    'meterkast.html': {
        'id': 'M18', 'title': 'Meterkast',
        'references': [
            ('19', 'partial', 'De module behandelt de aarding en aardverbinding bij de meterkast, maar niet het volledige doel over aardingssysteem én equipotentiaalverbinding.'),
            ('24', 'direct', 'Het plaatsen van een meterkast volgens de richtlijnen van de distributiebeheerder is het hoofdonderwerp en komt met de bijhorende aansluitstappen aan bod.'),
        ],
    },
    'hernieuwbaar.html': {
        'id': 'M19', 'title': 'Hernieuwbare energie',
        'references': [
            ('28', 'direct', 'De hoofdstukken over PV, batterijen en laadpunten leggen de functionele aansluiting en systeemrelaties van hernieuwbare energietechnieken uit, met schema’s, beveiligingscontext en expliciete veiligheidsgrenzen. De module is conceptueel en geen praktijkbewijs.'),
        ],
    },
    'pneumatica.html': {
        'id': 'M20', 'title': 'Pneumatiek en sturing',
        'references': [
            ('30', 'partial', 'De module behandelt elektro-pneumatische componenten, schema’s en Festo-oefeningen; ze ondersteunt het lezen en verklaren van eenvoudige schakelingen, maar toont geen volledige fysieke realisatie aan.'),
        ],
    },
    'kastgenerator.html': {
        'id': 'M21', 'title': 'Verdeelkastgenerator',
        'references': [
            ('21', 'partial', 'De generator laat differentieelschakelaars, automaten en overspanningsbeveiliging kiezen en hun functies bespreken; de relatie met TT-, IT- en TN-netten uit LPD 21 wordt niet uitgewerkt.'),
            ('22', 'partial', 'Leerlingen stellen een verdeelkast digitaal samen en genereren schema- en materiaaldocumenten; fysiek plaatsen, monteren en bedraden van het bord valt buiten deze simulatie.'),
        ],
    },
    'vca.html': {
        'id': 'M22', 'title': 'VCA · Safety First',
        'references': [
            ('2', 'partial', 'VCA behandelt veiligheidsregels, PBM, risico’s en milieu; de module dekt niet alle kwaliteitsnormen en elektrische-installatiespecifieke toepassing van LPD 2.'),
            ('3', 'partial', 'Een volledig hoofdstuk behandelt de veiligheidsregels voor werken op hoogte met ladders en steigers; de module oefent de theorie, niet de fysieke uitvoering.'),
            ('4', 'partial', 'De module bevat een hoofdstuk over ergonomie en gezondheid op het werk; dit ondersteunt LPD 4, maar toont geen ergonomische werkhouding in een echte taak aan.'),
        ],
    },
    'kappen-slijpen.html': {
        'id': 'M23', 'title': 'Kappen en slijpen',
        'references': [
            ('2', 'partial', 'De module behandelt risico’s, PBM en veilige werkwijzen bij slijpen en kappen; dit is een deel van de bredere veiligheids-, kwaliteits- en milieunormen van LPD 2.'),
            ('7', 'partial', 'Leerlingen gebruiken de haakse slijper en controleren die vóór gebruik; de module behandelt niet alle machines, meetinstrumenten en gereedschappen uit LPD 7.'),
            ('13', 'direct', 'De module laat leerlingen leidingtracés voor elektrische installaties op de muur uitzetten aan de hand van een plan.'),
            ('14', 'direct', 'Het uitslijpen en kappen van sleuven en openingen is het centrale onderwerp en sluit rechtstreeks aan bij LPD 14.'),
            ('15', 'partial', 'De module behandelt inbouwbakjes, buizen, kabels en installatieroutes in een huishoudelijke context; niet alle leiding- en aansluitdoostypen uit LPD 15 komen aan bod.'),
            ('17', 'partial', 'De module oefent het trekken en markeren van kabels door vooraf geplaatste buizen in een huishoudelijk voorbeeld; LPD 17 omvat ook niet-huishoudelijke stroomkringen.'),
        ],
    },
    'plc.html': {
        'id': 'M24', 'title': 'PLC · Siemens LOGO!',
        'references': [
            ('29', 'partial', 'De virtuele module oefent PLC-I/O, componentverbindingen en programmeerbare schakelingen; het fysiek bedraden van een echte PLC-installatie valt buiten de simulatie.'),
            ('25', 'partial', 'De industriële oefeningen simuleren besturingslogica en schakelfuncties volgens schema; fysieke realisatie en bedrading van een- en driefasige vermogens- en stuurschakelingen vallen buiten de module.'),
        ],
    },
    'tekensimulator.html': {
        'id': 'M25', 'title': 'Tekensimulator',
        'references': [
            ('9', 'partial', 'De simulator laat leerlingen symbolen in elektrische schema’s plaatsen en verbindingen tekenen; installatieschema’s en technische dossierinterpretatie worden niet behandeld.'),
        ],
    },
    'elektrisch-dossier.html': {
        'id': 'M26', 'title': 'Elektrisch installatiedossier',
        'references': [
            ('9', 'direct', 'De module begeleidt leerlingen bij het lezen, opstellen en kruiscontroleren van een eendraadschema, situatieplan en technisch dossier. De fictieve tekenvoorbeelden en opdrachten focussen op een huishoudelijk dossier; ze zijn geen ontwerp- of praktijkbekwaamheidsbewijs.'),
            ('10', 'partial', 'Leerlingen analyseren een dossieropdracht, inventariseren bronstukken en markeren ontbrekende gegevens. De module ondersteunt technische-dossieranalyse, maar behandelt niet de volledige voorbereiding van alle werkzaamheden.'),
            ('12+', 'partial', 'De module oefent het documenteren van wijzigingen, revisies, open punten en dossierstukken. Dat is een afgebakend deel van de opvolgdocumentatie uit LPD 12+; ze behandelt niet het volledige opvolgproces van uitgevoerde werken.'),
        ],
    },
    'lra-tra.html': {
        'id': 'M27', 'title': 'LMRA & TRA · Veilig werken',
        'references': [
            ('2', 'partial', 'De module oefent met LMRA en TRA het herkennen van gevaren, het beoordelen van risico’s en het kiezen van preventiemaatregelen. Dit ondersteunt het veiligheidsdeel van LPD 2 en sluit aan bij de leerplanwenk over LMRA; kwaliteits- en milieunormen, echte werkplekrisicoanalyse en uitvoering onder toezicht vallen buiten deze digitale oefenmodule.'),
        ],
    },
    'oscilloscoop.html': {
        'id': 'M28', 'title': 'Oscilloscoop & functiegenerator',
        'references': [
            ('7', 'partial', 'De scope-simulator en handleiding oefenen de bediening en meetfuncties van een oscilloscoop. Het fysieke gebruik, controleren en onderhouden van echte instrumenten wordt hiermee niet aangetoond.'),
            ('35', 'partial', 'De oscilloscoop- en signaalgeneratoroefeningen behandelen periode, frequentie, piek-piek-/maximum- en effectieve waarde en fase. Lijn- en fasespanning, impedantie en alle onderlinge verbanden van LPD 35 komen niet volledig aan bod.'),
            ('36', 'partial', 'De RC-laag- en hoogdoorlaatopstellingen tonen met de scope ingang-/uitgangsspanningen en fase. RL-kringen, vermogen en cos φ van RL- en RC-kringen zijn geen volledige leerinhoud van M28; het blijft een digitaal deelaspect.'),
        ],
    },
    'transformator.html': {
        'id': 'M29', 'title': 'De ideale transformator',
        'references': [
            ('34', 'direct', 'De module licht het werkingsprincipe van een transformator toe met veranderende flux, de primaire en secundaire winding en de verhoudingen tussen spanning, stroom en vermogen. De digitale simulator behandelt een ideale enkelfasige transformator; draadsectie, kortsluitbeveiliging, praktische aansluiting en de werking van driefasige transformatoren vallen buiten deze module.'),
        ],
    },
    'eduvolt-designer.html': {
        'id': 'M30', 'title': 'EduVolt Designer',
        'references': [
            ('9', 'partial', 'De externe EduVolt Designer-app ondersteunt het digitaal herkennen, tekenen en bespreken van voorbeeldschema’s en componentlabels. Module 30 is een softwareverwijzing met oefenopdrachten; een volledig installatieschema en technisch dossier worden hiermee niet gerealiseerd.'),
            ('25', 'partial', 'De app kan toegewezen motorsturingen en de modelreactie van beschikbare beveiligingen simuleren. Dit ondersteunt schema-analyse, maar de module realiseert geen een- of driefasige schakeling fysiek en bewijst geen uitvoering volgens een echt technisch dossier.'),
            ('29', 'partial', 'Waar de toegewezen appversie Ladder ondersteunt, kunnen leerlingen voorbeeldlogica en gesimuleerde I/O verkennen. De opdrachten sluiten geen echte PLC aan en realiseren de fysieke aansluitingen van LPD 29 niet.'),
        ],
    },
    'elektromotoren.html': {
        'id': 'M31', 'title': 'Elektromotoren: opbouw, soorten en werking',
        'references': [
            ('33', 'direct', 'De module behandelt het werkingsprincipe van gelijkstroommotoren en een- en driefasige wisselstroommotoren met theorie, modellen en oefeningen.'),
            ('35', 'partial', 'De module gebruikt frequentie bij de synchrone-toerental- en slipberekeningen; de overige wisselspanningsbegrippen uit LPD 35, zoals effectieve waarde, lijn- en fasespanning en impedantie, worden niet volledig behandeld.'),
        ],
    },
}
SECTION_BY_ID = {
    **{str(n): '4.1 · Kwaliteitsvol en veilig handelen' for n in range(1, 6)},
    **{str(n): '4.2 · Ondersteunende technieken in STEM' for n in range(6, 10)},
    **{str(n): '4.3 · Voorbereiding en opvolging' for n in range(10, 13)},
    '12+': '4.3 · Voorbereiding en opvolging',
    **{str(n): '4.4.1 · Leidingtracés en installatiecomponenten' for n in range(13, 19)},
    **{str(n): '4.4.2 · Aardingssysteem en beveiliging' for n in range(19, 22)},
    **{str(n): '4.4.3 · In werking stellen van een elektrische installatie' for n in range(22, 31)},
    **{str(n): '4.5 · Herstellen en vervangen van onderdelen' for n in range(31, 39)},
}

HEADING_RE = re.compile(r'^LPD\s+(\d{1,2})\s*(\+)?\s*(.*)$', re.IGNORECASE)
WENK_RE = re.compile(r'^Wenk\s*:\s*(.*)$', re.IGNORECASE)
EXTRA_RE = re.compile(r'^Extra\s*:\s*(.*)$', re.IGNORECASE)
GRADE_RE = re.compile(r'^(\d(?:de|e)\s+graad)\s*:\s*(.*)$', re.IGNORECASE)
SECTION_LINE_RE = re.compile(r'^[1-7](?:\.\d+)*\s+[A-Z]')
PAGE_FOOTER_RE = re.compile(r'^\d+\s+Elektrische installaties \(versie januari 2024\)')


def clean_source_line(raw: str) -> str:
    line = ' '.join(raw.replace('\ufeff', '').split())
    return line.replace('\uf06a', 'φ').replace('cosφ', 'cos φ')


def is_page_matter(line: str) -> bool:
    return (
        not line
        or line.isdigit()
        or line.startswith('Elektrische installaties (versie januari 2024)')
        or bool(PAGE_FOOTER_RE.match(line))
        or line.startswith('D/2024/13.758/310')
        or line.startswith('III-ElIn-a')
        or line.startswith('Minimumdoelen, specifieke minimumdoelen')
        or bool(SECTION_LINE_RE.match(line))
    )


def join_pdf_lines(lines: list[str]) -> str:
    """Join PDF wraps while preserving list items and semantic hyphens."""
    out = ''
    for line in lines:
        line = ' '.join(line.split()).strip()
        if not line:
            continue
        is_bullet = bool(re.match(r'^(?:[•−–-]|\uf0ab)\s*', line))
        line = line.replace('\uf0ab', '').strip()
        if not line:
            continue
        if not out:
            out = line
            continue
        if is_bullet:
            out += '\n' + line
        elif out.endswith('-') and line[:1].islower() and not re.match(r'^(?:en|of)\s', line):
            out += line
        else:
            out += ' ' + line
    return out.strip()


def parse_objectives() -> dict[str, dict]:
    if not SOURCE_PDF.exists():
        raise FileNotFoundError(f'Curriculum PDF not found: {SOURCE_PDF}')
    document = pymupdf.open(SOURCE_PDF)
    records: list[dict] = []
    current: dict | None = None

    # Printed PDF pages 12–23 contain the 38 LPDs. The page numbers in this
    # edition match the PDF page index for this range.
    for page_number in range(12, 24):
        page = document[page_number - 1]
        for raw in page.get_text(sort=True).splitlines():
            line = clean_source_line(raw)
            # Stop after LPD 38: the remainder of PDF page 23 begins section 5
            # (Basisuitrusting) and is not a wenk for the final objective.
            if current is not None and line.startswith('5 Basisuitrusting'):
                records.append(current)
                current = None
                break
            heading = HEADING_RE.match(line)
            if heading:
                if current:
                    records.append(current)
                objective_id = heading.group(1) + ('+' if heading.group(2) else '')
                current = {
                    'id': objective_id,
                    'lines': [heading.group(3).strip()] if heading.group(3).strip() else [],
                    'pages': [page_number],
                }
                continue
            if current is not None:
                current['pages'].append(page_number)
                current['lines'].append(line)
    if current:
        records.append(current)

    objectives: dict[str, dict] = {}
    for record in records:
        objective_lines: list[str] = []
        notes: list[dict] = []
        active_note: dict | None = None

        for line in record['lines']:
            if is_page_matter(line):
                continue

            match_wenk = WENK_RE.match(line)
            match_extra = EXTRA_RE.match(line)
            match_grade = GRADE_RE.match(line)
            if match_wenk or match_extra or match_grade:
                if active_note:
                    active_note['text'] = join_pdf_lines(active_note.pop('lines'))
                    if active_note['text']:
                        notes.append(active_note)
                if match_wenk:
                    active_note = {'type': 'Wenk', 'lines': [match_wenk.group(1)]}
                elif match_extra:
                    active_note = {'type': 'Extra', 'lines': [match_extra.group(1)]}
                else:
                    active_note = {
                        'type': 'Samenhang',
                        'lines': [f'{match_grade.group(1)}: {match_grade.group(2)}'],
                    }
                continue

            if line.startswith('\uf0ab'):
                if active_note:
                    active_note['text'] = join_pdf_lines(active_note.pop('lines'))
                    if active_note['text']:
                        notes.append(active_note)
                active_note = {'type': 'Aandachtspunt', 'lines': [line.lstrip('\uf0ab ').strip()]}
                continue

            if active_note is not None:
                active_note['lines'].append(line)
            else:
                objective_lines.append(line)

        if active_note:
            active_note['text'] = join_pdf_lines(active_note.pop('lines'))
            if active_note['text']:
                notes.append(active_note)

        objective_text = join_pdf_lines(objective_lines)
        objective_text = objective_text.replace('niet- huishoudelijke', 'niet-huishoudelijke')
        if not objective_text:
            raise ValueError(f'Objective text missing for LPD {record["id"]}')
        objectives[record['id']] = {
            'id': record['id'],
            'section': SECTION_BY_ID.get(record['id'], ''),
            'objective': objective_text,
            'notes': notes,
            'source_pages': sorted(set(record['pages'])),
        }

    # The source numbers are 1–11, 12+, and 13–38: 38 objectives in total.
    expected = [str(n) for n in range(1, 12)] + ['12+'] + [str(n) for n in range(13, 39)]
    if list(objectives) != expected:
        raise ValueError(f'Unexpected LPD sequence: {list(objectives)}')
    return objectives


def create_modules(objectives: dict[str, dict]) -> dict[str, dict]:
    modules: dict[str, dict] = {}
    for filename, module in MODULES.items():
        references = []
        for objective_id, relation, rationale in module['references']:
            if objective_id not in objectives:
                raise ValueError(f'{filename} maps to missing LPD {objective_id}')
            if relation not in {'direct', 'partial'}:
                raise ValueError(f'{filename} has unsupported relation {relation!r} for LPD {objective_id}')
            references.append({
                'id': objective_id,
                'relation': relation,
                'rationale': rationale,
            })
        modules[filename] = {
            'id': module['id'],
            'title': module['title'],
            'references': references,
        }
    return modules


def main() -> None:
    objectives = parse_objectives()
    data = {
        'source': SOURCE,
        'sourceNotes': [
            'De inhoud komt uit het aangeleverde leerplan III-ElIn-a, versie januari 2024. De LPD-nummers en inhoud zijn nagekeken op pp. 12–23; de concordantietabel staat op pp. 27–28 en de BK-beschrijvingen op p. 29. LPD 12+ heeft in de concordantietabel een streepje (geen MD/BK-koppeling), maar blijft wel een leerplandoel. “Directe aansluiting” duidt op een expliciete hoofdinhoudelijke match; “Deelaspect” op een afgebakend onderdeel of digitale voorbereiding, niet op volledige realisatie van het leerplandoel. Loutere context- of voorkennisoverlap is niet opgenomen.'
        ],
        'objectives': objectives,
        'modules': create_modules(objectives),
    }
    OUTPUT_JS.parent.mkdir(parents=True, exist_ok=True)
    OUTPUT_JS.write_text(
        '/* Generated from the supplied III-ElIn-a curriculum; see build_lpd_data.py. */\n'
        'window.TSM_LPD_REFERENCE_DATA = '
        + json.dumps(data, ensure_ascii=False, separators=(',', ':'))
        + ';\n',
        encoding='utf-8',
    )
    print(f'Wrote {len(objectives)} LPD records and {len(data["modules"])} module mappings to {OUTPUT_JS}')
    print('LPD IDs:', ', '.join(objectives))
    print('Unmapped objectives:', ', '.join(
        objective_id for objective_id in objectives
        if not any(objective_id == ref['id'] for mod in data['modules'].values() for ref in mod['references'])
    ))


if __name__ == '__main__':
    main()
