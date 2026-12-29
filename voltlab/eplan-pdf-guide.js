(() => {
  const STORAGE_KEY = 'tsm-eplan-pdf-checklist-v1';
  const checklist = [
    ['drawings', 'Alle gevraagde tekeningen zijn aanwezig.'],
    ['order', 'De tekeningen staan in de juiste volgorde.'],
    ['symbols', 'Alle symbolen zijn duidelijk leesbaar.'],
    ['components', 'Alle componenten zijn correct benoemd.'],
    ['crossrefs', 'De kruisverwijzingen zijn correct.'],
    ['complete', 'Geen enkele tekening is afgesneden.'],
    ['one-pdf', 'Alle tekeningen staan samen in één PDF-bestand.'],
    ['filename', 'Mijn bestand heeft een duidelijke naam.']
  ];

  let checked = {};
  try {
    checked = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}') || {};
  } catch (error) {}

  let activeMethod = 'eplan';
  const activeStep = { eplan: 0, ilovepdf: 0 };

  function diagram(file, alt) {
    return `<figure class="ep-pdf-visual"><div class="ep-pdf-art"><img src="assets/eplan-gids/pdf/${file}.svg" alt="${alt}" loading="lazy"></div><figcaption><span class="ep-pdf-visual-tag">SCHEMATISCHE ILLUSTRATIE</span><span>Geen schermafbeelding van de software.</span></figcaption></figure>`;
  }

  function eplanNavigatorScreenshot() {
    return `<figure class="ep-pdf-visual ep-pdf-eplan-shot"><div class="ep-pdf-eplan-frame"><div class="ep-pdf-eplan-canvas"><img src="assets/eplan-gids/schermafbeeldingen/eplan-page-navigator-user.png" alt="Echte, door TSM aangeleverde EPLAN-schermafbeelding met de Pagina-navigator links en een meerlijnig schema rechts." loading="lazy"><svg viewBox="0 0 555 602" preserveAspectRatio="none" aria-hidden="true"><rect x="4" y="4" width="408" height="590" rx="4" fill="none" stroke="#a52e2e" stroke-width="6"></rect></svg></div></div><figcaption><span class="ep-pdf-visual-tag live">ECHTE EPLAN-SCHERMAFBEELDING · AANGELEVERD</span><span>De Pagina-navigator is rood omlijnd; de softwareversie kan afwijken.</span><a href="assets/eplan-gids/schermafbeeldingen/eplan-page-navigator-user.png" target="_blank" rel="noopener noreferrer">Vergroot ↗</a></figcaption></figure>`;
  }

  function eplanMultiSelectScreenshot() {
    return `<figure class="ep-pdf-visual ep-pdf-eplan-multiselect"><div class="ep-pdf-eplan-select-frame"><div class="ep-pdf-eplan-select-canvas"><img src="assets/eplan-gids/schermafbeeldingen/eplan-page-multiselect-user.png" alt="Echte, door TSM aangeleverde EPLAN-schermafbeelding waarop vijf tekeningen tegelijk blauw geselecteerd zijn in de Pagina-navigator." loading="lazy"><svg viewBox="0 0 416 243" preserveAspectRatio="none" aria-hidden="true"><rect x="116" y="84" width="216" height="156" rx="5" fill="none" stroke="#a52e2e" stroke-width="5"></rect></svg></div></div><figcaption><span class="ep-pdf-visual-tag live">ECHTE EPLAN-SCHERMAFBEELDING · AANGELEVERD</span><span>De geselecteerde tekeningen zijn rood omlijnd.</span><a href="assets/eplan-gids/schermafbeeldingen/eplan-page-multiselect-user.png" target="_blank" rel="noopener noreferrer">Vergroot ↗</a></figcaption></figure>`;
  }

  function ilovePdfScreenshot() {
    return `<figure class="ep-pdf-visual ep-pdf-visual-live"><div class="ep-pdf-live-frame"><div class="ep-pdf-live-canvas"><img src="assets/eplan-gids/schermafbeeldingen/ilovepdf-merge-live-crop.png" alt="Echte schermafbeelding van de actuele iLovePDF-pagina. De knop Selecteer PDF-bestanden staat centraal." loading="lazy"><svg viewBox="0 0 940 310" preserveAspectRatio="none" aria-hidden="true"><rect x="270" y="158" width="402" height="94" rx="17" fill="none" stroke="#a52e2e" stroke-width="7"></rect></svg></div></div><figcaption><span class="ep-pdf-visual-tag live">ECHTE SCHERMAFBEELDING · iLovePDF</span><span>De knop is rood omkaderd. De website kan veranderen.</span><a href="https://www.ilovepdf.com/nl/pdf-samenvoegen" target="_blank" rel="noopener noreferrer">Open iLovePDF ↗</a></figcaption></figure>`;
  }

  const methods = {
    eplan: {
      number: '01',
      name: 'Methode 1',
      title: 'Rechtstreeks vanuit EPLAN',
      badge: 'SNELSTE ROUTE',
      intro: 'Print de geselecteerde pagina’s samen naar één PDF. Dit is meestal de eenvoudigste methode.',
      warning: '',
      steps: [
        {
          title: 'Open je project',
          text: 'Start EPLAN en open het juiste project. Zoek links de Pagina-navigator en controleer of alle gevraagde tekeningen aanwezig zijn.',
          tip: 'Print vanuit de Pagina-navigator, zodat je de gewenste projectpagina’s kunt selecteren.',
          visual: eplanNavigatorScreenshot()
        },
        {
          title: 'Selecteer meerdere tekeningen',
          text: 'Klik op de eerste tekening. Houd <strong>Ctrl</strong> ingedrukt en klik op elke andere tekening die je nodig hebt. Laat Ctrl pas los wanneer alles geselecteerd is.',
          tip: 'Met Shift selecteer je een aaneengesloten reeks. Controleer dat alleen de gevraagde pagina’s gemarkeerd zijn.',
          visual: eplanMultiSelectScreenshot()
        },
        {
          title: 'Open Afdrukken',
          text: 'Laat de selectie in de Pagina-navigator staan. Druk op <strong>Ctrl + P</strong> of kies <strong>Bestand → Afdrukken</strong>.',
          tip: 'Controleer vóór je verdergaat dat de pagina’s nog geselecteerd zijn.',
          visual: diagram('eplan-print', 'Schematische illustratie van Bestand, Afdrukken en de sneltoets Ctrl plus P.')
        },
        {
          title: 'Kies de juiste instellingen',
          text: 'Kies bij Printer <strong>Microsoft Print to PDF</strong>. Kies bij Pagina’s <strong>Marker (geselecteerde pagina’s)</strong> en stel Exemplaren in op <strong>1</strong>. Controleer in het afdrukvoorbeeld het aantal pagina’s en de volgorde.',
          tip: 'Kies niet Gehele project. Ontbreekt Microsoft Print to PDF? Gebruik dan de PDF-printer die jouw school heeft goedgekeurd.',
          visual: diagram('eplan-settings', 'Schematische illustratie met Microsoft Print to PDF, Pagina’s: Marker (geselecteerde pagina’s), één exemplaar en afdrukvoorbeeld.')
        },
        {
          title: 'Sla één PDF op',
          text: 'Klik op Afdrukken. Kies een map en geef het bestand een duidelijke naam, bijvoorbeeld <strong>5EI_Achternaam_Voornaam_Motorschakelingen.pdf</strong>. Klik op Opslaan.',
          tip: 'Vervang Achternaam en Voornaam door je eigen gegevens en controleer dat de bestandsnaam eindigt op .pdf.',
          visual: diagram('eplan-save', 'Schematische illustratie van het PDF-opslaanvenster met een duidelijke bestandsnaam en de knop Opslaan.')
        },
        {
          title: 'Open en controleer je PDF',
          text: 'Open het PDF-bestand dat je net hebt opgeslagen. Blader door alle pagina’s en controleer of ze volledig, leesbaar en in de juiste volgorde zijn.',
          tip: 'Controleer ook de componentbenamingen en kruisverwijzingen. Pas daarna dien je het bestand in.',
          visual: diagram('eplan-check', 'Schematische illustratie van drie PDF-pagina’s en een controlelijst voor volgorde, leesbaarheid en volledige afdruk.')
        }
      ]
    },
    ilovepdf: {
      number: '02',
      name: 'Methode 2',
      title: 'Afzonderlijke PDF’s samenvoegen met iLovePDF',
      badge: 'VOOR LOSSE PDF’S',
      intro: 'Gebruik deze methode als je elke tekening al als een apart PDF-bestand hebt opgeslagen.',
      warning: 'iLovePDF is een externe online dienst. Upload tekeningen alleen als dat volgens de schoolafspraken mag. Twijfel je? Gebruik Methode 1 of vraag welke schoolsoftware je mag gebruiken.',
      steps: [
        {
          title: 'Sla elke tekening apart op',
          text: 'Selecteer één tekening in de Pagina-navigator en open Bestand → Afdrukken (Ctrl + P). Kies Microsoft Print to PDF, stel Exemplaren in op 1 en klik op Afdrukken. Sla de PDF op en herhaal dit voor elke tekening.',
          tip: 'Kies bij Pagina’s Huidige pagina als je vanuit de editor afdrukt, of Marker (geselecteerde pagina’s) als je in de Pagina-navigator hebt geselecteerd. Gebruik herkenbare namen zoals Tekening_01.pdf, Tekening_02.pdf en Tekening_03.pdf en bewaar ze in één map.',
          visual: diagram('merge-individual', 'Schematische illustratie: één EPLAN-tekening wordt per keer opgeslagen als aparte PDF-bestanden.')
        },
        {
          title: 'Open iLovePDF',
          text: 'Open de pagina <strong>PDF samenvoegen</strong>. Klik op <strong>Selecteer PDF-bestanden</strong> om PDF’s van je computer te kiezen.',
          tip: 'De rode omlijning wijst de knop aan. De echte website kan later iets veranderen.',
          visual: ilovePdfScreenshot()
        },
        {
          title: 'Voeg je bestanden toe',
          text: 'Zoek de map met je PDF’s. Selecteer alle tekeningen die je moet samenvoegen en klik op <strong>Openen</strong>.',
          tip: 'Op Windows kun je Ctrl ingedrukt houden om losse bestanden te kiezen. Gebruik Ctrl + A alleen als de map uitsluitend de juiste PDF’s bevat.',
          visual: diagram('merge-select', 'Schematische illustratie van een bestandsvenster waarin drie PDF-tekeningen zijn geselecteerd.')
        },
        {
          title: 'Zet ze in de juiste volgorde',
          text: 'Controleer de volgorde van de PDF-bestanden. Sleep een bestand met de muis naar de juiste plaats als de volgorde niet klopt.',
          tip: 'Gebruik de afgesproken volgorde, bijvoorbeeld Tekening_01, Tekening_02 en Tekening_03.',
          visual: diagram('merge-order', 'Schematische illustratie van drie PDF-bestanden die naar de juiste volgorde worden gesleept.')
        },
        {
          title: 'Voeg samen en download',
          text: 'Controleer de volgorde nog één keer. Klik op <strong>PDF’s samenvoegen</strong>. Wacht tot het bestand klaar is en download de samengevoegde PDF.',
          tip: 'De knop kan op de website ook als “PDF samenvoegen” of “Merge PDF” worden weergegeven.',
          visual: diagram('merge-button', 'Schematische illustratie met drie PDF-bestanden en de rood gemarkeerde knop PDF’s samenvoegen.')
        },
        {
          title: 'Open en controleer je bestand',
          text: 'Open de gedownloade PDF. Controleer of alle tekeningen aanwezig zijn en in de juiste volgorde staan. Hernoem het bestand bijvoorbeeld naar <strong>5EI_Achternaam_Voornaam_Motorschakelingen.pdf</strong>.',
          tip: 'Je dient uiteindelijk één PDF-bestand in, niet de losse bronbestanden.',
          visual: diagram('merge-download', 'Schematische illustratie van één gedownloade PDF met meerdere pagina’s en een downloadknop.')
        }
      ]
    }
  };

  function markup() {
    return `<section class="panel ep-pdf-guide-panel"><div class="ep-pdf-important"><strong>Belangrijk</strong>Alle gevraagde tekeningen moeten samen in één PDF-bestand worden ingediend.</div><div id="pdfGuideRoot"></div></section>`;
  }

  function checklistMarkup() {
    const count = checklist.filter(([id]) => !!checked[id]).length;
    return `<section class="ep-pdf-check" aria-labelledby="pdf-check-title"><div class="ep-pdf-check-head"><div><span class="ep-pdf-guide-kicker">LAATSTE STAP</span><h3 id="pdf-check-title">Eindcontrole</h3></div><span id="pdfCheckCount" aria-live="polite">${count} van ${checklist.length} gecontroleerd</span></div><p class="ep-pdf-check-intro">Vink elk punt af nadat je het in je PDF hebt gecontroleerd.</p><ul class="ep-pdf-checklist">${checklist.map(([id, text]) => `<li><label><input type="checkbox" data-pdf-check="${id}" ${checked[id] ? 'checked' : ''}><span>${text}</span></label></li>`).join('')}</ul><div id="pdfChecklistDone" class="ep-pdf-check-done" ${count === checklist.length ? '' : 'hidden'}><strong>Klaar!</strong> Je kunt je PDF-bestand indienen.</div><p class="ep-pdf-final-reminder"><strong>Onthoud:</strong> je dient altijd één PDF-bestand in met alle gevraagde tekeningen. Controleer het bestand voordat je het indient.</p></section>`;
  }

  function sourceMarkup() {
    return `<details class="ep-pdf-sources"><summary>Officiële bronnen en versie-info</summary><ul><li><a href="https://www.eplan.help/nl-nl/Infoportal/Content/Plattform/2026/Content/htm/printgui_h_drucken.htm" target="_blank" rel="noopener noreferrer">EPLAN 2026 · Pagina’s afdrukken ↗</a></li><li><a href="https://www.eplan.help/nl-nl/Infoportal/Content/Plattform/2026/Content/htm/printgui_d_drucken.htm" target="_blank" rel="noopener noreferrer">EPLAN 2026 · Dialoogvenster Afdrukken ↗</a></li><li><a href="https://blog.eplan.co.uk/how-to-export-an-eplan-project-to-pdf-9" target="_blank" rel="noopener noreferrer">EPLAN · PDF-export ↗</a></li><li><a href="https://www.ilovepdf.com/nl/pdf-samenvoegen" target="_blank" rel="noopener noreferrer">iLovePDF · PDF-bestanden samenvoegen ↗</a></li><li><a href="https://www.ilovepdf.com/blog/how-to-merge-pdf-files" target="_blank" rel="noopener noreferrer">iLovePDF · Handleiding PDF’s samenvoegen ↗</a></li></ul><p>De EPLAN-schermafbeeldingen bij stap 1 en 2 zijn door TSM aangeleverd. De overige EPLAN-beelden zijn schema’s, geen schermafbeeldingen. De interface kan per versie, taal of schoolinstelling verschillen.</p></details>`;
  }

  function render() {
    const root = document.querySelector('#pdfGuideRoot');
    if (!root) return;
    const method = methods[activeMethod];
    const steps = method.steps;
    const index = Math.min(activeStep[activeMethod], steps.length - 1);
    const step = steps[index];
    const isLast = index === steps.length - 1;
    const percent = Math.round(((index + 1) / steps.length) * 100);

    root.innerHTML = `<div class="ep-pdf-method-picker" aria-label="Kies een werkwijze">${Object.entries(methods).map(([key, item]) => `<button type="button" class="ep-pdf-method-card ${key === activeMethod ? 'active' : ''}" data-pdf-method="${key}" aria-pressed="${key === activeMethod}"><span class="ep-pdf-method-number">${item.number}</span><span class="ep-pdf-method-name">${item.name}</span><strong>${item.title}</strong><small>${item.badge}</small></button>`).join('')}</div><div class="ep-pdf-method-summary"><p>${method.intro}</p>${method.warning ? `<div class="ep-pdf-warning"><strong>Let op</strong>${method.warning}</div>` : ''}</div><div class="ep-pdf-progress-row"><span>STAP ${index + 1} / ${steps.length}</span><div class="ep-pdf-progress" role="progressbar" aria-label="Voortgang van de gekozen methode" aria-valuemin="1" aria-valuemax="${steps.length}" aria-valuenow="${index + 1}"><i style="width:${percent}%"></i></div></div><article class="ep-pdf-step" aria-live="polite"><div class="ep-pdf-step-visual">${step.visual}</div><div class="ep-pdf-step-copy"><span class="ep-pdf-guide-kicker">${method.name.toUpperCase()} · STAP ${index + 1}</span><h3 tabindex="-1">${step.title}</h3><div class="ep-pdf-step-text">${step.text}</div>${step.tip ? `<div class="ep-pdf-step-tip"><strong>Tip</strong>${step.tip}</div>` : ''}</div></article><nav class="ep-pdf-step-nav" aria-label="Navigatie binnen de methode"><button type="button" class="ep-pdf-step-button secondary" data-pdf-action="previous" ${index === 0 ? 'disabled' : ''}>← Vorige stap</button><span>Stap ${index + 1} van ${steps.length}</span><button type="button" class="ep-pdf-step-button primary" data-pdf-action="next" ${isLast ? 'disabled' : ''}>${isLast ? 'Laatste stap' : 'Volgende stap →'}</button></nav>${isLast ? checklistMarkup() : ''}${sourceMarkup()}`;
  }

  function handleClick(event) {
    const methodButton = event.target.closest('[data-pdf-method]');
    if (methodButton) {
      activeMethod = methodButton.dataset.pdfMethod;
      activeStep[activeMethod] = 0;
      render();
      document.querySelector('.ep-pdf-step-copy h3')?.focus({ preventScroll: true });
      return true;
    }

    const actionButton = event.target.closest('[data-pdf-action]');
    if (!actionButton) return false;
    const lastIndex = methods[activeMethod].steps.length - 1;
    if (actionButton.dataset.pdfAction === 'previous') activeStep[activeMethod] = Math.max(0, activeStep[activeMethod] - 1);
    if (actionButton.dataset.pdfAction === 'next') activeStep[activeMethod] = Math.min(lastIndex, activeStep[activeMethod] + 1);
    render();
    document.querySelector('.ep-pdf-step-copy h3')?.focus({ preventScroll: true });
    return true;
  }

  function handleChange(event) {
    const input = event.target.closest('[data-pdf-check]');
    if (!input) return false;
    checked[input.dataset.pdfCheck] = input.checked;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(checked));
    } catch (error) {}
    const count = checklist.filter(([id]) => !!checked[id]).length;
    const countEl = document.querySelector('#pdfCheckCount');
    const doneEl = document.querySelector('#pdfChecklistDone');
    if (countEl) countEl.textContent = `${count} van ${checklist.length} gecontroleerd`;
    if (doneEl) doneEl.hidden = count !== checklist.length;
    return true;
  }

  window.EplanPdfGuide = { markup, render, handleClick, handleChange };
})();
