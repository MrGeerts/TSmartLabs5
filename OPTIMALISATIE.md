# Workspace-optimalisatie — TSmartLabs

**Uitgevoerd:** 11 december 2026  
**Scope:** websiteprestaties, mobiel gebruik, toegankelijkheid, technische controles en onderhoudbaarheid.

## Aangepast

### Website en laadtijd

- De 40 gerenderde pagina-afbeeldingen in `voltlab/assets/plc/course-pages/` zijn van PNG naar **lossless WebP** omgezet. De resolutie bleef 1190 × 1684 en alle 40 bestanden zijn pixel voor pixel met het origineel vergeleken: geen verschillen.
  - PNG: 9.936.196 bytes
  - WebP: 4.294.952 bytes
  - Besparing: **5.641.244 bytes (56,8%)**
  - De originele cursus-PDF is behouden. De viewer laadt de pagina's op aanvraag; de bestaande afmetingen, lazy loading en async decoding zijn behouden.
- De DM Sans- en Space Grotesk-variable fonts worden nu als gedeelde **WOFF2** geserveerd, met de bestaande TTF-bestanden als fallback en bronmateriaal.
  - TTF samen: 376.840 bytes
  - WOFF2 samen: 138.040 bytes (**63,4% kleiner**)
  - `basisschakelingen.css` is daardoor gedaald van 212.988 naar 29.084 bytes (**86,3% kleiner**); de lettertypen kunnen bovendien tussen pagina's worden gecachet.
- De afgebroken inline fontbron in `vca.css` is vervangen door dezelfde geldige gedeelde fontbestanden.
- De gewijzigde CSS-, JS-, font- en WebP-URL's hebben cacheversies gekregen. De projectserver kan ze daardoor als langdurig cachebaar afleveren.

### Toegankelijkheid, mobiel en techniek

- Op de 34 HTML-pagina's zijn geen ontbrekende `alt`-attributen bij `<img>` gevonden. De bestaande responsive meta-tags, afbeeldingsmaten en laadinstellingen zijn behouden.
- Statische lokale verwijzingen uit HTML en CSS zijn gecontroleerd: **0 ontbrekende bestanden**.
- De viewerlogica, afbeeldingsafmetingen en toetsenbordbediening zijn niet aangepast; alleen het beeldformaat en de versieerde URL zijn gewijzigd.

## Projectstructuur en veilig onderhoud

De bestaande statische structuur is bewust niet verplaatst: HTML-, CSS- en JS-bestanden staan naast elkaar en veel pagina's en modules gebruiken relatieve of dynamisch opgebouwde paden. Een grote mapverplaatsing zou veel verwijzingen kunnen breken. De belangrijke delen zijn:

- `voltlab/*.html`, `*.css`, `*.js` — dashboard en lesmodules;
- `voltlab/assets/` — afbeeldingen, fonts, cursusmateriaal en bronbestanden;
- `voltlab/tests/` — bestaande Node-tests;
- `create_dashboard_index.py`, `tsmartlabs_preview_server.py` — dashboard- en previewhulpmiddelen.

**Conservatieve opruiming van exacte duplicaten:**

- Verwijderd: `assets/tsmartlabs-monogram.png` (byte-identiek aan `assets/tsm-logo-white.png`), `assets/app-icons/tsmartlabs-32.png` (byte-identiek aan het gebruikte `tsmartlabs-mark-32.png`) en `assets/start-stop/symbolen/blad1-k1-spoel.png` (byte-identiek aan het gebruikte `start-stop/spoel-k1.png`). Voor deze drie verwijderde kopieën is geen directe codeverwijzing gevonden.
- Verwijderd: `iso7010/ISO_7010_M001.svg` en `ISO_7010_P001.svg`; beide waren lege SVG-placeholders zonder directe runtimeverwijzing.
- Behouden: `assets/tsmartlabs-lockup-square.png` naast `assets/app-icons/tsmartlabs-512.png`. Ze zijn identiek, maar de eerste is het gevraagde vierkante logoresultaat en de tweede is het app-/manifesticoon.
- De resterende `iso7010/`-bronbestanden en `iso7010-urls*.json` zijn behouden als bron/provenance. Ook grote cursus-PDF's, geselecteerd logo-concept en de geldige juridische bron-PDF zijn behouden.

### Workspace-opruiming op verzoek

