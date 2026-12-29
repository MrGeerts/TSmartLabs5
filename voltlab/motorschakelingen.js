/* TSmartLabs · Module 16 · heropgebouwde leerroute en live EPLAN-trainer */
(() => {
  'use strict';
  const $ = (q, root=document) => root.querySelector(q);
  const esc = (v) => String(v).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const chapters = [
    'Start & veiligheid', 'Motor & componenten', 'Directe start & zelfhouding', 'Typeplaat & ster-driehoek',
    'Draairichting omkeren', 'Beveiliging & foutzoeken', 'Opbouw & eindcontrole', 'Live EPLAN-trainer',
    'Frequentieregelaar'
  ];
  const progressKey = 'tsm-m16-progress-comprehensive-v4';
  const learningTracker = window.TSMLearningTracker;
  const learningCatalog = learningTracker?.getModuleCatalog('M16');
  const lessonIds = learningCatalog?.lessons.map(lesson => lesson.id) || [];
  const selfEvaluationOptions = learningTracker?.SELF_EVALUATIONS || [];
  const remapOldProgress = values => [values[0],values[1],values[3],values[4],values[5],values[6],values[7],values[2]].map(Boolean);
  let completed = [];
  try {
    const current = JSON.parse(localStorage.getItem(progressKey) || 'null');
    if (Array.isArray(current) && current.length === chapters.length) completed = current.map(Boolean);
    else {
      completed = Array(chapters.length).fill(false);
      const previousV3 = JSON.parse(localStorage.getItem('tsm-m16-progress-comprehensive-v3') || 'null');
      if (Array.isArray(previousV3) && previousV3.length === 8) completed = [...previousV3.map(Boolean), false];
      else {
        // Preserve the earlier lesson order, moving the former third item to lesson 08.
        const previousV2 = JSON.parse(localStorage.getItem('tsm-m16-progress-comprehensive-v2') || 'null');
        const previousLegacy = JSON.parse(localStorage.getItem('tsm-m16-progress-rebuilt-v1') || 'null');
        const previous = Array.isArray(previousV2) && previousV2.length === 8 ? previousV2 : previousLegacy;
        if (Array.isArray(previous) && previous.length === 8) completed = [...remapOldProgress(previous), false];
      }
    }
  } catch (_) { completed = Array(chapters.length).fill(false); }
  if (!Array.isArray(completed) || completed.length !== chapters.length) completed = Array(chapters.length).fill(false);
  function initialLessonIndex(){
    let requestedStart=null;
    try { requestedStart=new URLSearchParams(window.location.search||'').get('start'); } catch (_) {}
    if(requestedStart==='begin')return 0;
    if(requestedStart){const requestedIndex=lessonIds.indexOf(requestedStart);return requestedIndex>=0?requestedIndex:0;}
    const saved=learningTracker?.getModuleLastPosition('M16',localStorage);
    const savedIndex=saved?lessonIds.indexOf(saved.lessonId):-1;
    return savedIndex>=0?savedIndex:0;
  }
  let selected = initialLessonIndex();
  let trainerSchema = 's1';
  let trainerState = null;
  let zoom = 1;
  let fitZoom = 1;
  let clock = 0;
  let animationTimer = null;
  let momentaryTimer = null;
  let diagramPressedAction = null;
  let diagramPressSource = null;
  let diagramPointerId = null;
  let diagramPressKey = null;
  let diagramPressStartedAt = 0;
  let diagramReleaseListenersBound = false;
  let trainerFullscreenKeyHandler = null;
  let trainerFullscreenNoticeTimer = null;
  const DIAGRAM_PRESS_MS = 180;
  const START_ACTIONS = new Set(['start','startR','startL']);
  const PLAN_W = 2105, PLAN_H = 1489;
  let componentImageDialog = null;
  let nameplateDialog = null;
  let lessonZoomDelegationBound = false;
  let selfEvaluationDelegationBound = false;
  const schemaInfo = {
    s1:{title:'Schema 1 · Motor in STER', asset:'assets/eplan-new/s1.jpg', start:'S2', stop:'S1', mode:'startstop', delay:0,
      hint:'Live EPLAN-canvas: S2 start K1; K1 13–14 houdt zichzelf vast. S1 of S0 stopt de motor. De motorwikkelingen staan in ster. De losse E in de tekening is het bedieningsteken, niet deel van referentie S1 of S2.',
      lesson:'K1 schakelt de drie fasen; de sterverbinding staat in de vermogenskring.'},
    s2:{title:'Schema 2 · Motor in DRIEHOEK', asset:'assets/eplan-new/s2.jpg', start:'S2', stop:'S1', mode:'startstop', delay:0,
      hint:'Live EPLAN-canvas: S2 start K1; K1 13–14 houdt zichzelf vast. S1 of S0 stopt de motor. De motorwikkelingen staan in driehoek. De losse E in de tekening is het bedieningsteken, niet deel van referentie S1 of S2.',
      lesson:'K1 schakelt de voeding; controleer of de driehoekschakeling bij typeplaat en netspanning past.'},
    s3:{title:'Schema 3 · Lampen in STER-DRIEHOEK', asset:'assets/eplan-new/s3.jpg?v=s3-k3-label-20261214-v1', start:'S2', stop:'S1', mode:'yd', delay:4,
      hint:'Live EPLAN-canvas voor de lampendemonstratie: K4 vormt de sterstart. Na de timer valt K4 af en trekt K3 aan voor driehoek. De losse E in het blad is het bedieningsteken, niet deel van de referentie S1 of S2.',
      lesson:'De lampen maken de omschakeling zichtbaar. De motorvariant staat op schema 4.'},
    s4:{title:'Schema 4 · Motor in STER-DRIEHOEK', asset:'assets/eplan-new/s4.jpg?v=s4-corrected-20261211', start:'S2', stop:'S1', mode:'yd', delay:4,
      hint:'Schema 4 is het live EPLAN-canvas. Start met S2: K1 trekt aan, K2 begint de tijd te tellen en K4 vormt de sterstart. Na de ingestelde tijd schakelt K2 over; K4 valt af en K3 vormt driehoek. Stop met S1 of S0. De losse E in de tekening hoort bij het bedieningsteken, niet bij S1 of S2.',
      lesson:'De nieuwe tekening is intern consistent: K2 55–56 voedt via K3-NC de K4-stercontactor; na de tijdomschakeling voedt K2 67–68 via K4-NC de K3-driehoekcontactor.'},
    s5:{title:'Schema 5 · STER-DRIEHOEK LINKS-RECHTS', asset:'assets/eplan-new/s5.jpg?v=s5-corrected-20261211', start:'S2/S3', stop:'S1', mode:'direction', delay:3,
      hint:'Live EPLAN-canvas: S2 kiest rechts en S3 links. K1/K2 zijn elektrisch vergrendeld; K5 is ster, K4 driehoek en K3 de tijdsturing. De losse E in de tekening is het bedieningsteken, niet deel van S1, S2 of S3.',
      lesson:'Start eerst één richting. De andere start wordt geblokkeerd tot je stopt; K5 ster valt af vóór K4 driehoek aantrekt.'}
  };
  // Overlay targets are the blade centres measured in each source EPLAN render.
  const specs = {
    s1:{contacts:[
      ['S0',502,546,'nc','!nood','S0 · noodstop NC 11–12'],['S1',502,647,'nc','!stop','S1 · stop NC 11–12'],
      ['S2',502,849,'no','s2','S2 · start NO 13–14'],['K1-13-14',642,849,'no','k1','K1 · zelfhouding 13–14']
    ],main:{k1:[[1337,867],[1377,867],[1417,867]]}},
    s2:{contacts:[
      ['S0',520,546,'nc','!nood','S0 · noodstop NC 11–12'],['S1',520,647,'nc','!stop','S1 · stop NC 11–12'],
      ['S2',520,849,'no','s2','S2 · start NO 13–14'],['K1-13-14',650,849,'no','k1','K1 · zelfhouding 13–14']
    ],main:{k1:[[1357,847],[1397,847],[1437,847]]}},
    s3:{contacts:[
      ['S0',341,566,'nc','!nood','S0 · noodstop NC 11–12'],['S1',341,726,'nc','!stop','S1 · stop NC 11–12'],['S2',341,847,'no','s2','S2 · start NO 13–14'],
      ['K1-13-14',420,847,'no','k1','K1 · zelfhouding NO 13–14'],['K1-23-24',540,847,'no','k1','K1 · tijdrelaisvoeding NO 23–24'],
      ['K2-67-68',661,948,'no','timerNO','K2 · NO 67–68 · naar K3-driehoek'],['K2-55-56',782,948,'nc','timerNC','K2 · NC 55–56 · naar K4-ster'],
      ['K4-11-12',661,1028,'nc','k4nc','K4 · NC-vergrendeling 11–12'],['K3-11-12',782,1028,'nc','k3nc','K3 · NC-vergrendeling 11–12']
    ],main:{k1:[[1357,706],[1397,706],[1437,706]],k3:[[1557,706],[1597,706],[1637,706]],k4:[[1757,706],[1797,706],[1837,706]]}}, 
    s4:{contacts:[
      ['S0',344,546,'nc','!nood','S0 · noodstop NC 11–12'],['S1',344,707,'nc','!stop','S1 · stop NC 11–12'],['S2',344,827,'no','s2','S2 · start NO 13–14'],
      ['K1-13-14',424,827,'no','k1','K1 · zelfhouding NO 13–14'],['K1-23-24',544,827,'no','k1','K1 · tijdrelaisvoeding NO 23–24'],
      ['K2-67-68',671,927,'no','timerNO','K2 · NO 67–68 · naar K3-driehoek'],['K2-55-56',791,927,'nc','timerNC','K2 · NC 55–56 · naar K4-ster'],
      ['K4-11-12',671,1007,'nc','k4nc','K4 · NC-vergrendeling 11–12'],['K3-11-12',791,1007,'nc','k3nc','K3 · NC-vergrendeling 11–12']
    ],main:{k1:[[1357,767],[1397,767],[1437,767]],k3:[[1557,767],[1597,767],[1637,767]],k4:[[1757,767],[1797,767],[1837,767]]}}, 
    s5:{contacts:[
      ['S0',320,526,'nc','!nood','S0 · noodstop NC 11–12'],['S1',320,682,'nc','!stop','S1 · stop NC 11–12'],
      ['S2',320,808,'no','s2','S2 · start rechts NO 13–14'],['K1-13-14',420,808,'no','k1','K1 · zelfhouding rechts 13–14'],
      ['S3',520,808,'no','s3','S3 · start links NO 13–14'],['K2-13-14',620,808,'no','k2','K2 · zelfhouding links 13–14'],
      ['K1-23-24',700,808,'no','run','K1 · tijdrelaisvoeding NO 23–24'],['K2-23-24',820,808,'no','run','K2 · tijdrelaisvoeding NO 23–24'],
      ['K2-direction-lock',320,982,'nc','!k2','K2 · richtingsvergrendeling NC'],['K1-direction-lock',520,982,'nc','!k1','K1 · richtingsvergrendeling NC'],
      ['K3-67-68',820,918,'no','timerNO','K3 · NO 67–68 · omschakeling'],['K3-55-56',970,918,'nc','timerNC','K3 · NC 55–56 · sterstart'],
      ['K5-star-lock',820,982,'nc','k5nc','K5 · NC-vergrendeling ster'],['K4-delta-lock',970,982,'nc','k4nc','K4 · NC-vergrendeling driehoek']
    ],main:{k2:[[1136,525],[1176,525],[1216,525]],k1:[[1337,525],[1377,525],[1417,525]],k4:[[1537,886],[1577,886],[1617,886]],k5:[[1737,886],[1777,886],[1817,886]]}}
  };
  const controlWireTargets={
    s1:{
      S0:{x:500.5,top:525,bottom:567},S1:{x:500.5,top:625,bottom:667},S2:{x:500.5,top:826,bottom:868},'K1-13-14':{x:640.5,top:826,bottom:868}
    },
    s2:{
      S0:{x:520.5,top:525,bottom:567},S1:{x:520.5,top:625,bottom:667},S2:{x:520.5,top:826,bottom:868},'K1-13-14':{x:660.5,top:825,bottom:868}
    },
    s3:{
      S0:{x:340.5,top:545,bottom:587},S1:{x:340.5,top:705,bottom:747},S2:{x:340.5,top:826,bottom:868},
      'K1-13-14':{x:420.5,top:826,bottom:867},'K1-23-24':{x:540.5,top:826,bottom:868},
      'K2-67-68':{x:661,top:925,bottom:968},'K2-55-56':{x:781.5,top:926,bottom:968},
      'K4-11-12':{x:660.5,top:1006,bottom:1048},'K3-11-12':{x:781.5,top:1006,bottom:1048}
    },
    s4:{
      S0:{x:340.5,top:525,bottom:567},S1:{x:340.5,top:685,bottom:727},S2:{x:340.5,top:806,bottom:847},
      'K1-13-14':{x:420.5,top:806,bottom:847},'K1-23-24':{x:540.5,top:806,bottom:847},
      'K2-67-68':{x:660.5,top:906,bottom:948},'K2-55-56':{x:781.5,top:906,bottom:948},
      'K4-11-12':{x:660.5,top:986,bottom:1028},'K3-11-12':{x:781.5,top:986,bottom:1028}
    },
    s5:{
      S0:{x:320.5,top:505,bottom:547},S1:{x:320.5,top:665,bottom:707},S2:{x:320.5,top:785,bottom:828},
      'K1-13-14':{x:400.5,top:785,bottom:828},S3:{x:520.5,top:785,bottom:828},'K2-13-14':{x:600.5,top:785,bottom:828},
      'K1-23-24':{x:701.5,top:785,bottom:829},'K2-23-24':{x:821.5,top:785,bottom:828},
      'K2-direction-lock':{x:320.5,top:966,bottom:1008},'K1-direction-lock':{x:520.5,top:966,bottom:1008},
      'K3-67-68':{x:821.5,top:886,bottom:928},'K3-55-56':{x:941.5,top:884,bottom:929},
      'K5-star-lock':{x:821.5,top:966,bottom:1008},'K4-delta-lock':{x:941.5,top:966,bottom:1009}
    }
  };
  function componentFigure(img,alt,caption){
    return `<figure class="ms-component-photo"><button type="button" class="ms-component-photo-open" data-image-zoom aria-haspopup="dialog" aria-label="${esc(`Vergroot afbeelding: ${caption}`)}"><img src="${esc(img)}" alt="${esc(alt)}" loading="lazy" decoding="async"></button><figcaption>${esc(caption)}</figcaption></figure>`;
  }
  function card(title,code,img,copy,details=[],caption='Productbeeld / functieschema',subImage=null){
    const detailBlock = details.length ? `<ul class="ms-component-details">${details.map(item=>`<li>${esc(item)}</li>`).join('')}</ul>` : '';
    const media=`<div class="ms-component-media${subImage?' ms-component-media--pair':''}">${componentFigure(img,title,caption)}${subImage?componentFigure(subImage.src,subImage.alt||title,subImage.caption):''}</div>`;
    return `<article class="ms-component-card"><div class="ms-component-top"><span class="ms-code">${esc(code)}</span><div><h3>${esc(title)}</h3><small>Herken het toestel · lees de klemmen</small></div></div>${media}<p>${esc(copy)}</p>${detailBlock}</article>`;
  }
  function ensureComponentImageDialog(){
    if(componentImageDialog&&componentImageDialog.isConnected)return componentImageDialog;
    const dialog=document.createElement('dialog');
    dialog.id='m16ComponentImageDialog';
    dialog.className='ms-component-lightbox';
    dialog.setAttribute('aria-labelledby','m16ComponentLightboxTitle');
    dialog.innerHTML=`<div class="ms-component-lightbox-shell"><header class="ms-component-lightbox-head"><div><span>COMPONENTEN · UITVERGROOT</span><h2 id="m16ComponentLightboxTitle">Afbeelding uit de module</h2></div><button type="button" data-image-zoom-close aria-label="Afbeelding sluiten">×</button></header><img class="ms-component-lightbox-image" data-image-zoom-src alt=""><footer class="ms-component-lightbox-foot"><p data-image-zoom-caption></p><small>Sluiten: druk op Esc, klik buiten de afbeelding of gebruik ×.</small></footer></div>`;
    document.body.appendChild(dialog);
    const close=()=>{if(typeof dialog.close==='function'&&dialog.open)dialog.close();else dialog.removeAttribute('open');};
    dialog.querySelector('[data-image-zoom-close]').addEventListener('click',close);
    dialog.addEventListener('click',event=>{if(event.target===dialog)close();});
    componentImageDialog=dialog;
    return dialog;
  }
  function openComponentImage(button){
    const image=button.querySelector('img');if(!image)return;
    const dialog=ensureComponentImageDialog();
    const zoomImage=dialog.querySelector('[data-image-zoom-src]');
    zoomImage.src=image.currentSrc||image.src;
    zoomImage.alt=image.alt;
    dialog.querySelector('[data-image-zoom-caption]').textContent=button.dataset.imageCaption||button.closest('figure')?.querySelector('figcaption')?.textContent.trim()||image.alt;
    if(typeof dialog.showModal==='function')dialog.showModal();else dialog.setAttribute('open','');
    dialog.querySelector('[data-image-zoom-close]').focus();
  }
  function ensureNameplateDialog(){
    if(nameplateDialog&&nameplateDialog.isConnected)return nameplateDialog;
    const dialog=document.createElement('dialog');
    dialog.id='m16NameplateDialog';
    dialog.className='ms-nameplate-lightbox';
    dialog.setAttribute('aria-labelledby','m16NameplateLightboxTitle');
    dialog.innerHTML=`<div class="ms-nameplate-lightbox-shell"><header class="ms-nameplate-lightbox-head"><div><span>VOORBEELDPLAAT · UITVERGROOT</span><h2 id="m16NameplateLightboxTitle">Typeplaat</h2></div><button type="button" data-nameplate-close aria-label="Typeplaat sluiten">×</button></header><div class="ms-nameplate-lightbox-stage" data-nameplate-stage></div><footer class="ms-nameplate-lightbox-foot"><small>Sluiten met Esc, klik buiten de plaat of gebruik ×.</small></footer></div>`;
    document.body.appendChild(dialog);
    const close=()=>{if(typeof dialog.close==='function'&&dialog.open)dialog.close();else dialog.removeAttribute('open');};
    dialog.querySelector('[data-nameplate-close]').addEventListener('click',close);
    dialog.addEventListener('click',event=>{if(event.target===dialog)close();});
    nameplateDialog=dialog;
    return dialog;
  }
  function openNameplate(button){
    const plate=button.closest('.ms-motor-plate');if(!plate)return;
    const dialog=ensureNameplateDialog();
    const title=plate.querySelector('figcaption')?.textContent.trim()||'Voorbeeld typeplaat';
    const clone=plate.cloneNode(true);
    clone.classList.add('ms-motor-plate--enlarged');
    clone.querySelector('[data-nameplate-zoom]')?.remove();
    dialog.querySelector('#m16NameplateLightboxTitle').textContent=title;
    dialog.querySelector('[data-nameplate-stage]').replaceChildren(clone);
    if(typeof dialog.showModal==='function')dialog.showModal();else dialog.setAttribute('open','');
    dialog.querySelector('[data-nameplate-close]').focus();
  }
  function motorPlate(title,rows,caption){
    return `<figure class="ms-motor-plate"><div class="ms-plate-header"><span>3~</span><b>ASYNCHROONMOTOR · M1</b><span>IEC</span></div><figcaption>${esc(title)}</figcaption><table><tbody>${rows.map(([label,value])=>`<tr><th>${esc(label)}</th><td>${esc(value)}</td></tr>`).join('')}</tbody></table><div class="ms-plate-foot">Voorbeeldplaat · ${esc(caption)}</div><button class="ms-plate-zoom" type="button" data-nameplate-zoom aria-haspopup="dialog" aria-label="Vergroot voorbeeldplaat: ${esc(title)}">⤢ Vergroot typeplaat</button></figure>`;
  }
  function realMotorPlate(){
    return `<section class="ms-real-motor-plate" aria-label="Echte typeplaat op een driefasige inductiemotor">
      <figure class="ms-real-plate-photo"><button type="button" data-image-zoom data-image-caption="Echte Malmbergs-motorplaat op de motorbehuizing · Olgailga2 / Wikimedia Commons · CC0 1.0" aria-haspopup="dialog" aria-label="Vergroot de foto van de echte Malmbergs-motorplaat"><img src="assets/motorschakelingen/motor-typeplaat-malmbergs.jpg" alt="Echte aluminium typeplaat op de behuizing van een Malmbergs driefasige inductiemotor. De plaat vermeldt 0,37 kilowatt en 230/400 volt delta/ster." loading="lazy" decoding="async"></button><figcaption><span>Echte typeplaat op de motorbehuizing · tik of klik op de foto om te vergroten</span><a href="https://commons.wikimedia.org/wiki/File:Motor_nameplate_Malmbergs.jpg" target="_blank" rel="noopener noreferrer">Foto: Olgailga2 / Wikimedia Commons · CC0 1.0</a></figcaption></figure>
      <div class="ms-real-plate-reading"><span class="ms-real-plate-kicker">ECHTE MOTORPLAAT · MALMBERGS</span><h3>230/400 V · Δ/Y</h3><p>De waarden staan echt op een motorplaat; lees de spanningen steeds in de volgorde die bij de aansluiting hoort.</p><dl><div><dt>Vermogen</dt><dd>0,37 kW</dd></div><div><dt>Stroom Δ / Y</dt><dd>1,67 / 0,97 A</dd></div><div><dt>Frequentie</dt><dd>50 Hz</dd></div><div><dt>Toerental</dt><dd>2730 min⁻¹</dd></div></dl><div class="ms-real-plate-callout"><b>Wat betekent dit op een 400 V-net?</b><p>De plaat geeft 400 V bij Y aan: elke wikkeling krijgt dan ongeveer 230 V. De Δ-spanning is 230 V, dus deze motor mag niet in Δ op een 400 V-net draaien en is geen 400 V-ster-driehoekstartmotor.</p></div></div>
    </section>`;
  }
  function motorSources(){return `<details class="ms-sources"><summary>Fabrikantbronnen en verdere lectuur</summary><ul><li><a href="https://library.e.abb.com/public/ccc84a874962bb7fc1257dd9003654a4/Standard_LV_Motors_Manual_ML_01_2009%20Rev%20D.pdf" target="_blank" rel="noopener noreferrer">ABB · Low Voltage Motors manual — naamplaat en klemmenbord</a></li><li><a href="https://library.e.abb.com/public/2985284834bcff7fc1256f3a00274038/1SFC132002M0201.pdf" target="_blank" rel="noopener noreferrer">ABB · Softstarter handbook — motoren en ster-driehoekstart</a></li><li><a href="https://www.se.com/be/en/product/GV2ME14/motor-circuit-breaker-tesys-deca-3p-6-to-10a-thermal-magnetic-screw-clamp-terminals-button-control/" target="_blank" rel="noopener noreferrer">Schneider Electric · GV2ME14 motorbeveiligingsschakelaar</a></li><li><a href="https://www.se.com/be/en/product/LADT2/time-delay-contact-blocktesys-deca1no+1ncondelay-130sfront/" target="_blank" rel="noopener noreferrer">Schneider Electric · LADT2 tijdvertragend hulpcontactblok</a></li></ul><p>Gebruik bij een echte opstelling steeds de typeplaat, het originele EPLAN-schema en de handleiding van de aanwezige uitvoering. De waarden in de oefenplaat zijn illustratief.</p></details>`;}
  function powerPath(){return `<figure class="ms-power-path" role="img" aria-label="Functioneel overzicht van een driefasige motorvermogenskring"><div class="ms-path-label">VERMOGENSKRING · FUNCTIEOVERZICHT</div><div class="ms-power-flow"><span class="ms-flow-node source"><b>L1 · L2 · L3</b><small>3-fasennet</small></span><i aria-hidden="true">→</i><span class="ms-flow-node"><b>Q1</b><small>motorbeveiliging<br>of kortsluitbeveiliging</small></span><i aria-hidden="true">→</i><span class="ms-flow-node"><b>K1</b><small>3 hoofdcontacten<br>1L1→2T1 · 3L2→4T2 · 5L3→6T3</small></span><i aria-hidden="true">→</i><span class="ms-flow-node"><b>F2</b><small>overbelastingsrelais<br>indien apart toegepast</small></span><i aria-hidden="true">→</i><span class="ms-flow-node motor"><b>M1</b><small>motorwikkelingen</small></span></div><div class="ms-pe-flow"><b>PE</b><span>rechtstreeks naar de motorbehuizing; niet via K1 schakelen</span></div><figcaption>Vereenvoudigd functiebeeld. De gekozen beveiligingscombinatie en volgorde moeten bij het schema en de fabrikantgegevens passen.</figcaption></figure>`;}
  function controlPath(){return `<figure class="ms-control-path" role="img" aria-label="Principeschema voor start-stop met zelfhouding en thermisch overbelastingscontact"><div class="ms-path-label">STUURKRING · PRINCIPESCHAKELING</div><div class="ms-control-rails"><span>stuurvoeding · spanning volgens de K1-spoel</span><span>teruggeleider</span></div><div class="ms-control-rung"><span class="ms-control-node"><b>F1</b><small>beveiliging stuurkring</small></span><i aria-hidden="true">→</i><span class="ms-control-node nc"><b>S0 · 11–12</b><small>noodstopcontact · NC</small></span><i aria-hidden="true">→</i><span class="ms-control-node nc"><b>S1 · 11–12</b><small>stopcontact · NC</small></span><i aria-hidden="true">→</i><span class="ms-control-node nc"><b>F2 · 95–96</b><small>overlastcontact · NC</small></span><i aria-hidden="true">→</i><div class="ms-control-branch"><span class="ms-branch-caption">parallelle start- en zelfhoudtak</span><span class="ms-control-node no"><b>S2 · 13–14</b><small>START · NO</small></span><span class="ms-branch-or">OF</span><span class="ms-control-node no"><b>K1 · 13–14</b><small>zelfhouding · NO</small></span></div><i aria-hidden="true">→</i><span class="ms-control-coil"><b>K1</b><small>spoel A1–A2</small></span></div><figcaption>In rust onderbreekt de NO-startknop de tak. Na aantrekken sluit K1 13–14 parallel aan START. STOP, noodstop of een trip via F2 verbreekt de stuurstroom en laat K1 afvallen. De werkelijke klemnummers en stuurspanning lees je van het schema en de toestelmarkering af.</figcaption></figure>`;}
  function finishButton(){return `<button type="button" class="ms-btn primary" data-complete>${completed[selected]?'Onderdeel afgerond ✓':'Markeer als afgerond'}</button>`;}
  function page0(){return `<section class="panel"><div class="content-title"><div><div class="mini">MODULE 16 · LEERROUTE</div><h3>Motorsturingen: <em>alle delen vormen één systeem</em></h3></div><span>9 LESONDERDELEN</span></div><p class="lead">Leer motoren en frequentieregelaars begrijpen, typeplaten lezen, stuur- en vermogenskringen onderscheiden en schakelingen veilig analyseren.</p><div class="ms-read-grid"><article><span class="ms-read-number">02</span><h3>Motor & componenten</h3><p>Herken motor, beveiligingen, contactor, tijdrelais, drukknoppen en klemmen.</p><small>Functie, referentie en klemnummers horen bij elkaar.</small></article><article><span class="ms-read-number">03</span><h3>Stuurkring volgen</h3><p>Volg stop-, start- en hulpcontacten naar de contactorspoel.</p><small>Een contactor schakelt; hij is zelf geen motorbeveiliging.</small></article><article><span class="ms-read-number">04</span><h3>Motorplaat & aansluitingen</h3><p>Gebruik de werkelijke netspanning om Y of Δ te bepalen.</p><small>Een verkeerde brug kan een wikkeling overspannen.</small></article><article><span class="ms-read-number">08</span><h3>EPLAN live verkennen</h3><p>De originele schema’s met live contactoverlays blijven het interactieve hart van deze module.</p><small>Bekijk het schema en bedien de schakelaars erin.</small></article><article><span class="ms-read-number">09</span><h3>Frequentieregelaar</h3><p>Volg netvoeding, DC-tussenkring, PWM-uitgang en run-/frequentiereferentie.</p><small>Oefen het functionele gedrag in de veilige simulatie.</small></article></div><section class="ms-module-overview"><h4>Wat doet een motorsturing?</h4><p>Ze verbindt <b>energie</b> (de vermogenskring), <b>bediening</b> (de stuurkring) en <b>bescherming</b>. Bij een frequentieregelaar komen daar de motorplaat, ingestelde frequentiebron en fabrikantparameters bij.</p><ol><li>Identificeer motor, typeplaat en alle toestelreferenties.</li><li>Volg de beveiliging en de drie hoofdstroompaden naar de motor.</li><li>Volg STOP, START, hulpcontacten, timer en spoel in de stuurkring.</li><li>Controleer vergrendeling, motorverbinding en foutgedrag vóór een begeleide test.</li><li>Leg bij een drive het verschil uit tussen run-commando, frequentiereferentie en uitgangsfrequentie.</li></ol></section>${warn('Veiligheid is een harde grens','De EPLAN-trainer en de frequentieregelaar-simulatie zijn digitale leermiddelen, geen toestemming om een echte kast of drive te bedienen. Praktijkwerk gebeurt volgens de schoolprocedure, onder directe begeleiding en met de voorgeschreven veilige opstelling. Een echte installatie mag je niet zelfstandig onder spanning aansluiten of meten.')}${finishButton()}</section>`;}
  function page1(){return `<section class="panel"><div class="content-title"><div><div class="mini">MOTOR, COMPONENTEN & KLEMMEN</div><h3>Herken de <em>hele motorstarter</em></h3></div><span>REFERENTIEKAART</span></div><p class="lead">Een motorstarter is meer dan een contactor. Herken de afzonderlijke apparaten, hun rol en de klemnummers. De foto’s tonen voorbeelden: uitvoering, stroominstelling en klemfunctie moeten altijd overeenkomen met de toestellen en tekeningen in jouw klas. Klik of tik op een foto of symbool om die uitvergroot te bekijken.</p><div class="ms-component-grid">
    ${card('Driefasige inductiemotor','M1','assets/motorschakelingen/driefasen-inductiemotor.jpg','De draaistroom voedt drie statorwikkelingen en wekt een draaiend magnetisch veld op. Dat veld brengt de rotor in beweging. De motorplaat bepaalt de toegelaten spanning en verbinding.',['Standaard motor: zes bereikbare wikkelingseinden U1, V1, W1, U2, V2, W2.','PE gaat naar de motorbehuizing; niet door de contactor of een motorwikkeling.'],'Foto: voorbeeld van een driefasige IEC-inductiemotor.')}
    ${card('Motorbeveiligingsschakelaar','Q1 · GV2ME14','assets/motorschakelingen/gv2me14-motorbeveiligingsschakelaar.webp','Thermisch-magnetische, driepolige motorbeveiligingsschakelaar. De draaiknop en het instelbereik horen bij dit specifieke model; de foto is geen instelwaarde voor een andere motor.',['Deze GV2ME14-afbeelding toont een model met instelbereik 6–10 A; kies voor een echte motor op basis van de motorplaat, ontwerp en fabrikanttabellen.','Klemmen in dit voorbeeld: 1L1 / 3L2 / 5L3 in, 2T1 / 4T2 / 6T3 uit.'],'Referentiefoto: GV2ME14-winkelbeeld via Kentstore; productspecificatie bij Schneider.')}
    ${card('Contactor','K1 · LC1D12','assets/tijdrelais/lc1d12-contactor.png','De contactorspoel bedient de drie hoofdcontacten én de bijhorende hulpcontacten. Zo schakelt de stuurkring de motorvoeding; de contactor zelf beveiligt de motor niet tegen overbelasting of kortsluiting.',['Hoofdcontacten: 1L1–2T1, 3L2–4T2, 5L3–6T3.','Spoel: A1–A2; controleer de spoelspanningsmarkering.','Bij dit voorbeeld: 13–14 is NO en 21–22 NC. Het K1-hulpcontact 13–14 schakelt mee met de contactor en kan parallel aan START voor zelfhouding dienen.'],'Foto van de contactor uit het bestaande lesmateriaal.',{src:'assets/start-stop/symbolen/blad1-k1-13-14.png',alt:'EPLAN-symbool van K1-hulpcontact 13–14, normaal open',caption:'K1 · NO-hulpcontact 13–14 · zelfhouding'})}
    ${card('Thermisch overbelastingsrelais','F2 · LRD01','assets/motorbeveiliging/motorbeveiliger-1.png','Dit bestaande componentbeeld is een thermisch overbelastingsrelais. Het schakelt via de contactor uit bij een te hoge motorbelasting; het vervangt geen kortsluitbeveiliging.',['95–96 is doorgaans een NC-meld-/uitschakelcontact in de stuurkring.','97–98 is doorgaans een NO-signaalcontact voor melding.','Instelbereik, resetwijze en coördinatie volgen het exacte type en het schema.'],'Foto van het thermisch overbelastingsrelais dat al bij deze module hoort.')}
    ${card('Tijdvertragend hulpcontactblok','K2 · LADT2','assets/tijdrelais/ladt2-on-delay.png','Dit is een tijdvertragend blok (on-delay), geen contactor. Na bekrachtiging verandert het hulpcontact volgens de ingestelde tijd. In de EPLAN-oefening schakelt het van de sterfase naar de driehoekfase.',['Voorbeeld op dit LADT2-blok: 1–30 s, 55–56 NC en 67–68 NO.','Klemmen en timingfunctie kunnen per type verschillen; controleer het schema en datablad.'],'Correct productbeeld: Schneider TeSys LADT2 · on-delay 1–30 s.')}
    ${card('Start- en stopdrukknoppen','S1 · S2','assets/bediening/no-nc-drukknop.jpg','Een drukknopkap bedient één of meer contactblokken. STOP is in een eenvoudige stuurkring vaak een NC-contact; START vaak een NO-contact. Controleer de markeringen op het werkelijke contactblok.',['NO is open in rust; in veel IEC-hulpkontactnummers 13–14.','NC is gesloten in rust; in veel IEC-hulpkontactnummers 11–12.','De referentie blijft S1, S2 of S3; de losse E in het originele blad is het bedieningsteken en hoort niet bij de referentie.'],'Voorbeeldfoto: NO- en NC-contactblokken.')}
    ${card('Noodstopbediening','S0','assets/bediening/noodstop-draai-behuizing.jpg','Een vergrendelende noodstopbediening kan de besturingsketen onderbreken via de daarvoor ontworpen contacten. Ze is geen scheider en maakt de installatie niet automatisch veilig om aan te werken.',['NOODSTOP is een machineveiligheidsfunctie die met de volledige machinebeveiliging moet worden ontworpen.','Voor onderhoud blijven de juiste isolatie-, vergrendel- en controleprocedures nodig.'],'Voorbeeldfoto: rode noodstopbediening in gele behuizing.')}
    ${card('Beveiliging stuurkring','F1','assets/start-stop/symbolen/blad1-f1.png','Het EPLAN-symbool F1 staat hier naast een voorbeeldfoto van een gewone Schneider Electric Acti9 iC60N C16-installatieautomaat, tweepolig. De C16-waarde is alleen een productvoorbeeld, geen voorschrift of selectieadvies voor F1.',['De beveiliging van de stuurkring moet passen bij het schema, de bedrading en het ontwerp.','Dit is een gewone installatieautomaat; verwar haar niet met een motorbeveiligingsschakelaar.'],'EPLAN-symbool F1 · stuurkringbeveiliging',{src:'assets/veilige-huisinstallatie/installatieautomaat-2p-schneider.jpg',alt:'Schneider Electric Acti9 iC60N C16 tweepolige installatieautomaat',caption:'Schneider Electric Acti9 iC60N · C16 · 2-polig (voorbeeldfoto)'})}
    </div><h3>De belangrijkste klemnummers in deze module</h3><div class="ms-tablewrap"><table class="ms-table"><thead><tr><th>Markering</th><th>Waar vind je ze?</th><th>Functie in de principeschema’s</th></tr></thead><tbody><tr><td><b>A1–A2</b></td><td>K1-contactorspoel</td><td>Bekrachtigt K1; spoelspanning op het toestel controleren.</td></tr><tr><td><b>1L1/3L2/5L3 → 2T1/4T2/6T3</b></td><td>K1-hoofdstroom</td><td>Drie geschakelde fasen richting motor.</td></tr><tr><td><b>13–14 · NO</b></td><td>K1-hulpcontact / drukknop</td><td>In rust open; kan als zelfhoudcontact dienen.</td></tr><tr><td><b>11–12 · NC</b></td><td>Stop-/veiligheidscontact</td><td>In rust gesloten; openen onderbreekt de stuurketen.</td></tr><tr><td><b>95–96 · NC / 97–98 · NO</b></td><td>Voorbeeld thermisch overbelastingsrelais</td><td>Uitschakeling / signaal na trip, afhankelijk van type.</td></tr><tr><td><b>55–56 · NC / 67–68 · NO</b></td><td>Voorbeeld LADT2-hulptimer</td><td>Tijdcontacten in de omschakelketen; volg de bronopgave.</td></tr><tr><td><b>U1, V1, W1, U2, V2, W2</b></td><td>Motor-klemmenbord</td><td>Wikkelingseinden; brugjes volgens motorplaat en gekozen verbinding.</td></tr></tbody></table></div>${note('Twee beveiligingsoplossingen zijn niet hetzelfde','Een motorbeveiligingsschakelaar kan thermisch en magnetisch beveiligen. Een afzonderlijk thermisch overbelastingsrelais werkt samen met een passende kortsluitbeveiliging. Welke combinatie en plaatsing geldt, lees je uit het ontwerp en de fabrikantcoördinatie; combineer onderdelen niet op goed geluk.')}${motorSources()}${finishButton()}</section>`;}
  function page2(){return `<section class="panel"><div class="content-title"><div><div class="mini">VOLG DE TEKENING</div><h3>Live EPLAN-trainer: <em>schakel contacten één voor één</em></h3></div><span>SCHEMA 1–5</span></div><p class="lead">Kies een EPLAN-blad. Klik of tik op Start en Stop in de tekening zelf, of gebruik de knoppen eronder. De gekleurde contactoverlays volgen de simulatiestand. Zoom in voor details en gebruik ‘Passend’ om het volledige blad terug te zien. Met ‘Volledig scherm’ opent de volledige simulator; bovenaan kun je ook dan tussen schema 1–5 wisselen.</p><div class="ms-eplan-block ms-theme"><div class="ms-trainer-toolbar"><label class="ms-select-label" for="trainerSelect">KIES EPLAN-SCHEMA<select id="trainerSelect">${Object.entries(schemaInfo).map(([k,v])=>`<option value="${k}">${esc(v.title)}</option>`).join('')}</select></label><button class="ms-fullscreen-toggle" type="button" data-trainer-fullscreen aria-pressed="false" aria-label="Open de simulator schermvullend"><span aria-hidden="true">⛶</span> Volledig scherm</button></div><div class="ms-sim ms-eplan-live"><div class="ms-simcap"><h4 id="msTitle">${esc(schemaInfo.s1.title)}</h4><span>ORIGINELE EPLAN-TEKENING · LIVE CONTACTOVERLAY</span></div><p class="ms-sim-p" id="msBlurb">${esc(schemaInfo.s1.hint)}</p><div class="ms-image-zoom"><button type="button" data-zoom="out" aria-label="Uitzoomen">−</button><button type="button" data-zoom="fit">Passend</button><button type="button" data-zoom="in" aria-label="Inzoomen">+</button><output id="msZoomLabel">100%</output></div><div class="ms-plan-box ms-image-canvas" id="msPlanBox"><svg class="plan-svg" id="msSvg" viewBox="0 0 2105 1489" width="2105" height="1489" role="group" aria-label="EPLAN-tekening met bedienbare Start-, Stop- en noodstopcontacten"></svg></div><div class="st-controls" id="msCtrl"></div><div class="ms-outputs" id="msOutputs"></div><p class="ms-path" id="msPath" aria-live="polite">Ruststand.</p><p class="ms-sp-hint" id="msHint">Klik/tik op Start in de tekening om de startkring te bedienen; de contacten schakelen mee.</p><div class="ms-legend"><span><i class="ms-halo-key"></i>actief contact · blijvende gloed</span><span><i class="ms-open-key"></i>open contact</span><span><i class="ms-closed-key"></i>gesloten contact</span></div></div><div id="trainerReference" hidden><img src="assets/motorschakelingen/simurelay-ster-driehoek-bron.jpg" alt="Statische referentie, niet gebruikt als live canvas"></div></div>${finishButton()}</section>`;}
  function page3(){return `<section class="panel"><div class="content-title"><div><div class="mini">DIRECTE START · STUUR- EN VERMOGENSKRING</div><h3>Van START naar <em>zelfhouding</em></h3></div><span>K1</span></div><p class="lead">Bij een directe start schakelt K1 de motor in één stap op de gekozen netspanning. De start-stoplogica zit in de stuurkring; de motorstroom loopt door afzonderlijke hoofdcontacten en beveiligingen.</p>${powerPath()}<div class="ms-steps"><article><i>1</i><div><b>Rust</b><p>De NC-stopcontacten en het NC-tripcontact staan in de gesloten stuurketen. START is NO en open; de K1-spoel is niet bekrachtigd.</p></div></article><article><i>2</i><div><b>START indrukken</b><p>S2 sluit kort. De stuurstroom bereikt K1 A1–A2. K1 trekt aan; de drie hoofdcontacten sluiten en een NO-hulpcontact K1 13–14 sluit mee.</p></div></article><article><i>3</i><div><b>Zelfhouding</b><p>K1 13–14 staat parallel aan S2. Als START wordt losgelaten blijft K1 via dat hulpcontact bekrachtigd; de spoelspanning blijft onder controle van de stuurkring.</p></div></article><article><i>4</i><div><b>STOP of trip</b><p>S1, S0 of het overlastcontact F2 95–96 opent de stuurketen. K1 valt af, de hoofdcontacten openen en het hulpcontact verbreekt de zelfhouding.</p></div></article></div>${controlPath()}<div class="ms-motor-rules"><article><b>Zelfhouding ≠ beveiliging</b><p>K1 13–14 houdt alleen de spoel vast. Het contact beschermt de motor niet tegen kortsluiting of overbelasting.</p></article><article><b>Coil rating controleren</b><p>De stuurspanning moet overeenkomen met de markering op A1–A2. Leid die niet af uit de hoofdspanning.</p></article><article><b>Stopcontacten in serie</b><p>Stop, noodstop en het overlastcontact worden in het principeschema in serie met de spoelketen getoond. Volg de specifieke tekening.</p></article></div>${warn('Beveiligingsopbouw verschilt per starter','In een uitvoering kan Q1 een motorbeveiligingsschakelaar zijn. Een andere uitvoering gebruikt een upstream kortsluitbeveiliging, K1 en een afzonderlijk thermisch overbelastingsrelais F2. Dit zijn ontwerpvarianten: gebruik alleen de combinatie en instellingen van het goedgekeurde schema.')}${note('Waarom er geen tweede start-stop-simulatie staat','De Live EPLAN-trainer in onderdeel 03 toont de echte start-, stop- en zelfhoudcontacten in de volledige oorspronkelijke schema’s. Deze pagina maakt de kring daarom stap voor stap leesbaar in plaats van dezelfde eenvoudige demo te herhalen.')}${finishButton()}</section>`;}
  function page4(){return `<section class="panel"><div class="content-title"><div><div class="mini">MOTORPLAAT · KLEMMENBORD · STER/DRIEHOEK</div><h3>Lees de plaat vóór je de <em>brugjes kiest</em></h3></div><span>M1 · K2 · K4 · K3</span></div><p class="lead">De tekens Δ/Y en de twee spanningwaarden bepalen welke verbinding bij de netspanning past. Dit onderdeel is belangrijker dan het onthouden van één vaste kleur of brugstand.</p>${realMotorPlate()}<div class="ms-nameplate-grid">${motorPlate('Voorbeeld A · niet geschikt voor Y/Δ-start op een 400 V-net',[['P₂','1,1 kW'],['Uₙ','230/400 V · Δ/Y'],['Iₙ','4,6/2,7 A · Δ/Y'],['f','50 Hz'],['n','1410 min⁻¹'],['cos φ','0,78'],['IP · bedrijf','IP55 · S1 · klasse F']],'Illustratieve voorbeeldwaarden; geen echte productplaat.')}${motorPlate('Voorbeeld B · kan onder voorwaarden Y/Δ starten op 400 V',[['P₂','2,2 kW'],['Uₙ','400/690 V · Δ/Y'],['Iₙ','5,0/2,9 A · Δ/Y'],['f','50 Hz'],['n','1440 min⁻¹'],['cos φ','0,82'],['IP · bedrijf','IP55 · S1 · klasse F']],'Illustratieve voorbeeldwaarden; geen echte productplaat.')}</div><div class="ms-nameplate-legend"><b>Wat lees je eerst?</b><span><strong>P₂</strong> afgegeven asvermogen</span><span><strong>Uₙ en Δ/Y</strong> toegelaten verbindingen en spanningen</span><span><strong>Iₙ</strong> nominale stroom voor de vermelde verbinding</span><span><strong>f, n, cos φ</strong> frequentie, toerental en arbeidsfactor</span><span><strong>IP, S1, klasse</strong> behuizingsbescherming, bedrijf en isolatieklasse</span></div><div class="ms-quiz-stack">${quizBlock('Een 400 V-net en naamplaat 230/400 V Δ/Y: welke verbinding past voor normaal bedrijf?',['Δ: elke wikkeling krijgt 400 V','Y: elke wikkeling krijgt ongeveer 230 V','Y starten en daarna naar Δ op 400 V'],1,'Bij 400 V lijnspanning geeft Y ongeveer 400/√3 ≈ 230 V per wikkeling. Δ zou elke 230 V-wikkeling op 400 V zetten. Deze motorplaat past dus niet bij Y/Δ-start op een 400 V-net.')}${quizBlock('Een 400 V-net en naamplaat 400/690 V Δ/Y: wat kan onder de juiste voorwaarden?',['Normaal bedrijf in Δ op 400 V; starten in Y en daarna naar Δ','Normaal bedrijf in Y op 400 V en daarna naar Δ op 690 V','De naamplaat negeren; elk 6-klemmenbord kan Y/Δ'],0,'Bij deze motor is 400 V de Δ-wikkelingsspanning. Y/Δ-start op een 400 V-net kan alleen als motor, belasting, zes toegankelijke uiteinden en starterontwerp daarvoor geschikt zijn.')}</div><h3>Bruggen op een zes-klemmenbord</h3><p class="lead">In deze voorbeeldlay-out staan boven U1–V1–W1 en onder W2–U2–V2. De exacte fysieke plaatsing kan per motor verschillen: volg de labels in de klemmenkast en de bijhorende aansluittekening.</p><div class="ms-terminal-panels"><figure class="ms-terminal-figure">${terminalDiagram('STER')}<figcaption>Y · verbind W2–U2–V2 tot één sterpunt</figcaption><p>De drie gekleurde spoelen tonen U1–U2, V1–V2 en W1–W2 in hetzelfde klemmenbord. De brug brengt alleen W2, U2 en V2 samen; L1, L2 en L3 gaan naar U1, V1 en W1.</p><div class="ms-connection-photo"><button type="button" data-image-zoom data-image-caption="Echte motorklemmenkast in ster · NDLA · beeldrecord 48049 (maker niet vermeld) · CC BY-SA 4.0" aria-haspopup="dialog" aria-label="Vergroot de echte foto van een motorklemmenkast in ster"><img src="assets/motorschakelingen/motor-aansluiting-star-ndla.jpg" alt="Echte motorklemmenkast in sterverbinding, met de windingseinden samen op een brug. De fysieke klemvolgorde is anders gedraaid dan in het voorbeeldschema." loading="lazy" decoding="async"></button><div class="ms-connection-photo-copy"><b>Echte aansluiting in ster</b><p>In deze motor liggen de klemmen anders gedraaid dan in het schema. Volg de merktekens, niet alleen de richting van de brug.</p><a href="https://ndla.no/nb/r/energi--og-styresystemer-el-ele-vg1/startmetoder-for-trefasede-asynkronmotorer/392692a8b1" target="_blank" rel="noopener noreferrer">NDLA · “Asynkronmotor tilkobling stjerne”</a><a href="https://api.ndla.no/image-api/v3/images/48049" target="_blank" rel="noopener noreferrer">Beeldrecord 48049 · maker niet vermeld</a><a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener noreferrer"><span>CC BY-SA 4.0</span></a></div></div></figure><figure class="ms-terminal-figure">${terminalDiagram('DRIEHOEK')}<figcaption>Δ · verbind U1–W2, V1–U2 en W1–V2</figcaption><p>De drie gekleurde spoelen tonen hoe de windingen met de drie bruggen een gesloten driehoek vormen. De aansluitpunten en klemvolgorde kunnen per motor verschillen.</p><div class="ms-connection-photo"><button type="button" data-image-zoom data-image-caption="Echte motorklemmenkast in driehoek · Magnar Lynglund / NDLA · beeldrecord 48050 · CC BY-SA 4.0" aria-haspopup="dialog" aria-label="Vergroot de echte foto van een motorklemmenkast in driehoek"><img src="assets/motorschakelingen/motor-aansluiting-delta-ndla.jpg" alt="Echte motorklemmenkast in driehoekverbinding, met drie bruggen tussen de gemarkeerde wikkelingseinden en starts." loading="lazy" decoding="async"></button><div class="ms-connection-photo-copy"><b>Echte aansluiting in driehoek</b><p>De foto toont een andere gedraaide klemvolgorde. Lees U1, V1, W1, U2, V2 en W2 en volg het motorschema.</p><a href="https://ndla.no/nb/r/energi--og-styresystemer-el-ele-vg1/startmetoder-for-trefasede-asynkronmotorer/392692a8b1" target="_blank" rel="noopener noreferrer">Magnar Lynglund / NDLA · “Asynkronmotor tilkobling trekant”</a><a href="https://api.ndla.no/image-api/v3/images/48050" target="_blank" rel="noopener noreferrer">Beeldrecord 48050</a><a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener noreferrer"><span>CC BY-SA 4.0</span></a></div></div></figure></div><section class="ms-winding-section"><h3>De drie motorwikkelingen in beeld</h3><p>Elke spoel heeft twee uiteinden: U1–U2, V1–V2 en W1–W2. De schema’s tonen hoe diezelfde drie wikkelingen samen een sterpunt of een gesloten driehoek vormen.</p><div class="ms-winding-panels"><figure class="ms-winding-figure">${windingDiagram('STER')}<figcaption>Y · de drie windingseinden U2, V2 en W2 komen samen</figcaption><p>L1, L2 en L3 voeden U1, V1 en W1. De andere uiteinden vormen samen het sterpunt.</p></figure><figure class="ms-winding-figure">${windingDiagram('DRIEHOEK')}<figcaption>Δ · de windingen vormen samen een gesloten lus</figcaption><p>De knooppunten zijn U1–W2, U2–V1 en V2–W1; de drie fasen sluiten op die knooppunten aan.</p></figure></div><p class="ms-winding-note"><b>Belangrijk:</b> de tekening toont alleen de verbinding. Welke verbinding bij de netspanning past, lees je van de motorplaat af.</p></section><div class="ms-yd-sequence"><h3>Wat gebeurt er in een ster-driehoekstarter?</h3><div class="ms-yd-state"><article><b>1 · START / STER</b><p>K1 schakelt de lijn. K4 verbindt de wikkelingseinden tot ster. K2 begint de tijd te tellen; de motor loopt aan met verlaagde wikkelingsspanning.</p></article><article><b>2 · KORTE ONDERBREKING</b><p>K2 verbreekt de stertak. K4 valt af. De elektrische en mechanische vergrendeling zorgen dat K4 en K3 niet tegelijk aantrekken.</p></article><article><b>3 · BEDRIJF / DRIEHOEK</b><p>Na de omschakelpauze sluit het timercontact de driehoektak. K3 trekt aan en verbindt de wikkelingen in Δ voor normaal bedrijf op 400 V.</p></article></div></div>${warn('Voorwaarden voor Y/Δ-start','Alle zes wikkelingseinden moeten bereikbaar zijn. De Δ-spanning op de motorplaat moet overeenkomen met het net. De belasting moet in ster voldoende kunnen versnellen; het startkoppel daalt sterk (ideaal ongeveer tot een derde van directe start). De effectieve timer, contactorselectie, onderbreking en beveiliging volgen het fabrikantontwerp.')}${note('Schema 4 van de Live EPLAN-trainer','In het bestaande schema gebruikt K1 de lijn, K2 de tijdsturing, K4 de stercontactor en K3 de driehoekcontactor. Andere schema’s gebruiken andere referenties: identificeer eerst de functie en volg daarna het blad.')}${motorSources()}${finishButton()}</section>`;}
  function page5(){return `<section class="panel"><div class="content-title"><div><div class="mini">DRAAIRICHTING OMKEREN</div><h3>Een draairichting wisselt door <em>twee fasen om te keren</em></h3></div><span>SCHEMA 5</span></div><p class="lead">Bij een draaistroommotor bepaalt de fasevolgorde de draairichting. In de omkeerstarter kiezen twee contactoren de normale of omgekeerde fasevolgorde; de vergrendeling is essentieel.</p><div class="ms-yd-state ms-direction-state"><article><b>RECHTS · K1</b><p>Voorbeeld fasevolgorde: L1 → U1, L2 → V1, L3 → W1.</p></article><article><b>LINKS · K2</b><p>Voorbeeld: wissel twee fasen, bijvoorbeeld L1 en L2. De motor ziet dan een andere fasevolgorde en draait andersom.</p></article><article><b>STOP & WISSEL</b><p>De andere richtingscontactor wordt geblokkeerd. Stop eerst; de machine mag niet onverwacht omschakelen.</p></article></div><div class="ms-tablewrap"><table class="ms-table"><thead><tr><th>Schakeltoestand</th><th>K1 · rechts</th><th>K2 · links</th><th>Vergrendeling</th></tr></thead><tbody><tr><td>Rust</td><td>afgevallen</td><td>afgevallen</td><td>beide richtingen beschikbaar</td></tr><tr><td>Start rechts</td><td>aangetrokken</td><td>geblokkeerd via K2-NC</td><td>K1-NC opent de linkertak</td></tr><tr><td>Start links</td><td>geblokkeerd via K1-NC</td><td>aangetrokken</td><td>K2-NC opent de rechtertak</td></tr><tr><td>Stop</td><td>valt af</td><td>valt af</td><td>pas daarna kan de andere richting starten</td></tr></tbody></table></div><div class="ms-motor-rules"><article><b>Elektrische vergrendeling</b><p>Een NC-hulpcontact van K1 staat in serie met K2-spoel; een NC-hulpcontact van K2 staat in serie met K1-spoel.</p></article><article><b>Mechanische vergrendeling</b><p>Bij de geselecteerde contactoren kan een mechanische koppeling gelijktijdig sluiten verhinderen. Gebruik de voorgeschreven combinatie.</p></article><article><b>Waarom beide?</b><p>Gelijktijdige richtingscontacten kunnen een fase-fasekortsluiting veroorzaken. Vergrendeling is geen optionele bedieningstruc.</p></article></div><button class="ms-btn primary" type="button" data-open-s5>Open schema 5 in de Live EPLAN-trainer</button>${warn('Niet omkeren terwijl de motor onverwacht nog draait','Een richtingswissel kan hoge elektrische en mechanische belasting geven. De toegelaten stop- en omschakelprocedure hangt af van machine, starter en fabrikant. Volg het schema en de opdracht van de leerkracht.')}${note('K5 / K4 in schema 5','In dit EPLAN-blad kiest K1/K2 de richting; K3 is de timer, K5 de ster- en K4 de driehoekcontactor. De referentiecode op het blad is leidend.')}${finishButton()}</section>`;}
  function page6(){return `<section class="panel"><div class="content-title"><div><div class="mini">BEVEILIGING & FOUTZOEKEN</div><h3>Volg het symptoom terug naar <em>de juiste kring</em></h3></div><span>ANALYSE</span></div><p class="lead">Begin niet met onderdelen willekeurig te vervangen. Noteer wat de motor doet, kies de bijhorende stroomweg en onderzoek de betrokken referenties systematisch.</p><div class="ms-protection-grid"><article class="ms-protection-card"><span class="ms-protection-icon">I&gt;</span><div><h3>Overbelasting</h3><p>Een te hoge belasting, geblokkeerde as, lange start of fase-uitval kan de motor thermisch overbelasten. Het thermisch relais opent bijvoorbeeld 95–96 en laat K1 afvallen.</p></div></article><article class="ms-protection-card short"><span class="ms-protection-icon">I&gt;&gt;</span><div><h3>Kortsluiting</h3><p>Een magnetische trip of geschikte upstream zekering/schakelaar onderbreekt bij een hoge foutstroom. Een thermisch overbelastingsrelais alleen is geen kortsluitbeveiliging.</p></div></article><article class="ms-protection-card"><span class="ms-protection-icon">∿</span><div><h3>Fase-uitval / asymmetrie</h3><p>Een ontbrekende fase kan motorstroom en temperatuur verhogen. De reactie hangt af van motor en beveiliging; reset pas nadat de oorzaak onder begeleiding is onderzocht.</p></div></article><article class="ms-protection-card"><span class="ms-protection-icon">↔</span><div><h3>Verkeerde omschakeling</h3><p>Een gelijktijdig gesloten ster- en driehoekcontactor of twee richtingscontactoren kan ernstige kortsluiting veroorzaken. Controleer contactors, vergrendeling en tijdvolgorde op het schema.</p></div></article></div><div class="ms-fault-method"><h3>Vaste foutzoekmethode</h3><ol><li><b>Beschrijf het symptoom.</b> Trekt K1 niet aan, valt hij af, draait de motor verkeerd of spreekt Q1/F2 aan?</li><li><b>Zoek de juiste stroomweg.</b> Stuurkring, motorvermogenskring, timerkring, stertak of driehoektak?</li><li><b>Vergelijk met het originele blad.</b> Volg de toestelcodes, contactnummers en de toestand van NO/NC-contacten.</li><li><b>Laat de opstelling veiligstellen.</b> Geen open kast, herhaald resetten of echte meting op eigen initiatief.</li><li><b>Bespreek de oorzaak en hertest.</b> De leerkracht bepaalt welke controle en test in de oefenomgeving mag.</li></ol></div><div class="ms-tablewrap"><table class="ms-table"><thead><tr><th>Symptoom</th><th>Verdachte zone</th><th>Schema-onderdelen om te volgen</th></tr></thead><tbody><tr><td>K1 trekt niet aan</td><td>Stuurkring</td><td>F1, S0, S1, S2, F2 95–96, bedrading naar A1–A2</td></tr><tr><td>K1 valt af bij loslaten van START</td><td>Zelfhouding</td><td>K1 13–14 parallel aan S2 en terugweg naar de spoel</td></tr><tr><td>F2 tript na starten</td><td>Motorbelasting / fase / instellingen</td><td>Motorplaat, aangesloten verbinding, mechanische belasting, nominale instelling en fabrikantprocedure</td></tr><tr><td>Ster schakelt, driehoek niet</td><td>Timer- en driehoekstak</td><td>K2 67–68, K4-NC-vergrendeling, K3-spoel en de gekozen dode tijd</td></tr><tr><td>Bescherming tript direct</td><td>Stoppen en oorzaak laten onderzoeken</td><td>Fout in bedrading, motorverbinding, kortsluiting of onjuiste componentcoördinatie; niet opnieuw resetten op goed geluk</td></tr></tbody></table></div>${quizBlock('De motor draait, maar K1 valt af zodra START wordt losgelaten. Welke zone past het best?',['Zelfhoudtak K1 13–14 parallel aan START','PE naar de motorbehuizing','Motorplaat-IP-waarde'],0,'Als de motor alleen draait zolang START wordt vastgehouden, volg je de K1-zelfhoudtak en de parallelle aansluiting van 13–14.')}${quizBlock('Het thermisch overbelastingsrelais heeft getript. Wat is de juiste eerste houding?',['Blijven resetten tot de motor draait','Oorzaak laten onderzoeken en de ingestelde waarden/schema laten controleren','95–96 overbruggen'],1,'Een trip is een aanwijzing, geen hinderlijke fout die je wegneemt. Onderzoek belasting, fase en instellingen volgens de fabrikantgegevens en leerkracht.')}${warn('Metingen en resetten zijn geen solo-oefening','Open geen motorstarter en voer geen meting aan een echte installatie uit op basis van deze digitale uitleg. Alleen de leerkracht bepaalt de veilige oefenopstelling en meetmethode.')}${finishButton()}</section>`;}
  function page7(){return `<section class="panel"><div class="content-title"><div><div class="mini">OPBOUW & EINDCONTROLE</div><h3>Van schema naar kast: <em>controleer vóór de test</em></h3></div><span>WERKPLAN</span></div><p class="lead">Gebruik deze lijst als voorbereidende analyse. Ze is geen zelfstandige aansluitinstructie; praktijkwerk gebeurt spanningsloos, volgens het werkplaatsreglement en onder de afgesproken begeleiding.</p><div class="ms-build-grid"><article class="ms-build-card"><div class="ms-build-head"><span>HOOFDSTROOM</span><b>NAAR DE MOTOR</b></div><p>Volg de drie fasen door de getekende beveiliging en K1-hoofdcontacten. Noteer waar een apart overbelastingsrelais zit en hoe de motorplaat de bruggen bepaalt.</p><div class="ms-flow-line">L1 / L2 / L3 → Q1 / kortsluitbeveiliging → K1 → F2 (indien apart) → M1</div></article><article class="ms-build-card"><div class="ms-build-head"><span>STUURSTROOM</span><b>NAAR K1 A1–A2</b></div><p>Volg F1, noodstop/stop, overloadcontact, START-parallel-zelfhouding, timercontacten en de spoel. De terugweg hoort ook bij de stroomkring.</p><div class="ms-flow-line">F1 → S0 NC → S1 NC → F2 95–96 → (S2 NO ∥ K1 13–14) → A1/A2</div></article></div><div class="ms-build-variants"><h3>Controle vóór een begeleide functietest</h3><div class="ms-checklist" id="buildSelfCheck"><label><input type="checkbox"><span>Ik kan motorplaat, netspanning en gekozen Y/Δ-verbinding met elkaar vergelijken.</span></label><label><input type="checkbox"><span>Ik kan alle componentreferenties terugvinden en de functies van Q1, K1, F2, K2, S0, S1 en S2 uitleggen.</span></label><label><input type="checkbox"><span>Ik volg stuurkring en vermogenskring afzonderlijk, inclusief de teruggeleider en PE.</span></label><label><input type="checkbox"><span>Ik kan uitleggen waarom K1 13–14 parallel aan START staat en waarom stopcontacten NC zijn.</span></label><label><input type="checkbox"><span>Ik kan aanwijzen waar de ster-/driehoek- en richtingsvergrendelingen staan.</span></label><label><input type="checkbox"><span>Ik werk alleen volgens schoolprocedure; een leerkracht controleert de opstelling vóór enige test.</span></label></div><p class="ms-checklist-status" id="buildCheckStatus" aria-live="polite"></p></div><div class="ms-final-deliverables"><h3>Wat moet je na deze module kunnen toelichten?</h3><ul><li>De functies en belangrijkste klemnummers van de componenten op het gekozen EPLAN-blad.</li><li>Waarom het motorplaatje de Y- of Δ-verbinding bepaalt.</li><li>Hoe start, zelfhouding, stop, overlasttrip en timeromschakeling de contactors aansturen.</li><li>Hoe je een fout veilig afbakent en met een deskundige bespreekt.</li></ul></div>${warn('Laat de leerkracht de opstelling controleren','Bedraden, instellingen, onder spanning brengen, testen en resetten gebeuren nooit zelfstandig. De echte toestelhandleiding, het goedgekeurde schema en de schoolprocedure zijn leidend.')}${finishButton()}</section>`;}
  function vfdConnectionDiagram(){return `<svg class="ms-vfd-connection-svg" viewBox="0 0 900 470" role="img" aria-labelledby="msVfdDiagramTitle msVfdDiagramDesc"><title id="msVfdDiagramTitle">Conceptueel blokdiagram van een frequentieregelaar</title><desc id="msVfdDiagramDesc">Driefasige netvoeding gaat naar de gelijkrichter en DC-tussenkring van de frequentieregelaar. De PWM-omvormer levert U, V en W aan de motor. Een conceptueel digitale RUN-ingang en analoge frequentie-instelling worden apart getoond. PE verbindt de beschermingsaarde met drive en motorbehuizing.</desc><defs><marker id="msVfdArrow" markerWidth="10" markerHeight="10" refX="8" refY="5" orient="auto"><path d="M0 0L10 5L0 10Z"/></marker></defs><rect class="vfd-diagram-bg" x="1" y="1" width="898" height="468" rx="15"/><text class="vfd-diagram-title" x="450" y="34" text-anchor="middle">VERMOGENSPAD + CONCEPTUELE BESTURING</text>
    <rect class="vfd-device" x="25" y="77" width="150" height="145" rx="12"/><text class="vfd-device-kicker" x="100" y="102" text-anchor="middle">VASTE BRON</text><text class="vfd-device-label" x="100" y="131" text-anchor="middle">3~ net</text><text class="vfd-small" x="100" y="157" text-anchor="middle">L1 · L2 · L3</text><text class="vfd-small" x="100" y="184" text-anchor="middle">voeding volgens</text><text class="vfd-small" x="100" y="201" text-anchor="middle">drive-typeplaat</text>
    <path class="vfd-power-wire phase-a" d="M175 122H250" marker-end="url(#msVfdArrow)"/><path class="vfd-power-wire phase-b" d="M175 151H250" marker-end="url(#msVfdArrow)"/><path class="vfd-power-wire phase-c" d="M175 180H250" marker-end="url(#msVfdArrow)"/>
    <rect class="vfd-drive" x="250" y="72" width="375" height="173" rx="13"/><text class="vfd-drive-title" x="437" y="99" text-anchor="middle">FREQUENTIEREGELAAR</text>
    <rect class="vfd-stage" x="270" y="119" width="96" height="91" rx="8"/><text class="vfd-stage-title" x="318" y="148" text-anchor="middle">1 · GELIJK-</text><text class="vfd-stage-title" x="318" y="167" text-anchor="middle">RICHTER</text><text class="vfd-stage-small" x="318" y="190" text-anchor="middle">AC → DC</text>
    <path class="vfd-inner-arrow" d="M369 164H386" marker-end="url(#msVfdArrow)"/>
    <rect class="vfd-stage" x="390" y="119" width="93" height="91" rx="8"/><text class="vfd-stage-title" x="436" y="148" text-anchor="middle">2 · DC-</text><text class="vfd-stage-title" x="436" y="167" text-anchor="middle">TUSSENKRING</text><text class="vfd-stage-small" x="436" y="190" text-anchor="middle">energiebuffer</text>
    <path class="vfd-inner-arrow" d="M486 164H501" marker-end="url(#msVfdArrow)"/>
    <rect class="vfd-stage vfd-stage--inverter" x="505" y="119" width="102" height="91" rx="8"/><text class="vfd-stage-title" x="556" y="148" text-anchor="middle">3 · PWM-</text><text class="vfd-stage-title" x="556" y="167" text-anchor="middle">OMVORMER</text><text class="vfd-stage-small" x="556" y="190" text-anchor="middle">variabele f / U</text>
    <path class="vfd-power-wire output-a" d="M625 122H718" marker-end="url(#msVfdArrow)"/><path class="vfd-power-wire output-b" d="M625 151H718" marker-end="url(#msVfdArrow)"/><path class="vfd-power-wire output-c" d="M625 180H718" marker-end="url(#msVfdArrow)"/><text class="vfd-wire-label" x="665" y="112">U · V · W</text>
    <circle class="vfd-motor-frame" cx="790" cy="151" r="55"/><circle class="vfd-motor-stator" cx="790" cy="151" r="37"/><path class="vfd-motor-rotor" d="M790 126L803 151L790 176L777 151Z"/><text class="vfd-motor-label" x="790" y="225" text-anchor="middle">M1 · 3~ motor</text>
    <path class="vfd-pe-wire" d="M100 222V266H790V207"/><path class="vfd-pe-drop" d="M290 245V266M790 207V266"/><text class="vfd-pe-label" x="47" y="258">PE · beschermingsgeleider</text>
    <path class="vfd-control-link" d="M347 330V260H451V245"/><path class="vfd-control-link" d="M626 330V263H545V245"/>
    <rect class="vfd-control-box" x="165" y="329" width="360" height="103" rx="10"/><text class="vfd-control-kicker" x="185" y="354">DIGITALE BEDIENING · VOORBEELD</text><text class="vfd-control-label" x="185" y="381">RUN/STOP → DI1 + COM</text><text class="vfd-control-small" x="185" y="405">functie, logica en common instellen volgens handleiding</text>
    <rect class="vfd-control-box vfd-control-box--analog" x="545" y="329" width="330" height="103" rx="10"/><text class="vfd-control-kicker" x="565" y="354">FREQUENTIEREFERENTIE · VOORBEELD</text><text class="vfd-control-label" x="565" y="381">0–10 V → AI1 / analoge common</text><text class="vfd-control-small" x="565" y="405">of stel de frequentie lokaal in op het keypad</text></svg>`;}
  function page8(){return `<section class="panel"><div class="content-title"><div><div class="mini">VARIABEL TOERENTAL · MOTORSTURING</div><h3>Frequentieregelaar: <em>sturen met f en U</em></h3></div><span>VFD · M1</span></div><p class="lead">Een frequentieregelaar laat een geschikte draaistroommotor geregeld starten en draaien. Leer het functionele vermogenspad, het verschil tussen RUN/STOP en de frequentie-instelling, en onderzoek de werking in een veilige digitale simulatie.</p>
    <div class="ms-vfd-intro"><span>WERKING IN DRIE STAPPEN</span><h3>Van vaste netfrequentie naar instelbare motorsnelheid</h3><p>Een standaard frequentieregelaar maakt van de vaste wisselspanning eerst een gelijkspanning. De tussenkring buffert energie; de elektronische omvormer bouwt daaruit een driefasige uitgang met instelbare frequentie en spanning op. Dat gebeurt met snelle schakelpulsen (PWM), geen eenvoudige serieweerstand.</p></div>
    <section class="ms-vfd-photo-panel" aria-labelledby="ms-vfd-photo-heading">
      <figure class="ms-vfd-photo-figure"><button type="button" class="ms-vfd-photo-open" data-image-zoom aria-haspopup="dialog" aria-label="Vergroot de foto van de frequentieregelaar"><img src="assets/motorschakelingen/frequentieregelaar-emotron.jpg" alt="Vooraanzicht van een Emotron VS AC Drive-frequentieregelaar met display en bedieningsknoppen; de aansluitklemmen zijn afgedekt en niet zichtbaar." width="960" height="540" loading="lazy" decoding="async"></button><figcaption>Voorbeeldfoto. “Variable Frequency Drive (VFD) - 3.jpeg” door <a href="https://commons.wikimedia.org/wiki/User:Suyash.dwivedi" target="_blank" rel="noopener noreferrer">Suyash.dwivedi</a> / <a href="https://commons.wikimedia.org/wiki/File:Variable_Frequency_Drive_(VFD)_-_3.jpeg" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a> · <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener noreferrer">CC BY-SA 4.0</a>. Verkleinde weergave; inhoud ongewijzigd. Klik of tik op de foto om te vergroten.</figcaption></figure>
      <div class="ms-vfd-photo-copy"><span>ECHTE DRIVE · VOORBEELD</span><h3 id="ms-vfd-photo-heading">Foto en typische aansluitgroepen</h3><p>De aansluitklemmen zitten achter afdekkingen en zijn niet zichtbaar op de foto. Herken hier de <strong>functiegroepen</strong> die je ook in het schema hieronder ziet:</p>
        <dl class="ms-vfd-terminal-list"><div><dt>Netingang</dt><dd>L1/L2/L3 · soms R/L1, S/L2, T/L3</dd></div><div><dt>Motoruitgang</dt><dd>U/T1 · V/T2 · W/T3 → motor</dd></div><div><dt>PE · beschermingsaarde</dt><dd>Drivebehuizing en motorbehuizing</dd></div><div><dt>Besturing · voorbeeld</dt><dd>DI1–COM · RUN/STOP<br>AI1–COM · 0–10 V-referentie</dd></div></dl>
        <p class="ms-vfd-photo-warning"><strong>Herkenningshulp, geen aansluitplan.</strong> Klemnamen, netconfiguratie en besturingslogica verschillen per model. Sluit niets aan op basis van deze foto of lijst; volg de handleiding, typeplaat en een goedgekeurd schema.</p>
      </div>
    </section>
    <figure class="ms-vfd-diagram-figure" tabindex="0" aria-label="Horizontaal schuifbaar functioneel blokdiagram van een frequentieregelaar"><div>${vfdConnectionDiagram()}</div><figcaption>Functioneel blokdiagram voor een standaard 3-fase-drive. Dit is bewust <strong>geen bedradingsplan</strong>: markeringen, besturingslogica en geschikte beveiligingen verschillen per type. Schuif horizontaal op een smal scherm.</figcaption></figure>
    <div class="ms-vfd-principles"><article><span>01 · VOEDING</span><h4>Net naar drive</h4><p>De netvoeding komt op de daarvoor gemarkeerde <b>ingang</b> van de frequentieregelaar. De exacte ingangsklemmen en toelaatbare netconfiguratie lees je in de handleiding.</p></article><article><span>02 · MOTORUITGANG</span><h4>Drive naar motor</h4><p>De drie geregelde uitgangsfasen gaan naar de drie motorklemmen; PE verbindt de beschermingsaarde met de drive en motorbehuizing. Volg motorplaat en drivehandleiding.</p></article><article><span>03 · BESTURING</span><h4>Commando en setpoint</h4><p>Een digitale ingang kan een toegewezen RUN/STOP-commando krijgen. De snelheid kan van het keypad of van een geschikte analoge referentie komen.</p></article></div>
    <div class="ms-vfd-theory"><h3>Wat bepaalt het motortoerental?</h3><div class="ms-vfd-theory-grid"><article><b>Frequentie f</b><p>Het synchrone toerental is <b>n<sub>s</sub> = 120 · f / p</b>, met p = aantal motorpolen. Een 4-polige motor heeft bij 50 Hz n<sub>s</sub> = 1500 rpm; een inductiemotor draait onder belasting iets trager door slip.</p></article><article><b>Spanning en flux</b><p>Onder de basisfrequentie gebruikt een eenvoudige regeling vaak ongeveer een constante U/f-verhouding. Boven de basisfrequentie is de uitgangsspanning begrensd; het beschikbare koppel kan dan afnemen.</p></article><article><b>Rampen en parameters</b><p>Acceleratie- en deceleratierampen bepalen hoe snel het frequentiecommando verandert. Motorstroom, nominale spanning, frequentie en toerental programmeer je uitsluitend volgens de typeplaat en de fabrikantprocedure.</p></article><article><b>Lokale of externe bediening</b><p>Een RUN-ingang bepaalt of de drive een run-commando krijgt; een keypad of analoge ingang levert de snelheidsreferentie. De klemmen en functies moeten eerst juist geconfigureerd zijn.</p></article></div></div>
    <div class="ms-vfd-control-note"><b>Belangrijk onderscheid</b><p>Een gewone digitale STOP-ingang of softwarestop is <strong>geen noodstop</strong>. Een veiligheidsfunctie zoals STO telt alleen als ze in het gekozen toestel aanwezig is en als de goedgekeurde veiligheidsketen correct is ontworpen en gecontroleerd.</p></div>
    <section class="ms-vfd-sim" id="vfdSim" aria-labelledby="vfdSimTitle"><div class="ms-vfd-sim-head"><span>INTERACTIEVE SIMULATIE · ABSTRACT MODEL</span><h3 id="vfdSimTitle">Geef een run-commando en wijzig de frequentie</h3><p>Kies lokale bediening of externe klemmen. De blauwe/groene simulatie toont alleen de functionele reactie; er wordt geen echte drive, motorstroom of foutbeveiliging nagebootst.</p></div>
      <div class="ms-vfd-sim-layout"><div class="ms-vfd-sim-controls"><label for="vfdMode">Bedieningsbron</label><select id="vfdMode"><option value="local">Lokaal · keypad</option><option value="remote">Extern · DI1 + AI1-model</option></select>
        <div class="ms-vfd-range-head"><label for="vfdReference" id="vfdReferenceLabel">Frequentiecommando</label><output id="vfdReferenceOut" for="vfdReference">30 Hz</output></div><input id="vfdReference" type="range" min="0" max="50" step="1" value="30" aria-label="Frequentiecommando van 0 tot 50 hertz">
        <div class="ms-vfd-range-head"><label for="vfdRamp">Ramp 0–50 Hz</label><output id="vfdRampOut" for="vfdRamp">4 s</output></div><input id="vfdRamp" type="range" min="1" max="10" step="1" value="4" aria-label="Rampduur van 1 tot 10 seconden">
        <div class="ms-vfd-sim-buttons"><button type="button" id="vfdRunButton" aria-pressed="false">RUN</button><button type="button" id="vfdStopButton">STOP</button></div>
        <p class="ms-vfd-mode-help" id="vfdModeHelp">Keypadbediening: RUN geeft een startcommando; STOP vraagt een gecontroleerde ramp naar 0 Hz.</p><p class="ms-vfd-input-state" id="vfdInputState">DI1 niet gebruikt · AI1 6,0 V-model</p>
      </div><div class="ms-vfd-sim-monitor"><div class="ms-vfd-readouts"><div><small>DRIVESTATUS</small><b id="vfdStatus" role="status" aria-live="polite">GESTOPT</b></div><div><small>FREQUENTIE f<sub>ref</sub> → f<sub>uit</sub></small><b id="vfdFrequency" aria-live="polite">30,0 → 0,0 Hz</b></div><div><small>TOERENTAL · MODEL</small><b id="vfdSpeed" aria-live="polite">≈ 0 rpm</b></div><div><small>U/f-REFERENTIE</small><b id="vfdVoltageRef">0% van U<sub>nom</sub></b></div></div>
        <div class="ms-vfd-motion"><svg class="ms-vfd-motor" viewBox="0 0 220 190" role="img" aria-label="Animatiesymbool van motor M1"><title>Motoranimatie volgens de frequentie-uitgang</title><circle class="vfd-motor-case" cx="110" cy="88" r="61"/><circle class="vfd-motor-stator" cx="110" cy="88" r="46"/><g class="ms-vfd-rotor" id="vfdRotor"><path d="M110 53L126 88L110 123L94 88Z"/><path d="M75 88H145M110 53V123"/></g><circle class="vfd-motor-hub" cx="110" cy="88" r="7"/><path class="vfd-motor-shaft" d="M171 88H207"/><text class="vfd-motor-caption" x="110" y="171" text-anchor="middle">M1 · 4-polig model</text></svg><div class="ms-vfd-motor-status" id="vfdMotorStatus">Motor stil</div></div>
        <figure class="ms-vfd-output-figure" tabindex="0" aria-label="Horizontaal schuifbare driefasige uitgangsgrafiek"><figcaption><b>Driefasige uitgang</b><span>ideale basisgolf · geen PWM-pulsen · 100 ms</span></figcaption><svg id="vfdOutputGraph" class="ms-vfd-output-graph" viewBox="0 0 720 245" role="img" aria-label="Ideale genormaliseerde driefasige basisgolf van de frequentieregelaar, geen PWM-schakelpulsen"></svg><div class="ms-vfd-phase-legend"><span><i class="vfd-phase-a"></i>U</span><span><i class="vfd-phase-b"></i>V</span><span><i class="vfd-phase-c"></i>W</span></div></figure>
      </div></div><p class="ms-vfd-sim-foot">De simulatie gebruikt een vereenvoudigde 0–10 V → 0–50 Hz-referentie en een lineaire ramp. Het snelheidsgetal is een schatting voor een 4-polige motor die rond 1450 rpm draait bij 50 Hz; werkelijke slip en belasting veranderen de snelheid.</p>
    </section>
    <div class="ms-vfd-checklist"><h3>Controleer vóór elke echte toepassing</h3><ol><li>Model en handleiding van de drive, netvoeding, motorplaat en goedgekeurd schema zijn bekend.</li><li>Ingang, motoruitgang, PE, beveiliging en eventuele besturingssignalen zijn door een bevoegde begeleider gecontroleerd.</li><li>RUN/STOP, frequentiebron, rampen en motorparameters zijn volgens de fabrikant ingesteld; softwarestop wordt niet als noodstop behandeld.</li><li>Schakel niet zomaar een contactor tussen drive en motor terwijl de uitgang actief is. Volg de fabrikantoplossing en de machineveiligheidsprocedure.</li></ol></div>
    ${warn('Netspanning en DC-tussenkring zijn gevaarlijk','Deze pagina en simulatie zijn geen toestemming of aansluitinstructie voor een echte frequentieregelaar. Een drive bevat gevaarlijke netspanning en condensatoren die na uitschakelen geladen kunnen blijven. Alleen een bevoegde begeleider bepaalt de spanningsloze werkprocedure, wachttijd en controle; open of meet geen drive zelfstandig.')}
    ${note('Klemmen zijn toestelspecifiek','L1/L2/L3, U/V/W, DI1, COM, AI1 en 0–10 V zijn generieke functienamen. De echte klemnummers, PNP/NPN-logica, referentiebron, motorverbinding en beveiligingen kunnen per model verschillen. Volg altijd de motorplaat, handleiding en goedgekeurde schema’s.')}
    ${finishButton()}</section>`;}
  function initVfd(){
    const root=$('#vfdSim');if(!root)return;
    const mode=$('#vfdMode'),reference=$('#vfdReference'),ramp=$('#vfdRamp'),run=$('#vfdRunButton'),stop=$('#vfdStopButton');
    const label=$('#vfdReferenceLabel'),refOut=$('#vfdReferenceOut'),rampOut=$('#vfdRampOut'),help=$('#vfdModeHelp'),inputState=$('#vfdInputState'),status=$('#vfdStatus'),frequency=$('#vfdFrequency'),speed=$('#vfdSpeed'),voltage=$('#vfdVoltageRef'),rotor=$('#vfdRotor'),motorStatus=$('#vfdMotorStatus'),graph=$('#vfdOutputGraph');
    if(!mode||!reference||!ramp||!run||!stop)return;
    let runCommand=false,outputHz=0,lastFrame=performance.now(),lastPaint=0,lastGraphHz=-1;
    const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
    const fmt=(v,d=1)=>Number(v).toLocaleString('nl-BE',{minimumFractionDigits:d,maximumFractionDigits:d});
    const setText=(el,text)=>{if(el&&el.textContent!==text)el.textContent=text;};
    function updateMode(){
      const remote=mode.value==='remote';
      const setpoint=Number(reference.value);
      label.textContent=remote?'AI1 · 0–10 V frequentiereferentie':'Keypad · frequentiecommando';
      refOut.textContent=remote?`${fmt(setpoint/5,1)} V · ${fmt(setpoint,0)} Hz`:`${fmt(setpoint,0)} Hz`;
      reference.setAttribute('aria-valuetext',remote?`${fmt(setpoint/5,1)} volt, ${fmt(setpoint,0)} hertz`:`${fmt(setpoint,0)} hertz`);
      help.textContent=remote?'Remote-model: DI1 is het run-commando; de schuif stelt AI1 lineair in op 0–10 V voor 0–50 Hz. Openen van DI1 laat dit model volgens de deceleratieramp stoppen; een echte drive kan anders zijn ingesteld.':'Keypad-model: RUN geeft een startcommando; STOP vraagt een gecontroleerde ramp naar 0 Hz.';
      run.textContent=remote?'DI1 sluiten · RUN':'RUN';
      stop.textContent=remote?'DI1 openen · STOP':'STOP';
      paintStatus();
    }
    function drawOutput(f){
      if(!graph)return;
      const x0=62,width=600,mid=120,amp=74;
      const makePath=phase=>{let d='';for(let i=0;i<=360;i++){const t=i/360*.1,theta=2*Math.PI*f*t+phase,y=f<.05?mid:mid-amp*Math.sin(theta);d+=(i?'L':'M')+(x0+width*i/360).toFixed(2)+' '+y.toFixed(2);}return d;};
      const colors=['#d05c4c','#4186be','#8b64b6'];
      const phases=[0,-2*Math.PI/3,-4*Math.PI/3];
      const traces=phases.map((phase,i)=>`<path class="vfd-wave-${i}" d="${makePath(phase)}"/>`).join('');
      graph.innerHTML=`<title>${f<.05?'Geen draaiende uitgangsfrequentie':`Genormaliseerde U, V en W bij ${fmt(f,1)} hertz`}</title><g class="vfd-wave-grid"><path d="M${x0} 45H${x0+width}M${x0} 83H${x0+width}M${x0} 120H${x0+width}M${x0} 157H${x0+width}M${x0} 195H${x0+width}"/>${[0,1,2,3,4].map(i=>`<path d="M${x0+i*width/4} 35V205"/>`).join('')}</g><path class="vfd-wave-axis" d="M${x0} 120H${x0+width}M${x0} 35V205"/>${traces}<g class="vfd-wave-ticks"><text x="${x0}" y="229" text-anchor="middle">0 ms</text><text x="${x0+width/4}" y="229" text-anchor="middle">25</text><text x="${x0+width/2}" y="229" text-anchor="middle">50</text><text x="${x0+3*width/4}" y="229" text-anchor="middle">75</text><text x="${x0+width}" y="229" text-anchor="middle">100 ms</text></g>`;
      graph.setAttribute('aria-label',`Genormaliseerde drie fasen op de drive-uitgang bij ${fmt(f,1)} hertz in een venster van 100 milliseconden; U, V en W zijn 120 graden verschoven.`);
    }
    function paintStatus(){
      const setpoint=Number(reference.value),remote=mode.value==='remote';
      const state=runCommand?(outputHz>=setpoint-.12?'RUN · OP SETPOINT':'FREQUENTIE OPBOUW'):outputHz>.12?'FREQUENTIE AFBOUW':'GESTOPT';
      setText(status,state);
      run.setAttribute('aria-pressed',String(runCommand));
      run.classList.toggle('is-active',runCommand);
      setText(inputState,remote?`DI1 ${runCommand?'gesloten · RUN':'open · STOP'} · AI1 ${fmt(setpoint/5,1)} V van 0–10 V`:'DI1 niet gebruikt · keypadreferentie '+fmt(setpoint,1)+' Hz');
      setText(motorStatus,outputHz>.1?`Motor draait · ${fmt(outputHz,1)} Hz`:'Motor stil');
    }
    run.addEventListener('click',()=>{runCommand=true;paintStatus();});
    stop.addEventListener('click',()=>{runCommand=false;paintStatus();});
    mode.addEventListener('change',()=>{updateMode();paintStatus();});
    reference.addEventListener('input',()=>{const setpoint=Number(reference.value),remote=mode.value==='remote';refOut.textContent=remote?`${fmt(setpoint/5,1)} V · ${fmt(setpoint,0)} Hz`:`${fmt(setpoint,0)} Hz`;reference.setAttribute('aria-valuetext',remote?`${fmt(setpoint/5,1)} volt, ${fmt(setpoint,0)} hertz`:`${fmt(setpoint,0)} hertz`);paintStatus();});
    ramp.addEventListener('input',()=>{rampOut.textContent=`${ramp.value} s`});
    function frame(now){
      if(!root.isConnected)return;
      const dt=clamp((now-lastFrame)/1000,0,.12);lastFrame=now;
      const target=runCommand?Number(reference.value):0;
      const rate=50/Math.max(1,Number(ramp.value));
      outputHz+=clamp(target-outputHz,-rate*dt,rate*dt);
      outputHz=clamp(outputHz,0,50);
      if(now-lastPaint>=100){
        const setpoint=Number(reference.value),rpm=1450*outputHz/50,uPercent=100*outputHz/50;
        frequency.textContent=`${fmt(setpoint,1)} → ${fmt(outputHz,1)} Hz`;
        speed.textContent=`≈ ${Math.round(rpm).toLocaleString('nl-BE')} rpm`;
        voltage.innerHTML=`${fmt(uPercent,0)}% van U<sub>nom</sub>`;
        const duration=outputHz>.1?clamp(60/Math.max(rpm,1),.12,4):4;
        rotor.style.setProperty('--ms-vfd-rotation-duration',`${duration}s`);
        rotor.classList.toggle('is-rotating',outputHz>.1);
        paintStatus();
        if(Math.abs(outputHz-lastGraphHz)>=.15||outputHz<.05){drawOutput(outputHz);lastGraphHz=outputHz;}
        lastPaint=now;
      }
      requestAnimationFrame(frame);
    }
    refOut.textContent=`${fmt(Number(reference.value),0)} Hz`;
    rampOut.textContent=`${ramp.value} s`;
    updateMode();drawOutput(0);requestAnimationFrame(frame);
  }
  function note(title,text){return `<div class="ms-note"><strong>${esc(title)}</strong>${esc(text)}</div>`;}
  function warn(title,text){return `<div class="ms-warn"><strong>${esc(title)}</strong>${esc(text)}</div>`;}
  function terminalDiagram(mode){
    const xs=[100,280,460], yTop=140, yBottom=220;
    const isStar=mode==='STER';
    const links=isStar
      ?`<rect class="tb-bridge" x="100" y="213" width="360" height="14" rx="7"/>`
      :xs.map(x=>`<rect class="tb-bridge" x="${x-7}" y="140" width="14" height="80" rx="7"/>`).join('');
    const windings=[
      {coil:'u',d:windingPath(xs[0],yTop,xs[1],yBottom,3,8)},
      {coil:'v',d:windingPath(xs[1],yTop,xs[2],yBottom,3,8)},
      {coil:'w',d:windingPath(xs[2],yTop,xs[0],yBottom,3,8)}
    ];
    const coilHalos=windings.map(w=>`<path class="tb-coil-halo" d="${w.d}"/>`).join('');
    const coilPaths=windings.map(w=>`<path class="tb-coil tb-${w.coil}" d="${w.d}"><title>${w.coil.toUpperCase()}-wikkeling met twee klemuiteinden</title></path>`).join('');
    const terminals=[...xs.map((x,i)=>({x,y:yTop,label:['U1','V1','W1'][i],row:'top'})),...xs.map((x,i)=>({x,y:yBottom,label:['W2','U2','V2'][i],row:'bottom'}))];
    const phases=xs.map((x,i)=>`<text class="tb-phase" x="${x}" y="58" text-anchor="middle">L${i+1}</text><path class="tb-phase-line" d="M${x} 67V98"/><path class="tb-phase-arrow" d="M${x-5} 94L${x} 102L${x+5} 94Z"/>`).join('');
    const terminalMarks=terminals.map(t=>`<circle class="tb-terminal" cx="${t.x}" cy="${t.y}" r="12"/><circle class="tb-terminal-core" cx="${t.x}" cy="${t.y}" r="5"/><text class="tb-label" x="${t.x}" y="${t.row==='top'?122:247}" text-anchor="middle">${t.label}</text>`).join('');
    const title=isStar?'STER (Y) · KLEMMENBORD MET WINDINGEN':'DRIEHOEK (Δ) · KLEMMENBORD MET WINDINGEN';
    const aria=isStar
      ?'Klemmenbord in ster: boven U1, V1 en W1 met L1, L2 en L3; onder W2, U2 en V2 met één horizontale brug. De drie gekleurde wikkelingen U1-U2, V1-V2 en W1-W2 zijn zichtbaar in de kast.'
      :'Klemmenbord in driehoek: boven U1, V1 en W1 met L1, L2 en L3; onder W2, U2 en V2. Drie verticale bruggen vormen U1-W2, V1-U2 en W1-V2; de drie gekleurde wikkelingen zijn zichtbaar in de kast.';
    return `<svg class="ms-terminal-svg" viewBox="0 0 560 335" role="img" aria-label="${aria}"><title>${title}</title><text x="280" y="27" class="tb-heading" text-anchor="middle">${title}</text>${phases}<rect class="tb-board" x="35" y="101" width="490" height="160" rx="16"/>${coilHalos}${coilPaths}${links}${terminalMarks}<g class="tb-coil-legend"><path class="tb-u" d="M83 288h30"/><text x="120" y="293">U1–U2</text><path class="tb-v" d="M230 288h30"/><text x="267" y="293">V1–V2</text><path class="tb-w" d="M377 288h30"/><text x="414" y="293">W1–W2</text></g><text class="tb-footer" x="280" y="321" text-anchor="middle">Wikkelingen gekleurd · volg altijd de werkelijke klemletters</text></svg>`;
  }
  function windingPath(x1,y1,x2,y2,turns=4,amplitude=8){
    const dx=x2-x1,dy=y2-y1,length=Math.hypot(dx,dy)||1,nx=-dy/length,ny=dx/length,steps=turns*16,points=[];
    for(let i=0;i<=steps;i++){
      const t=i/steps,offset=amplitude*Math.sin(Math.PI*2*turns*t);
      points.push(`${(x1+dx*t+nx*offset).toFixed(1)} ${(y1+dy*t+ny*offset).toFixed(1)}`);
    }
    return `M${points.join(' L')}`;
  }
  function windingDiagram(mode){
    if(mode==='STER'){
      const left=windingPath(140,92,280,188,4,10),right=windingPath(420,92,280,188,4,10),bottom=windingPath(280,198,280,300,4,9);
      return `<svg class="ms-winding-svg" viewBox="0 0 560 380" role="img" aria-label="Duidelijk Y-vormig wikkelingenschema in ster: de W1-W2-, U1-U2- en V1-V2-wikkelingen lopen van L3, L1 en L2 naar het gemeenschappelijke sterpunt W2, U2 en V2."><title>Drie wikkelingen in een duidelijke stervorm</title><text class="mw-heading" x="280" y="25" text-anchor="middle">DRIE WIKKELINGEN IN STER (Y)</text><text class="mw-phase" x="140" y="53" text-anchor="middle">L3</text><text class="mw-phase" x="420" y="53" text-anchor="middle">L1</text><path class="mw-wire" d="M140 58V78M420 58V78"/><path class="mw-coil mw-w" d="${left}"><title>W-wikkeling W1 naar W2</title></path><path class="mw-coil mw-u" d="${right}"><title>U-wikkeling U1 naar U2</title></path><path class="mw-coil mw-v" d="${bottom}"><title>V-wikkeling V1 naar V2</title></path><circle class="mw-node" cx="140" cy="92" r="7"/><circle class="mw-node" cx="420" cy="92" r="7"/><circle class="mw-node" cx="280" cy="300" r="7"/><circle class="mw-starpoint" cx="280" cy="193" r="9"/><text class="mw-terminal" x="117" y="98" text-anchor="end">W1</text><text class="mw-terminal" x="443" y="98">U1</text><text class="mw-terminal" x="296" y="306">V1</text><path class="mw-wire" d="M289 193H337"/><rect class="mw-star-label-bg" x="337" y="169" width="180" height="49" rx="8"/><text class="mw-caption" x="427" y="187" text-anchor="middle">STERPUNT</text><text class="mw-caption" x="427" y="205" text-anchor="middle">W2 · U2 · V2</text><text class="mw-phase" x="280" y="352" text-anchor="middle">L2</text><path class="mw-wire" d="M280 320V337"/><text class="mw-foot" x="280" y="367" text-anchor="middle">De samengevoegde uiteinden zijn geen nulgeleider.</text></svg>`;
    }
    const u=windingPath(280,80,430,270,5,9),v=windingPath(430,270,130,270,5,9),w=windingPath(130,270,280,80,5,9);
    return `<svg class="ms-winding-svg" viewBox="0 0 560 380" role="img" aria-label="Wikkelingenschema in driehoek: U1 is gekoppeld met W2, V1 met U2 en W1 met V2; de drie gekleurde windingen vormen samen een gesloten driehoek."><title>Drie gekleurde wikkelingen in een gesloten driehoek</title><text class="mw-heading" x="280" y="25" text-anchor="middle">DRIE WIKKELINGEN IN DRIEHOEK (Δ)</text><text class="mw-phase" x="280" y="52" text-anchor="middle">L1</text><path class="mw-wire" d="M280 58V70"/><path class="mw-wire" d="M439 270H480M121 270H80"/><text class="mw-phase" x="497" y="276">L2</text><text class="mw-phase" x="63" y="276" text-anchor="end">L3</text><path class="mw-coil mw-u" d="${u}"><title>U-wikkeling van U1 naar U2</title></path><path class="mw-coil mw-v" d="${v}"><title>V-wikkeling van V1 naar V2</title></path><path class="mw-coil mw-w" d="${w}"><title>W-wikkeling van W1 naar W2</title></path><circle class="mw-node" cx="280" cy="80" r="7"/><circle class="mw-node" cx="430" cy="270" r="7"/><circle class="mw-node" cx="130" cy="270" r="7"/><text class="mw-terminal" x="258" y="75" text-anchor="end">W2</text><text class="mw-terminal" x="302" y="75">U1</text><text class="mw-terminal" x="447" y="258">U2</text><text class="mw-terminal" x="447" y="283">V1</text><text class="mw-terminal" x="113" y="258" text-anchor="end">W1</text><text class="mw-terminal" x="113" y="283" text-anchor="end">V2</text><g class="mw-coil-legend"><path class="mw-u" d="M92 333h28"/><text x="128" y="338">U1–U2</text><path class="mw-v" d="M235 333h28"/><text x="271" y="338">V1–V2</text><path class="mw-w" d="M378 333h28"/><text x="414" y="338">W1–W2</text></g><text class="mw-foot" x="280" y="365" text-anchor="middle">Knooppunten: U1–W2 · V1–U2 · W1–V2</text></svg>`;
  }
  function quizBlock(q,options,correct,explain){
    const id='q'+Math.random().toString(36).slice(2,8);
    return `<article class="ms-quick-check" data-quiz="${id}" data-answer="${correct}" data-explain="${esc(explain)}"><h3>${esc(q)}</h3><div class="ms-qbtns">${options.map((o,i)=>`<button type="button" data-answer="${i}">${esc(o)}</button>`).join('')}</div><p class="ms-result" aria-live="polite"></p></article>`;
  }
  function freshState(key){
    return {nood:false,stop:false,s2:false,s3:false,k1:false,k2:false,k3:false,k4:false,k5:false,t:0,delay:schemaInfo[key].delay||4,phase:'idle',changeTime:0,lastBlock:'',};
  }
  function stopAll(st){st.k1=false;st.k2=false;st.k3=false;st.k4=false;st.k5=false;st.phase='idle';st.t=0;st.changeTime=0;}
  function stepState(st,key){
    const mode=schemaInfo[key].mode;
    const enabled=!st.nood&&!st.stop;
    if(mode==='startstop'){
      st.k1=enabled&&(st.s2||st.k1);
      if(!st.k1){st.t=0;st.phase='idle';}
      return;
    }
    if(mode==='yd'){
      st.k1=enabled&&(st.s2||st.k1);
      if(!st.k1){st.k3=false;st.k4=false;st.phase='idle';st.t=0;st.changeTime=0;return;}
      if(st.phase==='idle'){st.phase='star';st.t=0;st.changeTime=0;}
      if(st.phase==='star'&&st.t>=st.delay){st.phase='changeover';st.changeTime=0;}
      if(st.phase==='changeover'&&st.changeTime>=.18)st.phase='delta';
      st.k4=st.phase==='star'; // EPLAN role: K4 = star
      st.k3=st.phase==='delta'; // EPLAN role: K3 = delta
      return;
    }
    // Schema 5: richtingscontactoren K1/K2, timer K3, ster K5, driehoek K4.
    if(!enabled){stopAll(st);return;}
    if(st.s2&&!st.k1&&!st.k2){st.k1=true;st.k2=false;st.phase='star';st.t=0;st.changeTime=0;}
    if(st.s3&&!st.k1&&!st.k2){st.k2=true;st.k1=false;st.phase='star';st.t=0;st.changeTime=0;}
    const running=st.k1||st.k2;
    if(!running){st.k3=false;st.k4=false;st.k5=false;st.phase='idle';st.t=0;st.changeTime=0;return;}
    if(st.phase==='idle')st.phase='star';
    if(st.phase==='star'&&st.t>=st.delay){st.phase='changeover';st.changeTime=0;}
    if(st.phase==='changeover'&&st.changeTime>=.18)st.phase='delta';
    st.k3=true;st.k5=st.phase==='star';st.k4=st.phase==='delta';
  }
  function tickTrainer(dt){
    if(!trainerState)return;
    const s=trainerState,key=trainerSchema;
    stepState(s,key);
    const running=s.k1||s.k2;
    if(running&&s.phase==='star')s.t=Math.min(s.t+dt,s.delay);
    else if(running&&s.phase==='changeover')s.changeTime=Math.min(s.changeTime+dt,.18);
    stepState(s,key);
    updateTrainerText();
    renderCanvasIfChanged();
  }
  function contactItems(st,key){
    const buttonActionFor=id=>{
      if(id==='S0')return 'noodstop';
      if(id==='S1')return 'stop';
      if(key==='s5'&&id==='S2')return 'startR';
      if(key==='s5'&&id==='S3')return 'startL';
      if(id==='S2')return 'start';
      return null;
    };
    const out=[]; const add=(id,x,y,nc,when,label,glow,power=false)=>out.push({id,x,y,nc,closed:when(),label,glow:typeof glow==='function'?!!glow():!!glow,power,wire:power?null:(controlWireTargets[key]||{})[id]||null,buttonAction:power?null:buttonActionFor(id)});
    const bool=(k)=>!!st[k];
    const timerNC=()=>st.phase==='idle'||st.phase==='star';
    const timerNO=()=>st.phase==='delta';
    const s4=key==='s4';
    if(key==='s1'||key==='s2'){
      specs[key].contacts.forEach(([id,x,y,type,state,label])=>{
        const get=()=>state[0]==='!'?!bool(state.slice(1)):bool(state);
        const glow=()=>id==='K1-13-14'?st.k1:id==='S2'?st.s2:false;
        add(id,x,y,type==='nc',get,label,glow);
      });
      specs[key].main.k1.forEach((p,i)=>add(`K1-L${i+1}-T${i+1}`,p[0],p[1],false,()=>st.k1,`K1 · hoofdcontact L${i+1}–T${i+1}`,()=>st.k1,true));
      return out;
    }
    if(key==='s3'||key==='s4'){
      specs[key].contacts.forEach(([id,x,y,type,state,label])=>{
        let get,glow=false;
        if(state==='timerNO'){get=timerNO;glow=timerNO;}
        else if(state==='timerNC'){get=timerNC;glow=()=>st.phase==='star';}
        else if(state==='k4nc'){get=()=>!st.k4;glow=()=>st.k3;}
        else if(state==='k3nc'){get=()=>!st.k3;glow=()=>st.k4;}
        else if(state[0]==='!'){get=()=>!bool(state.slice(1));}
        else {get=()=>bool(state);glow=()=>id==='S2'?st.s2:!!st[state];}
        add(id,x,y,type==='nc',get,label,glow);
      });
      for(const name of ['k1','k3','k4']) specs[key].main[name].forEach((p,i)=>{
        const role=name==='k4'?'ster':name==='k3'?'driehoek':'lijn';
        const active=name==='k4'?st.k4:name==='k3'?st.k3:st.k1;
        add(`${name.toUpperCase()}-${name==='k4'?'star':name==='k3'?'delta':'line'}-${i+1}`,p[0],p[1],false,()=>active,`${name.toUpperCase()} ${role} · hoofdcontact ${i+1}`,()=>active,true);
      });
      return out;
    }
    // Schema 5: 14 stuurcontacten + 12 hoofdcontacten.
    specs.s5.contacts.forEach(([id,x,y,type,state,label])=>{
      let get,glow=false;
      if(state==='timerNO'){get=timerNO;glow=timerNO;}
      else if(state==='timerNC'){get=timerNC;glow=()=>st.phase==='star';}
      else if(state==='!k2'||state==='!k1'){get=()=>!bool(state.slice(1));}
      else if(state==='k5nc'){get=()=>!st.k5;glow=()=>st.k4;}
      else if(state==='k4nc'){get=()=>!st.k4;glow=()=>st.k5;}
      else if(state==='run'){get=()=>st.k1||st.k2;glow=()=>st.k1||st.k2;}
      else if(state[0]==='!'){get=()=>!bool(state.slice(1));}
      else {get=()=>bool(state);glow=()=>bool(state);}
      add(id,x,y,type==='nc',get,label,glow);
    });
    for(const name of ['k1','k2','k4','k5']) specs.s5.main[name].forEach((p,i)=>{
      const active=()=>bool(name);const role=name==='k5'?'ster':name==='k4'?'driehoek':name==='k2'?'links':'rechts';
      const id=name==='k1'||name==='k2'?`${name.toUpperCase()}-L${i+1}-T${i+1}`:`${name.toUpperCase()}-${name==='k5'?'star':'delta'}-${i+1}`;
      add(id,p[0],p[1],false,active,`${name.toUpperCase()} ${role} · hoofdcontact ${i+1}`,active,true);
    });
    return out;
  }
  const priorStates=new Map(), flashUntil=new Map();
  let canvasSignature='';
  function svgContact(c,now){
    const active=c.glow&&c.closed, flash=(flashUntil.get(c.id)||0)>now;
    const halo=active?`<circle class="eplan-contact-halo${flash?' is-pulsing':''}" cx="0" cy="0" r="21" vector-effect="non-scaling-stroke"/>`:flash?'<circle class="eplan-contact-halo is-flash-only" cx="0" cy="0" r="21" vector-effect="non-scaling-stroke"/>':'';
    const wire=c.power?{x:c.x+6,top:c.y-22,bottom:c.y+22}:c.wire;
    // Anchor every contact group to its measured red conductor; the open blade extends left from it.
    const x=wire?wire.x-7:(c.power?c.x:c.x-6), y=c.power?c.y:c.y-3;
    const open=c.power?{x1:-7,y1:-12,x2:7,y2:12}:{x1:-7,y1:-7,x2:7,y2:7};
    const shut=wire?{x1:wire.x-x,y1:wire.top-y,x2:wire.x-x,y2:wire.bottom-y}:(c.power?{x1:6,y1:-22,x2:6,y2:22}:{x1:0,y1:-7,x2:0,y2:7});
    const blade=c.closed?shut:open;
    const cover=`<line class="eplan-contact-cover" x1="${open.x1}" y1="${open.y1}" x2="${open.x2}" y2="${open.y2}"/><line class="eplan-contact-cover" x1="${shut.x1}" y1="${shut.y1}" x2="${shut.x2}" y2="${shut.y2}"/>`;
    const switched=`${cover}<line class="eplan-contact-blade" x1="${blade.x1}" y1="${blade.y1}" x2="${blade.x2}" y2="${blade.y2}" stroke="${c.closed?'#21834d':'#bd7d1f'}"/>`;
    const wireAttrs=wire?`data-wire-x="${wire.x}" data-wire-top="${wire.top}" data-wire-bottom="${wire.bottom}"`:'';
    const action=c.buttonAction, interactive=!!action;
    const actionLabel=({start:'Start',startR:'Start rechts',startL:'Start links',stop:'Stop',noodstop:'Noodstop'})[action]||'';
    const actionAttrs=interactive?`data-button-action="${esc(action)}" tabindex="0" role="button" aria-label="${esc(c.label)} · ${c.closed?'gesloten':'open'} · klik om ${esc(actionLabel)} te bedienen"`:`role="img" aria-label="${esc(c.label)} · ${c.closed?'gesloten':'open'}"`;
    const hit=interactive?'<circle class="eplan-button-hit" cx="0" cy="0" r="24"/>':'';
    const title=`${c.label} · ${c.closed?'gesloten':'open'}${interactive?' · klik om '+actionLabel+' te bedienen':''}`;
    return `<g class="eplan-contact${interactive?' is-operable':''}" data-contact-id="${esc(c.id)}" data-state="${c.closed?'closed':'open'}" data-normally="${c.nc?'nc':'no'}" data-circuit="${c.power?'power':'control'}" ${wireAttrs} transform="translate(${x} ${y})" ${actionAttrs}><title>${esc(title)}</title>${hit}${halo}${switched}</g>`;
  }
  function deviceGlowLevel(st,key){
    if(key==='s1')return st.k1?1:0;
    if(key==='s2')return st.k1?2:0;
    if(key==='s3')return st.k3?2:st.k4?1:0;
    if(key==='s4')return st.k3?2:st.k4?1:0;
    if(key==='s5')return st.k4?2:st.k5?1:0;
    return 0;
  }
  function motorDirection(st,key){
    if(key==='s1'||key==='s2')return st.k1?'right':'';
    if(key==='s4'&&deviceGlowLevel(st,key))return 'right';
    if(key==='s5'&&deviceGlowLevel(st,key))return st.k1?'right':st.k2?'left':'';
    return '';
  }
  function svgDeviceOverlays(st,key){
    const level=deviceGlowLevel(st,key),direction=motorDirection(st,key);
    if(!level&&!direction)return '';
    const levelClass=`is-level-${level}`,defs=`<defs>
      <radialGradient id="eplanLampAura"><stop offset="0%" stop-color="#fff9b6" stop-opacity=".92"/><stop offset="48%" stop-color="#ffe24b" stop-opacity=".64"/><stop offset="100%" stop-color="#ffc400" stop-opacity="0"/></radialGradient>
      <radialGradient id="eplanMotorAura"><stop offset="0%" stop-color="#fff9ad" stop-opacity=".36"/><stop offset="58%" stop-color="#ffdf45" stop-opacity=".24"/><stop offset="100%" stop-color="#ffc400" stop-opacity="0"/></radialGradient>
      <marker id="eplanMotorArrowHead" viewBox="0 0 18 18" refX="16" refY="9" markerWidth="18" markerHeight="18" markerUnits="userSpaceOnUse" orient="auto"><path d="M0 0 L18 9 L0 18 Z" fill="#1769d2" stroke="#fff" stroke-width="1.4"/></marker>
    </defs>`;
    let glow='';
    if(key==='s3'&&level){
      const lamps=[['E1',1362.5,946.5],['E2',1402.5,987.5],['E3',1442.5,1027.5]];
      glow=`<g class="eplan-device-overlay eplan-lamp-glow ${levelClass}" data-device="lamps" data-light-level="${level}" data-stage="${level===1?'star':'delta'}" aria-label="Drie lampen ${level===1?'zwak geel':'fel geel'} verlicht" aria-hidden="true">${lamps.map(([name,x,y])=>`<g class="eplan-indicator-lamp" data-lamp="${name}" transform="translate(${x} ${y})"><circle class="eplan-lamp-aura" r="23" fill="url(#eplanLampAura)"/><circle class="eplan-lamp-core" r="9.5"/></g>`).join('')}</g>`;
    }
    const motorCenters={s1:[1383,1028],s2:[1402,1027],s4:[1403,1014],s5:[1384,988]};
    if(motorCenters[key]&&level){
      const [cx,cy]=motorCenters[key];
      glow=`<g class="eplan-device-overlay eplan-motor-glow ${levelClass}" data-device="motor" data-light-level="${level}" data-stage="${level===1?'star':'delta'}" data-center-x="${cx}" data-center-y="${cy}"${direction?` data-direction="${direction}"`:''} aria-label="Motor ${level===1?'geel verlicht':'fel geel verlicht'}${direction?` · richting ${direction==='right'?'rechts':'links'}`:''}" aria-hidden="true"><circle class="eplan-motor-aura" cx="${cx}" cy="${cy}" r="66" fill="url(#eplanMotorAura)"/><circle class="eplan-motor-disc" cx="${cx}" cy="${cy}" r="38"/></g>`;
    }
    let arrow='';
    if(direction&&motorCenters[key]){
      const cx=motorCenters[key][0],cy=1205,r=36;
      const arrowPath=direction==='right'?`M ${cx} ${cy-r} A ${r} ${r} 0 1 1 ${cx-r} ${cy}`:`M ${cx} ${cy-r} A ${r} ${r} 0 1 0 ${cx+r} ${cy}`;
      arrow=`<g class="eplan-direction-indicator direction-${direction}" data-direction="${direction}" data-arrow-position="bottom" data-center-x="${cx}" data-center-y="${cy}" style="--motor-arrow-origin-x:${cx}px;--motor-arrow-origin-y:${cy}px" aria-label="Rotatiepijl onderaan: motor draait ${direction==='right'?'rechtsom':'linksom'}" aria-hidden="true"><path class="eplan-direction-underlay" d="${arrowPath}"/><path class="eplan-direction-arrow" d="${arrowPath}" marker-end="url(#eplanMotorArrowHead)"/></g>`;
    }
    return `${defs}${glow}${arrow}`;
  }
  function renderCanvasIfChanged(){
    const svg=$('#msSvg'), box=$('#msPlanBox'); if(!svg||!box||!trainerState)return;
    const c=contactItems(trainerState,trainerSchema);
    const deviceLevel=deviceGlowLevel(trainerState,trainerSchema);
    const direction=motorDirection(trainerState,trainerSchema);
    const signature=c.map(x=>x.id+':'+(x.closed?1:0)+':'+(x.glow?1:0)).join('|')+`|device:${deviceLevel}:${direction}`;
    if(signature===canvasSignature)return;
    const activeButton=document.activeElement?.closest?.('.eplan-contact.is-operable');
    const focusedContactId=activeButton&&svg.contains(activeButton)?activeButton.dataset.contactId:null;
    const now=performance.now();
    c.forEach(x=>{const state=`${x.closed?1:0}:${x.glow?1:0}`;if(priorStates.has(x.id)&&priorStates.get(x.id)!==state)flashUntil.set(x.id,now+650);priorStates.set(x.id,state);});
    canvasSignature=signature;
    const info=schemaInfo[trainerSchema];
    svg.innerHTML=`<image href="${esc(info.asset)}" x="0" y="0" width="${PLAN_W}" height="${PLAN_H}" preserveAspectRatio="none"/>${svgDeviceOverlays(trainerState,trainerSchema)}${c.map(x=>svgContact(x,now)).join('')}`;
    svg.setAttribute('role','group');
    svg.setAttribute('aria-label',info.title+' · EPLAN-tekening met bedienbare Start-, Stop- en noodstopcontacten');
    if(focusedContactId)svg.querySelector(`[data-contact-id="${focusedContactId}"]`)?.focus({preventScroll:true});
    const pending=[...flashUntil.values()].some(t=>t>now);
    if(pending){if(animationTimer)clearTimeout(animationTimer);animationTimer=setTimeout(()=>{animationTimer=null;canvasSignature='';renderCanvasIfChanged();},675);}
    applyZoom();
  }
  function applyZoom(){
    const svg=$('#msSvg'),box=$('#msPlanBox');if(!svg||!box)return;
    if(!fitZoom)fitZoom=Math.max(.08,box.clientWidth/PLAN_W);
    const px=Math.max(.08,fitZoom*zoom);
    const w=Math.max(1,Math.round(PLAN_W*px)),h=Math.max(1,Math.round(PLAN_H*px));
    svg.setAttribute('width',String(w));svg.setAttribute('height',String(h));
    svg.style.width=w+'px';svg.style.height=h+'px';
    const out=$('#msZoomLabel');if(out)out.textContent=Math.round(zoom*100)+'%';
  }
  function fitPlan(){
    const box=$('#msPlanBox');if(!box)return;
    const target=$('.ms-eplan-block');
    const fullscreen=!!target&&(document.fullscreenElement===target||document.webkitFullscreenElement===target||target.classList.contains('is-fullscreen'));
    const fitWidth=box.clientWidth/PLAN_W,fitHeight=box.clientHeight/PLAN_H;
    fitZoom=Math.max(.08,fullscreen&&box.clientHeight?Math.min(fitWidth,fitHeight):fitWidth);zoom=1;applyZoom();box.scrollLeft=0;box.scrollTop=0;
  }
  function contactIdClosed(st,key,id){const x=contactItems(st,key).find(v=>v.id===id);return x?x.closed:false;}
  function updateTrainerText(){
    const st=trainerState,key=trainerSchema,info=schemaInfo[key];if(!st)return;
    const title=$('#msTitle'),blurb=$('#msBlurb'),path=$('#msPath'),hint=$('#msHint'),outs=$('#msOutputs'),ctrl=$('#msCtrl');
    if(title)title.textContent=info.title;
    if(blurb)blurb.textContent=key==='s4'?'Schema 4 is het live EPLAN-canvas. Start met S2: K1 trekt aan, K2 begint de tijd te tellen en K4 vormt de sterstart. Na de ingestelde tijd schakelt K2 over; K4 valt af en K3 vormt driehoek. Stop met S1 of S0.':info.hint;
    const transition=st.phase==='changeover';
    let stage=transition?'ONDERBREKING':key==='s5'?(st.k4?'DRIEHOEK':st.k5?'STER':'uit'):(st.k3?'DRIEHOEK':st.k4?'STER':'uit');
    if(key==='s1'||key==='s2')stage=st.k1?'INGESCHAKELD':'uit';
    let p='Ruststand — S0 en de stopcontacten zijn gesloten; start staat open.';
    if(st.nood)p='Noodstop S0 ingedrukt — de stuurkring valt af en alle contactoren worden spanningsloos.';
    else if(st.stop)p=`Stop ${info.stop} bediend — het NC-contact opent en de contactoren vallen af.`;
    else if(key==='s1'||key==='s2')p=st.k1?'K1 trekt aan en houdt zichzelf vast via 13–14; de hoofdcontacten schakelen de motor.':'Ruststand — S0 en S1 zijn gesloten; S2 staat open; K1 is afgevallen.';
    else if(transition)p=`Omschakeling: korte onderbreking — ${key==='s5'?'K5 ster':'K4 ster'} is afgevallen; de driehoekcontactor blijft nog ${Math.max(0,.18-st.changeTime).toFixed(2).replace('.',',')} s open.`;
    else if(stage==='STER')p=`STER-startfase — ${key==='s5'?'K5':'K4'} is aangetrokken; de timer telt ${Math.max(0,st.delay-st.t).toFixed(1).replace('.',',')} s.`;
    else if(stage==='DRIEHOEK')p=`De timer is verstreken: NC opent, NO sluit; ${key==='s5'?'K5':'K4'} ster valt af en ${key==='s5'?'K4':'K3'} driehoek trekt aan.`;
    else if(key==='s5'&&st.k1)p='Rechts geselecteerd met K1; K2 links blijft door de vergrendeling open.';
    else if(key==='s5'&&st.k2)p='Links geselecteerd met K2; K1 rechts blijft door de vergrendeling open.';
    if(path)path.textContent=p;
    if(outs){
      const pill=(label,value,on=false,warn=false)=>`<div class="ms-out ${on?'on':''} ${warn?'warn':''}"><span>${esc(label)}</span><strong>${esc(value)}</strong></div>`;
      let rows=[];
      if(key==='s1'||key==='s2')rows=[pill('S0 noodstop',st.nood?'ingedrukt':'vrij',false,st.nood),pill('K1 lijn',st.k1?'gesloten':'open',st.k1),pill('Motor',st.k1?(key==='s1'?'ster':'driehoek'):'gestopt',st.k1),pill('Zelfhouding',st.k1?'K1 13–14 gesloten':'open',st.k1)];
      else if(key==='s3'||key==='s4')rows=[pill('K1 lijn',st.k1?'gesloten':'open',st.k1),pill('K4 ster',st.k4?'gesloten':'open',st.k4),pill('K3 driehoek',st.k3?'gesloten':'open',st.k3),pill('Tijdrelais K2',st.k1?st.phase:'uit',st.phase==='star'||transition)];
      else rows=[pill('Richting',st.k1?'rechts':st.k2?'links':'uit',st.k1||st.k2),pill('K3 timer',st.k3?'actief':'uit',st.k3),pill('K5 ster',st.k5?'gesloten':'open',st.k5),pill('K4 driehoek',st.k4?'gesloten':'open',st.k4)];
      outs.innerHTML=rows.join('');
    }
    if(ctrl){
      if(ctrl.dataset.schema!==key){
        if(key==='s5')ctrl.innerHTML=`<button type="button" class="st-start" data-act="startR">Start rechts S2</button><button type="button" class="st-start" data-act="startL">Start links S3</button><button type="button" class="st-stop" data-act="stop1">Stop S1</button><button type="button" class="st-stop" data-act="noodstop" aria-pressed="${st.nood}">Noodstop S0</button><button type="button" class="ms-ghost" data-act="fast">Timer 1 s</button><button type="button" class="ms-ghost" data-act="slow">Timer 3 s</button><button type="button" class="ms-ghost" data-act="reset">Alles uit</button>`;
        else ctrl.innerHTML=`<button type="button" class="st-start" data-act="start">Start ${esc(info.start)}</button><button type="button" class="st-stop" data-act="stop">Stop ${esc(info.stop)}</button><button type="button" class="st-stop" data-act="noodstop" aria-pressed="${st.nood}">Noodstop S0</button>${info.mode==='yd'?'<button type="button" class="ms-ghost" data-act="fast">Timer 1 s</button><button type="button" class="ms-ghost" data-act="slow">Timer 4 s</button>':''}<button type="button" class="ms-ghost" data-act="reset">Alles uit</button>`;
        ctrl.dataset.schema=key;
      }
      ctrl.querySelector('[data-act="noodstop"]')?.setAttribute('aria-pressed',String(st.nood));
    }
    renderCanvasIfChanged();
  }
  function changeTrainer(key){
    if(!schemaInfo[key])return;
    clearDiagramPress();trainerSchema=key;trainerState=freshState(key);canvasSignature='';priorStates.clear();flashUntil.clear();
    const select=$('#trainerSelect');if(select)select.value=key;
    updateTrainerText();requestAnimationFrame(fitPlan);
  }
  function clearMomentaryTimer(){
    if(momentaryTimer){clearTimeout(momentaryTimer);momentaryTimer=null;}
  }
  function clearDiagramPress(){
    clearMomentaryTimer();
    diagramPressedAction=null;diagramPressSource=null;diagramPointerId=null;diagramPressKey=null;diagramPressStartedAt=0;
  }
  function finishDiagramPress(source='any',token=null){
    if(!diagramPressedAction)return;
    if(source!=='any'&&source!==diagramPressSource)return;
    if(source==='pointer'&&token!==diagramPointerId)return;
    if(source==='keyboard'&&token!==diagramPressKey)return;
    const st=trainerState,key=trainerSchema,action=diagramPressedAction;
    const elapsed=performance.now()-diagramPressStartedAt;
    diagramPressedAction=null;diagramPressSource=null;diagramPointerId=null;diagramPressKey=null;diagramPressStartedAt=0;
    if(!st||(!START_ACTIONS.has(action)&&action!=='stop'&&action!=='stop1'))return;
    const release=()=>{
      momentaryTimer=null;
      if(trainerState!==st)return;
      if(START_ACTIONS.has(action)){st.s2=false;st.s3=false;}
      else st.stop=false;
      stepState(st,key);updateTrainerText();
    };
    const wait=Math.max(0,DIAGRAM_PRESS_MS-elapsed);
    clearMomentaryTimer();
    if(wait===0)release();else momentaryTimer=window.setTimeout(release,wait);
  }
  function pressDiagramAction(action,source,token){
    if(START_ACTIONS.has(action)||action==='stop'||action==='stop1'){
      if(diagramPressedAction)return false;
      if(!setAction(action,{holdMomentary:true}))return false;
      diagramPressedAction=action;diagramPressSource=source;
      diagramPointerId=source==='pointer'?token:null;diagramPressKey=source==='keyboard'?token:null;
      diagramPressStartedAt=performance.now();
      return true;
    }
    setAction(action);return true;
  }
  function setAction(action,options={}){
    const st=trainerState,key=trainerSchema,info=schemaInfo[key];if(!st)return false;
    const holdMomentary=!!options.holdMomentary;
    if(action==='reset'){
      clearDiagramPress();st.nood=false;st.stop=false;st.s2=false;st.s3=false;stopAll(st);st.lastBlock='';
    }
    else if(action==='fast'||action==='slow'){
      st.delay=action==='fast'?1:(key==='s5'?3:4);
      const label=key==='s5'?'S2 of S3':info.start;
      $('#msHint').textContent=`Timer ingesteld op ${st.delay} seconde${st.delay===1?'':'n'}. Druk op Start ${label} en wacht tot de timer afloopt.`;
    }
    else if(action==='noodstop'){
      clearDiagramPress();st.nood=!st.nood;if(st.nood)stopAll(st);st.s2=false;st.s3=false;
    }
    else if(action==='stop'||action==='stop1'){
      clearDiagramPress();st.stop=true;st.s2=false;st.s3=false;stopAll(st);st.lastBlock='';
      if(!holdMomentary){
        const pressedState=st,pressedSchema=key;
        momentaryTimer=window.setTimeout(()=>{
          momentaryTimer=null;
          if(trainerState===pressedState){pressedState.stop=false;stepState(pressedState,pressedSchema);updateTrainerText();}
        },DIAGRAM_PRESS_MS);
      }
    }
    else if(START_ACTIONS.has(action)){
      clearDiagramPress();st.s2=false;st.s3=false;
      if(key==='s5'){
        if(action==='startR'&&st.k2){st.lastBlock='K2 links is al aangetrokken. Druk eerst op Stop S1 of Noodstop S0.';$('#msHint').textContent=st.lastBlock;updateTrainerText();return false;}
        if(action==='startL'&&st.k1){st.lastBlock='K1 rechts is al aangetrokken. Druk eerst op Stop S1 of Noodstop S0.';$('#msHint').textContent=st.lastBlock;updateTrainerText();return false;}
        st.s2=action==='startR';st.s3=action==='startL';
      }else st.s2=true;
      st.stop=false;st.lastBlock='';
      if(!holdMomentary){
        const pressedState=st,pressedSchema=key;
        momentaryTimer=window.setTimeout(()=>{
          momentaryTimer=null;
          if(trainerState===pressedState){pressedState.s2=false;pressedState.s3=false;stepState(pressedState,pressedSchema);updateTrainerText();}
        },DIAGRAM_PRESS_MS);
      }
    }
    stepState(st,key);updateTrainerText();return true;
  }
  function clearTrainerFullscreenHandlers(){
    if(trainerFullscreenKeyHandler)document.removeEventListener('keydown',trainerFullscreenKeyHandler);
    trainerFullscreenKeyHandler=null;
    if(trainerFullscreenNoticeTimer)clearTimeout(trainerFullscreenNoticeTimer);
    trainerFullscreenNoticeTimer=null;
    document.documentElement.classList.remove('ms-trainer-overlay-open');
    const fullscreenBlock=$('.ms-eplan-block');
    if(fullscreenBlock)fullscreenBlock.classList.remove('is-fullscreen');
    const fullscreenButton=$('[data-trainer-fullscreen]');
    if(fullscreenButton){
      fullscreenButton.disabled=false;
      fullscreenButton.setAttribute('aria-pressed','false');
      fullscreenButton.setAttribute('aria-label','Open de simulator schermvullend');
      fullscreenButton.innerHTML='<span aria-hidden="true">⛶</span> Volledig scherm';
    }
    const notice=$('#msFullscreenNotice');
    if(notice){notice.classList.remove('is-visible');notice.hidden=true;}
  }
  function initTrainer(){
    clearTrainerFullscreenHandlers();
    const select=$('#trainerSelect');if(!select)return;
    const fullscreenBlock=$('.ms-eplan-block'),fullscreenButton=$('[data-trainer-fullscreen]');
    if(fullscreenBlock&&fullscreenButton){
      const fullscreenNotice=document.createElement('div');
      fullscreenNotice.id='msFullscreenNotice';
      fullscreenNotice.className='ms-fullscreen-notice';
      fullscreenNotice.setAttribute('role','status');
      fullscreenNotice.setAttribute('aria-live','polite');
      fullscreenNotice.setAttribute('aria-atomic','true');
      fullscreenNotice.hidden=true;
      const fullscreenSim=$('.ms-sim',fullscreenBlock);
      if(fullscreenSim)fullscreenSim.insertBefore(fullscreenNotice,fullscreenSim.firstElementChild);
      else fullscreenBlock.appendChild(fullscreenNotice);
      let wasFullscreen=false;
      const hideFullscreenNotice=()=>{
        if(trainerFullscreenNoticeTimer)clearTimeout(trainerFullscreenNoticeTimer);
        trainerFullscreenNoticeTimer=null;
        fullscreenNotice.classList.remove('is-visible');
        fullscreenNotice.hidden=true;
      };
      const showFullscreenNotice=()=>{
        if(trainerFullscreenNoticeTimer)clearTimeout(trainerFullscreenNoticeTimer);
        fullscreenNotice.textContent='Volledige simulator geopend. Kies bovenaan een schema; druk op Esc of kies “Volledig scherm verlaten” om terug te keren.';
        fullscreenNotice.hidden=false;
        requestAnimationFrame(()=>{fullscreenNotice.classList.add('is-visible');fitPlan();});
        trainerFullscreenNoticeTimer=window.setTimeout(()=>{
          fullscreenNotice.classList.remove('is-visible');
          fullscreenNotice.hidden=true;
          trainerFullscreenNoticeTimer=null;
        },4800);
      };
      const syncFullscreen=()=>{
        const active=fullscreenBlock.classList.contains('is-fullscreen');
        document.documentElement.classList.toggle('ms-trainer-overlay-open',active);
        fullscreenButton.disabled=false;
        fullscreenButton.setAttribute('aria-pressed',String(active));
        fullscreenButton.setAttribute('aria-label',active?'Sluit de schermvullende simulator':'Open de simulator schermvullend');
        fullscreenButton.innerHTML=`<span aria-hidden="true">⛶</span> ${active?'Volledig scherm verlaten':'Volledig scherm'}`;
        if(active&&!wasFullscreen)showFullscreenNotice();
        else if(!active&&wasFullscreen)hideFullscreenNotice();
        wasFullscreen=active;
        requestAnimationFrame(fitPlan);
      };
      const setFullscreen=active=>{
        fullscreenBlock.classList.toggle('is-fullscreen',active);
        syncFullscreen();
      };
      fullscreenButton.disabled=false;
      fullscreenButton.addEventListener('click',()=>setFullscreen(!fullscreenBlock.classList.contains('is-fullscreen')));
      trainerFullscreenKeyHandler=e=>{
        if(e.key!=='Escape'||!fullscreenBlock.classList.contains('is-fullscreen'))return;
        e.preventDefault();e.stopPropagation();
        setFullscreen(false);
        fullscreenButton.focus({preventScroll:true});
      };
      document.addEventListener('keydown',trainerFullscreenKeyHandler);
      syncFullscreen();
    }
    select.value=trainerSchema;
    select.addEventListener('change',()=>changeTrainer(select.value));
    $('#msCtrl').addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(b)setAction(b.dataset.act);});
    const svg=$('#msSvg');
    svg.addEventListener('pointerdown',e=>{
      const button=e.target?.closest?.('[data-button-action]');if(!button)return;
      if(e.button!==undefined&&e.button!==0)return;
      e.preventDefault();button.focus({preventScroll:true});
      pressDiagramAction(button.dataset.buttonAction,'pointer',e.pointerId);
    });
    svg.addEventListener('keydown',e=>{
      if(e.key!=='Enter'&&e.key!==' ')return;
      const button=e.target?.closest?.('[data-button-action]');if(!button)return;
      e.preventDefault();if(e.repeat)return;
      pressDiagramAction(button.dataset.buttonAction,'keyboard',e.key);
    });
    svg.addEventListener('click',e=>{
      const button=e.target?.closest?.('[data-button-action]');
      if(button&&e.detail===0)setAction(button.dataset.buttonAction);
    });
    if(!diagramReleaseListenersBound){
      window.addEventListener('pointerup',e=>finishDiagramPress('pointer',e.pointerId));
      window.addEventListener('pointercancel',e=>finishDiagramPress('pointer',e.pointerId));
      window.addEventListener('keyup',e=>finishDiagramPress('keyboard',e.key));
      window.addEventListener('blur',()=>finishDiagramPress('any'));
      diagramReleaseListenersBound=true;
    }
    $('.ms-image-zoom').addEventListener('click',e=>{const z=e.target.closest('[data-zoom]');if(!z)return;const action=z.dataset.zoom;if(action==='fit')fitPlan();else{zoom=Math.max(.08,Math.min(4,zoom*(action==='in'?1.25:.8)));applyZoom();}});
    window.addEventListener('resize',()=>{if(zoom===1)fitPlan();else applyZoom();});
    trainerState=freshState(trainerSchema);updateTrainerText();requestAnimationFrame(fitPlan);
    if(!clock){let last=performance.now();clock=window.setInterval(()=>{const now=performance.now(),dt=Math.min(.12,(now-last)/1000);last=now;tickTrainer(dt);},25);}
  }
  function currentLessonId(index=selected){return lessonIds[index]||null;}
  function recordCurrentLessonVisit(){
    const lessonId=currentLessonId();
    if(learningTracker&&lessonId)learningTracker.recordLessonVisit('M16',lessonId,localStorage);
  }
  function renderSelfEvaluation(){
    const lessonId=currentLessonId();
    if(!learningTracker||!lessonId)return '';
    const saved=learningTracker.getSelfEvaluation('M16',lessonId,localStorage);
    const options=selfEvaluationOptions.map(option=>`<button type="button" class="m16-self-evaluation-choice${saved===option.id?' is-selected':''}" data-self-evaluation="${esc(option.id)}" aria-pressed="${saved===option.id?'true':'false'}"><span class="m16-self-evaluation-icon" aria-hidden="true">${option.icon}</span><span>${esc(option.label)}</span></button>`).join('');
    return `<section class="m16-self-evaluation" aria-labelledby="m16-self-evaluation-heading"><div class="m16-self-evaluation-kicker"><span>ZELFEVALUATIE · M16</span><span>NIET VERPLICHT</span></div><h3 id="m16-self-evaluation-heading">Hoe goed begrijp je dit onderdeel?</h3><p>Dit is jouw eigen inschatting, geen bewijs dat je het leerdoel beheerst. Je keuze staat los van afronden en je kunt ze later aanpassen.</p><div class="m16-self-evaluation-options">${options}</div><p class="m16-self-evaluation-status" data-self-evaluation-status role="status" aria-live="polite">${saved?'Je keuze is lokaal bewaard.':'Kies een inschatting wanneer je wilt.'}</p></section>`;
  }

  function renderNav(){
    const nav=$('#lessonNav');if(!nav)return;
    nav.innerHTML=chapters.map((name,i)=>{const lessonId=currentLessonId(i);const visited=!!(lessonId&&learningTracker&&learningTracker.hasVisitedLesson('M16',lessonId,localStorage));const state=completed[i]?'Afgerond':visited?'Bezocht':'Nog niet bezocht';const mark=completed[i]?'✓':visited?'•':'';const markClass=completed[i]?'nav-check nav-check--done':visited?'nav-check nav-check--visited':'nav-check';return `<button type="button" data-i="${i}" class="${i===selected?'active':''}" aria-label="${esc(name)} · ${state}" ${i===selected?'aria-current="step"':''}><span class="nav-number">${String(i+1).padStart(2,'0')}</span><span>${esc(name)}</span><span class="${markClass}" title="${state}">${mark}</span></button>`}).join('');
    const count=completed.filter(Boolean).length,pct=Math.round(count/chapters.length*100);
    if($('#sideCount'))$('#sideCount').textContent=`${count} / ${chapters.length}`;
    if($('#sideBar'))$('#sideBar').style.width=pct+'%';
    if($('#rightCount'))$('#rightCount').textContent=pct+'%';
    if($('#rightBar'))$('#rightBar').style.width=pct+'%';
  }
  function initPageWidgets(){
    if(!lessonZoomDelegationBound){const zoomRoot=$('#lessonContent');if(zoomRoot){zoomRoot.addEventListener('click',event=>{const plateButton=event.target.closest('[data-nameplate-zoom]');if(plateButton){openNameplate(plateButton);return;}const imageButton=event.target.closest('[data-image-zoom]');if(imageButton)openComponentImage(imageButton);});lessonZoomDelegationBound=true;}}
    if(!selfEvaluationDelegationBound){const evaluationRoot=$('#lessonContent');if(evaluationRoot){evaluationRoot.addEventListener('click',event=>{const button=event.target.closest('[data-self-evaluation]');if(!button)return;const lessonId=currentLessonId();if(!lessonId||!learningTracker)return;const value=button.dataset.selfEvaluation;const saved=learningTracker.setSelfEvaluation('M16',lessonId,value,localStorage);evaluationRoot.querySelectorAll('[data-self-evaluation]').forEach(choice=>{const selectedChoice=choice.dataset.selfEvaluation===value;choice.setAttribute('aria-pressed',String(selectedChoice));choice.classList.toggle('is-selected',selectedChoice);});const status=evaluationRoot.querySelector('[data-self-evaluation-status]');if(status)status.textContent=saved?'Je keuze is lokaal bewaard.':'Je keuze kon niet worden bewaard; controleer de browseropslag.';});selfEvaluationDelegationBound=true;}}
    const check=$('#buildSelfCheck');if(check){const inputs=[...check.querySelectorAll('input[type=checkbox]')];inputs.forEach((el,i)=>{el.checked=localStorage.getItem('m16-check-depth2-'+i)==='1';el.addEventListener('change',()=>{localStorage.setItem('m16-check-depth2-'+i,el.checked?'1':'0');updateCheck();});});const updateCheck=()=>{const n=inputs.filter(x=>x.checked).length;$('#buildCheckStatus').textContent=`${n} van ${inputs.length} punten aangevinkt.`;};updateCheck();}
    $('#lessonContent').querySelectorAll('.ms-quick-check').forEach(card=>{
      const buttons=[...card.querySelectorAll('[data-answer]')],answer=Number(card.dataset.answer),result=$('.ms-result',card);
      buttons.forEach(b=>b.addEventListener('click',()=>{buttons.forEach(x=>x.classList.remove('correct','wrong'));const ok=Number(b.dataset.answer)===answer;b.classList.add(ok?'correct':'wrong');result.className='ms-result '+(ok?'good':'bad');result.textContent=(ok?'Juist. ':'Nog niet. ')+card.dataset.explain;}));
    });
    const open=$('[data-open-s5]');if(open)open.addEventListener('click',()=>{navigateLesson(7);changeTrainer('s5');});
    const done=$('[data-complete]');if(done)done.addEventListener('click',()=>{completed[selected]=!completed[selected];localStorage.setItem(progressKey,JSON.stringify(completed));renderNav();done.textContent=completed[selected]?'Onderdeel afgerond ✓':'Markeer als afgerond';});
  }
  function render(){
    recordCurrentLessonVisit();
    renderNav();
    if(selected!==7)clearTrainerFullscreenHandlers();
    const content=$('#lessonContent');if(!content)return;
    const pages=[page0,page1,page3,page4,page5,page6,page7,page2,page8];
    content.innerHTML=pages[selected]()+renderSelfEvaluation();
    if($('#prev'))$('#prev').disabled=selected===0;
    if($('#next'))$('#next').textContent=selected===chapters.length-1?'Terug naar dashboard →':'Volgend onderdeel';
    if(selected===7)initTrainer();
    if(selected===8)initVfd();
    initPageWidgets();
    document.title=chapters[selected]+' · Motorschakelingen | TSmartLabs';
  }
  function navigateLesson(index){
    selected=Math.max(0,Math.min(chapters.length-1,Number(index)));
    render();
    $('#sidebar')?.classList.remove('open');
    const behavior=window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth';
    requestAnimationFrame(()=>window.scrollTo({top:0,behavior}));
  }
  $('#lessonNav')?.addEventListener('click',e=>{const b=e.target.closest('button[data-i]');if(!b)return;navigateLesson(Number(b.dataset.i));});
  $('#prev')?.addEventListener('click',()=>{if(selected>0)navigateLesson(selected-1);});
  $('#next')?.addEventListener('click',()=>{if(selected<chapters.length-1)navigateLesson(selected+1);else window.location.href='index.html';});
  $('#menuBtn')?.addEventListener('click',()=>$('#sidebar')?.classList.toggle('open'));
  function noteOnGlobal(){return;}
  render();
})();