- Verwijderd: de ZIP-veiligheidskopie en de aparte rollbackmap; er is nu geen pre-optimalisatieback-up meer in de workspace.
- De volledige map `uploads/`, ongekozen beeldopties, tijdelijke zoek-/preview-/screenshots, auditbestanden en tijdelijke fontconversies zijn verwijderd.
- Het actieve `TSmartLabs-site/` is behouden; gegenereerde `__pycache__`-bestanden en enkele bevestigde ongebruikte duplicaten/placeholders zijn verwijderd.
- De regeneratieve cachemap `.cache/` is daarna ook verwijderd (ongeveer 689.585.965 bytes, waaronder Playwright-browserbestanden). De geïnstalleerde tools in `.local/` en de kleine `.npm/`-map zijn behouden om de werkomgeving niet te beschadigen. De geselecteerde logo-conceptafbeelding, bronnotities en de geldige AREI-bron-PDF zijn ook behouden.

### Aanvullende verwijzingscontrole (11 december 2026)

- Binnen `voltlab/` verwijderd: twee ongebruikte rastervoorbeelden van het logo (`tsmartlabs-lockup-horizontal-preview.png` en `tsmartlabs-lockup-stacked-preview.png`), de ongebruikte 512px-monogramvariant `assets/app-icons/tsmartlabs-mark-512.png`, en drie niet-geladen oude modulebestanden (`kappen-slijpen.js`, `kappen-slijpen.css` en `hernieuwbaar-woning.js`). Gecontroleerd dat geen projectbron deze bestanden noemt of laadt; de actieve HTML-pagina’s en gebruikte SVG-/app-iconen zijn behouden.
- Buiten het project verwijderd: `AREI-Boek-1-2026-official.pdf` (48.150 bytes). Het bestand was geen PDF maar een HTML-antibotpagina en werd nergens door de website gebruikt. De echte `AREI-Boek-1-2025-mirror.pdf` is behouden.
- Behouden als bron of actief materiaal: `voltlab/LEESMIJ.txt`, `voltlab/TOOLBOX SLIJPSCHIJF.pdf`, `assets/tsmartlabs-lockup-square.svg`, de geldige AREI-bron-PDF, geselecteerde logo-conceptafbeelding en de bronteksten in `work/`.
- Hercontrole na opruiming: 67 JavaScript-bestanden en 39 CSS-bestanden zonder syntax-/parsefouten; 2/2 Node-tests geslaagd; 0 ontbrekende lokale HTML/CSS-verwijzingen.
- De website bevat nu 810 bestanden (96.409.021 bytes; circa 91,94 MiB). `voltlab/assets/` bevat 610 bestanden (circa 85,20 MiB). Deze extra projectopruiming verwijderde 499.033 bytes uit het project; inclusief de ongeldige HTML-download is in totaal 547.183 bytes vrijgemaakt.

## Verificatie bij de oorspronkelijke optimalisatie

- JavaScript-syntax: **69 bestanden gecontroleerd, 0 fouten** (`node --check`).
- Bestaande tests: **2/2 geslaagd** (`plc-sim-core` en `transformator-core`).
- CSS: **40 bestanden geparseerd, 0 parsefouten**.
- HTML/CSS-verwijzingen: 34 HTML-pagina's en 40 CSS-bestanden gecontroleerd; **0 missende lokale verwijzingen**.
- Afbeeldingen: **0 `<img>` zonder `alt`** in de gescande HTML-pagina's.
- WOFF2- en WebP-bestanden zijn via de projectserver op HTTP-status, MIME-type en cacheheaders gecontroleerd.
- Er is geen visuele browser-/apparaat-smoketest uitgevoerd: Playwright/Chromium is niet beschikbaar in deze workspace. De verificatie bestaat uit statische controles, HTTP-tests en pixelvergelijking.

## Test- en previewcommando's

Voer uit vanuit `voltlab/`:

```sh
node --test tests/*.test.js
find . -type f -name '*.js' -print0 | xargs -0 -n1 node --check
python3 serve.py 4194
```

Op Windows kun je voor de preview `py serve.py 4194` gebruiken. Bij het vervangen van een font- of cursusbeeldbestand moet de bijbehorende `?v=`-versie in de CSS of `plc.js` ook worden bijgewerkt.

## Terugzetten

Er is geen Git-repository in de projectmap. Op verzoek zijn de veiligheidskopie en de aparte rollbackmap verwijderd; exacte pre-optimalisatieversies van de aangepaste CSS-, HTML- en JS-bestanden en PLC-PNG's staan daarom niet meer in deze workspace. De originele PLC-cursus-PDF is behouden.
