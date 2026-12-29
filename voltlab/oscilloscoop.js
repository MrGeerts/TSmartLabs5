'use strict';
(()=>{
  const $=selector=>document.querySelector(selector);
  const $$=selector=>Array.from(document.querySelectorAll(selector));
  const SVG='http://www.w3.org/2000/svg';
  const PROGRESS_KEY='tsm-oscilloscoop-progress-v1';
  const CHAPTERS=9;
  const timeScales=[0.000001,0.000002,0.000005,0.00001,0.00002,0.00005,0.0001,0.0002,0.0005,0.001,0.002,0.005,0.01,0.02,0.05,0.1,0.2,0.5,1,2];
  const voltScales=[0.02,0.05,0.1,0.2,0.5,1,2,5,10];
  const generatorDefaults={wave:'sinus',freq:1000,vpp:2,offset:0,phase:0,on:true};
  let progress={};
  try{progress=JSON.parse(localStorage.getItem(PROGRESS_KEY)||'{}')||{}}catch(e){progress={}}
  const state={
    bench:'direct',g1:{...generatorDefaults},g2:{...generatorDefaults,freq:2000},genLoad:'highz',termination:1000000,
    channels:{
      1:{show:true,vdiv:.5,pos:0,physical:1,setting:1,coupling:'DC'},
      2:{show:true,vdiv:.5,pos:0,physical:1,setting:1,coupling:'DC'}
    },
    timeDiv:.0002,hpos:5,trigger:{source:1,edge:'rise',mode:'AUTO',level:0},displayMode:'YT',measureChannel:1,compensation:'correct',
    cursors:{on:false,type:'time',x1:250,x2:650,y1:180,y2:320},mysteryRevealed:false
  };
  const mystery={wave:'driehoek',freq:1800,vpp:3.6,offset:.4,phase:35};
  const benchInfo={
    direct:{title:'Rechtstreeks meten',text:'Generator CH1 en CH2 zijn rechtstreeks verbonden met de overeenkomstige scopekanalen. Verander één instelling tegelijk en bekijk wat er verandert.'},
    calibratie:{title:'Kalibratiesignaal',text:'Een fictieve probe-comp-uitgang geeft een blokgolf van 1 kHz en 3 V piek-piek. Gebruik deze oefengolf om schaal, trigger en de uitleg over probecompensatie te verkennen.'},
    laagdoorlaat:{title:'RC-laagdoorlaat',text:'CH1 toont de ingang; CH2 toont het model van een RC-laagdoorlaat met R = 1 kΩ, C ≈ 159 nF en grensfrequentie fc ≈ 1 kHz. Rond fc is de uitgang kleiner en loopt ze achter.'},
    hoogdoorlaat:{title:'RC-hoogdoorlaat',text:'CH1 toont de ingang; CH2 toont een RC-hoogdoorlaat met dezelfde modelwaarden. Lage frequenties worden sterker verzwakt; rond fc loopt de uitgang ongeveer 45° voor.'},
    gelijkrichter:{title:'Halve-golfgelijkrichter',text:'CH1 is de ingang en CH2 het vereenvoudigde diode-uitgangssignaal. Alleen de positieve halve golf boven de modelmatige 0,7 V-drempel verschijnt.'},
    versterker:{title:'Niet-inverterende versterker',text:'CH1 is de ingang; CH2 is 2,5 maal de ingang en wordt in dit leerbeeld begrensd op ±5 V. Verhoog de amplitude om afvlakking te onderzoeken.'},
    mysterie:{title:'Mysteriebox',text:'De generatorinstellingen zijn verborgen. Gebruik de golfvorm en meetwaarden om de vorm, frequentie en piek-piekspanning te schatten. In deze ronde zijn CH1 en CH2 niet los van elkaar te gebruiken.'}
  };
  const circuitInfo={
    direct:{tag:'DIRECT',label:'DIRECT',detail:'CH1 → CH1 · CH2 → CH2',caption:'Generatoruitgangen rechtstreeks verbonden met de twee scoopkanalen.',glyph:'M145 62h30'},
    calibratie:{tag:'CAL · 1 kHz',label:'PROBE COMP',detail:'BLOKGOLF · 3 Vpp',caption:'Kalibratie-uitgang voor het oefenen met blokgolven en probecompensatie.',glyph:'M124 68V56H136V68H148V56H160V68H172V56H184'},
    laagdoorlaat:{tag:'RC · LOW',label:'RC-LAAGDOORLAAT',detail:'fc ≈ 1 kHz',caption:'De uitgang volgt trager en wordt kleiner boven de grensfrequentie.',glyph:'M121 62h8l5-9 9 18 9-18 9 18 5-9h14'},
    hoogdoorlaat:{tag:'RC · HIGH',label:'RC-HOOGDOORLAAT',detail:'fc ≈ 1 kHz',caption:'Lage frequenties worden verzwakt; rond fc loopt de uitgang voor.',glyph:'M124 62h14m4-12v24m8-24v24m4-12h8l5-9 9 18 9-18 5 9h8'},
    gelijkrichter:{tag:'DIODE',label:'HALVE GOLF',detail:'VF ≈ 0,7 V',caption:'De diode laat in het model alleen de positieve halve golf door.',glyph:'M135 51v22l20-11zM155 51v22m0-11h23'},
    versterker:{tag:'×2,5',label:'OP-AMP',detail:'VERSTERKING ×2,5',caption:'De versterker verhoogt de ingang en begrenst de uitgang op ±5 V.',glyph:'M137 50v24l27-12zm-13 6h13m-13 12h13m27-6h18'},
    mysterie:{tag:'??',label:'BRON VERBORGEN',detail:'MEET & ONTDEK',caption:'De bron is verborgen: bepaal zelf de vorm en de waarden van het signaal.',glyph:'M148 56c0-10 24-10 24 2 0 8-12 8-12 17m0 5v1'}
  };
  const quizzes=[
    {q:'Een golf beslaat 4 verticale divisies bij 0,5 V/div. Wat is Vpp?',options:['0,5 V','2 V','4,5 V','8 V'],answer:1,why:'Vpp = aantal divisies × V/div = 4 × 0,5 V = 2 V.'},
    {q:'Eén periode duurt 1 ms. Welke frequentie hoort daarbij?',options:['100 Hz','500 Hz','1 kHz','10 kHz'],answer:2,why:'f = 1/T. 1/0,001 s = 1000 Hz = 1 kHz.'},
    {q:'Wat laat DC-koppeling zien?',options:['Alleen de wisselcomponent','Wisselcomponent én DC-offset','Alleen het nulpunt','Geen ingangssignaal'],answer:1,why:'DC-koppeling toont het volledige signaal, inclusief gemiddelde/DC-offset.'},
    {q:'Waarom stel je een triggerniveau in?',options:['Om het signaal te versterken','Om elke scan op een herkenbaar punt te starten','Om de ingang te aarden','Om de frequentie te verdubbelen'],answer:1,why:'De trigger synchroniseert de herhaalde scans op een gekozen niveau en flank.'},
    {q:'De probe staat fysiek op ×10, maar de scope-factor op ×1. Wat gebeurt er met de aflezing?',options:['Ongeveer tien keer te klein','Ongeveer tien keer te groot','Er verandert niets','Alleen de frequentie verandert'],answer:0,why:'De sonde verzwakt het signaal tienvoudig; de scope corrigeert niet terug omdat ze op ×1 staat.'},
    {q:'Een symmetrische sinus is 2 Vpp en heeft geen offset. Wat is ongeveer Vrms?',options:['0,35 V','0,707 V','1,41 V','2,83 V'],answer:1,why:'Vp = 1 V. Voor een zuivere sinus geldt Vrms = Vp/√2 ≈ 0,707 V.'},
    {q:'De generator is voor 50 Ω ingesteld, maar voedt een hoogohmige scope. Wat kan er in dit bronmodel gebeuren?',options:['De gemeten amplitude is ongeveer dubbel','De frequentie halveert','De scope toont altijd 0 V','De golf wordt automatisch een blokgolf'],answer:0,why:'Een bron met 50 Ω uitgangsweerstand kan in de 50 Ω-weergavestand op een hoogohmige ingang ongeveer tweemaal de ingestelde amplitude tonen.'},
    {q:'Waar hoort de massaklem van een gewone geaarde tafeloscilloscoop?',options:['Op een willekeurig netpunt','Alleen op het bedoelde 0 V-referentiepunt van een veilige oefenkring','Op de probetip','Op een andere kanaalmassa die op een ander potentiaal staat'],answer:1,why:'Bij veel tafeloscilloscopen is de massaklem met beschermingsaarde verbonden. Gebruik haar alleen op de bedoelde gemeenschappelijke 0 V-referentie; meet niet rechtstreeks aan netspanning.'},
    {q:'Wat kan AC-koppeling verbergen?',options:['De DC-offset','De tijdbasis','De triggerflank','De probe-factor'],answer:0,why:'AC-koppeling blokkeert het DC-deel. Kies DC wanneer de offset zelf belangrijk is.'}
  ];
  let quizAnswers={};
  let dragCursor=null;
  let animationTimer=null;
  let lastTriggerShift=0;

  function num(id,fallback=0){const value=Number($(id)?.value);return Number.isFinite(value)?value:fallback}
  function clamp(value,min,max){return Math.max(min,Math.min(max,value))}
  function nl(value,digits=3){return Number(value).toLocaleString('nl-BE',{maximumFractionDigits:digits,minimumFractionDigits:0,useGrouping:false})}
  function formatVoltage(value){const a=Math.abs(value);if(a<.001)return `${nl(value*1000000,1)} µV`;if(a<1)return `${nl(value*1000,2)} mV`;return `${nl(value,3)} V`}
  function formatVoltageShort(value){const a=Math.abs(value);if(a<.01)return `${nl(value*1000,0)}m`;if(a<1)return `${nl(value*1000,0)}m`;return nl(value,2)}
  function formatFrequency(value){if(!Number.isFinite(value)||value<=0)return '—';if(value>=999.5)return `${nl(value/1000,3)} kHz`;return `${nl(value,2)} Hz`}
  function formatTime(value){if(!Number.isFinite(value)||value<=0)return '—';if(value<.000001)return `${nl(value*1e9,2)} ns`;if(value<.001)return `${nl(value*1e6,2)} µs`;if(value<1)return `${nl(value*1000,3)} ms`;return `${nl(value,3)} s`}
  function formatDiv(value,unit){if(unit==='V'){if(value<1)return `${nl(value*1000,0)} mV/div`;return `${nl(value,2)} V/div`}if(value<.001)return `${nl(value*1e6,0)} µs/div`;if(value<1)return `${nl(value*1000,3)} ms/div`;return `${nl(value,2)} s/div`}
  function makeSvg(name,attrs={}){const el=document.createElementNS(SVG,name);for(const [key,value] of Object.entries(attrs))el.setAttribute(key,String(value));return el}
  function readUI(){
    state.g1={wave:$('#gen1Wave').value,freq:clamp(num('#gen1Freq',1000),1,100000),vpp:clamp(num('#gen1Vpp',2),.1,10),offset:clamp(num('#gen1Offset',0),-5,5),phase:clamp(num('#gen1Phase',0),-180,180),on:$('#gen1Enable').checked};
    state.g2={wave:$('#gen2Wave').value,freq:clamp(num('#gen2Freq',2000),1,100000),vpp:clamp(num('#gen2Vpp',2),.1,10),offset:clamp(num('#gen2Offset',0),-5,5),phase:clamp(num('#gen2Phase',0),-180,180),on:$('#gen2Enable').checked};
    state.genLoad=$('#genLoad').value;state.termination=Number($('#scopeTermination').value)||1000000;state.compensation=$('#probeCompensation').value;
    for(const n of [1,2]){const c=state.channels[n];c.show=$(`#showCh${n}`).checked;c.vdiv=Number($(`#voltDiv${n}`).value)||.5;c.pos=num(`#verticalPos${n}`,0);c.physical=Number($(`#probePhysical${n}`).value)||1;c.setting=Number($(`#probeSetting${n}`).value)||1;c.coupling=$(`#coupling${n}`).value}
    state.timeDiv=Number($('#timeDiv').value)||.0002;state.hpos=num('#horizontalPos',5);
    state.trigger={source:Number($('#triggerSource').value)||1,edge:$('#triggerEdge').value,mode:$('#triggerMode').value,level:clamp(num('#triggerLevel',0),-10,10)};
    state.displayMode=$('#displayMode').value;state.measureChannel=Number($('#measureChannel').value)||1;
    state.cursors.type=$('#cursorMode').value;
  }
  function writeUI(){
    $('#gen1Wave').value=state.g1.wave;$('#gen1Freq').value=state.g1.freq;$('#gen1Vpp').value=state.g1.vpp;$('#gen1Offset').value=state.g1.offset;$('#gen1Phase').value=state.g1.phase;$('#gen1Enable').checked=state.g1.on;
    $('#gen2Wave').value=state.g2.wave;$('#gen2Freq').value=state.g2.freq;$('#gen2Vpp').value=state.g2.vpp;$('#gen2Offset').value=state.g2.offset;$('#gen2Phase').value=state.g2.phase;$('#gen2Enable').checked=state.g2.on;
    $('#genLoad').value=state.genLoad;$('#scopeTermination').value=String(state.termination);$('#probeCompensation').value=state.compensation;
    for(const n of [1,2]){const c=state.channels[n];$(`#showCh${n}`).checked=c.show;$(`#voltDiv${n}`).value=String(c.vdiv);$(`#verticalPos${n}`).value=String(c.pos);$(`#probePhysical${n}`).value=String(c.physical);$(`#probeSetting${n}`).value=String(c.setting);$(`#coupling${n}`).value=c.coupling;$(`#verticalPosOut${n}`).value=`${nl(c.pos,1)} div`}
    $('#timeDiv').value=String(state.timeDiv);$('#horizontalPos').value=String(state.hpos);$('#horizontalPosOut').value=`${nl(state.hpos,1)} div`;
    $('#triggerSource').value=String(state.trigger.source);$('#triggerEdge').value=state.trigger.edge;$('#triggerMode').value=state.trigger.mode;$('#triggerLevel').value=String(state.trigger.level);$('#displayMode').value=state.displayMode;$('#measureChannel').value=String(state.measureChannel);$('#cursorMode').value=state.cursors.type;
    setGeneratorLocks();refreshDials();
  }
  function dialTarget(dial){return document.getElementById(dial.dataset.target)}
  function dialSettings(dial){
    const target=dialTarget(dial);if(!target)return null;
    if(target.tagName==='SELECT')return {target,min:0,max:Math.max(0,target.options.length-1),step:1,value:target.selectedIndex,isSelect:true};
    const min=Number.isFinite(Number(target.min))?Number(target.min):0,max=Number.isFinite(Number(target.max))?Number(target.max):100,step=Number.isFinite(Number(target.step))&&Number(target.step)>0?Number(target.step):1;
    return {target,min,max,step,value:clamp(Number(target.value)||0,min,max),isSelect:false};
  }
  function dialValueText(dial,settings){
    const {target,value,isSelect}=settings,format=dial.dataset.dialFormat;
    if(isSelect){const text=target.options[target.selectedIndex]?.textContent?.trim()||'';return text.replace(/\s*\/div\s*/,'')}
    if(format==='position')return `${nl(value,1)} div`;
    if(format==='level')return `${nl(value,1)} V`;
    return nl(value,2);
  }
  function refreshDials(){
    $$('.scope-dial[data-target]').forEach(dial=>{
      const settings=dialSettings(dial);if(!settings)return;
      const {target,min,max,value,isSelect}=settings,span=max-min,fraction=span?clamp((value-min)/span,0,1):.5;
      dial.style.setProperty('--dial-angle',`${-135+fraction*270}deg`);
      dial.setAttribute('aria-valuemin',String(min));dial.setAttribute('aria-valuemax',String(max));dial.setAttribute('aria-valuenow',String(value));
      dial.setAttribute('aria-valuetext',dialValueText(dial,settings));dial.disabled=!!target.disabled;
      const output=$(`[data-dial-output="${dial.dataset.target}"]`);if(output)output.textContent=dialValueText(dial,settings);
    });
  }
  function setDialValue(dial,nextValue){
    const settings=dialSettings(dial);if(!settings)return;
    const {target,min,max,step,isSelect,value}=settings;
    if(isSelect){
      const index=Math.round(clamp(nextValue,min,max));if(index===value){refreshDials();return}target.selectedIndex=index;
    }else{
      const bounded=clamp(nextValue,min,max),rounded=min+Math.round((bounded-min)/step)*step,precision=Math.min(6,Math.max(0,(String(step).split('.')[1]||'').length)),next=Number(rounded.toFixed(precision));
      if(next===value){refreshDials();return}target.value=String(next);
    }
    target.dispatchEvent(new Event(isSelect?'change':'input',{bubbles:true}));
    refreshDials();
  }
  function initDials(){
    const drags=new WeakMap();
    $$('.scope-dial[data-target]').forEach(dial=>{
      dial.addEventListener('pointerdown',event=>{
        if(dial.disabled||event.button!==0)return;
        const settings=dialSettings(dial);if(!settings)return;
        event.preventDefault();dial.focus({preventScroll:true});dial.setPointerCapture?.(event.pointerId);
        drags.set(dial,{x:event.clientX,y:event.clientY,start:settings.value,moved:false,min:settings.min,max:settings.max});
      });
      dial.addEventListener('pointermove',event=>{
        const drag=drags.get(dial);if(!drag)return;
        const delta=drag.y-event.clientY;if(Math.abs(delta)>3)drag.moved=true;
        if(drag.moved)setDialValue(dial,drag.start+delta*(drag.max-drag.min)/180);
      });
      const finishDrag=event=>{
        const drag=drags.get(dial);if(!drag)return;
        if(!drag.moved){
          const rect=dial.getBoundingClientRect(),cx=rect.left+rect.width/2,cy=rect.top+rect.height/2;
          let angle=Math.atan2(event.clientY-cy,event.clientX-cx)*180/Math.PI+90;angle=((angle+180)%360+360)%360-180;angle=clamp(angle,-135,135);
          setDialValue(dial,drag.min+(angle+135)/270*(drag.max-drag.min));
        }
        drags.delete(dial);if(dial.hasPointerCapture?.(event.pointerId))dial.releasePointerCapture(event.pointerId);
      };
      dial.addEventListener('pointerup',finishDrag);dial.addEventListener('pointercancel',()=>drags.delete(dial));
      dial.addEventListener('keydown',event=>{
        const settings=dialSettings(dial);if(!settings)return;
        const {value,min,max,step,isSelect}=settings;let next=value,delta=isSelect?1:step;
        if(event.key==='ArrowRight'||event.key==='ArrowUp')next+=delta;
        else if(event.key==='ArrowLeft'||event.key==='ArrowDown')next-=delta;
        else if(event.key==='PageUp')next+=Math.max(delta,(max-min)/10);
        else if(event.key==='PageDown')next-=Math.max(delta,(max-min)/10);
        else if(event.key==='Home')next=min;
        else if(event.key==='End')next=max;
        else if(event.key===' '||event.key==='Enter')next+=delta;
        else return;
        event.preventDefault();setDialValue(dial,next);
      });
    });
    refreshDials();
  }
  function updateBenchCircuit(name){
    const item=circuitInfo[name];if(!item)return;
    $('#benchCircuit').dataset.bench=name;$('#circuitTag').textContent=item.tag;$('#circuitStageLabel').textContent=item.label;$('#circuitStageDetail').textContent=item.detail;$('#circuitCaption').textContent=item.caption;$('#circuitGlyph').setAttribute('d',item.glyph);$('#benchCircuitSvg').setAttribute('aria-label',`${item.label}: ${item.detail}. ${item.caption}`);
  }
  function setGeneratorLocks(){
    const mysteryMode=state.bench==='mysterie';
    const fixedWave=['calibratie','laagdoorlaat','hoogdoorlaat','gelijkrichter','versterker'].includes(state.bench);
    const fixedCal=state.bench==='calibratie';
    for(const id of ['gen1Wave','gen1Freq','gen1Vpp','gen1Offset','gen1Phase','gen1Enable'])$( `#${id}`).disabled=mysteryMode||(fixedCal&&id!=='gen1Enable');
    $('#gen1Wave').disabled=mysteryMode||fixedWave;
    for(const id of ['gen2Wave','gen2Freq','gen2Vpp','gen2Offset','gen2Phase','gen2Enable'])$(`#${id}`).disabled=mysteryMode||state.bench!=='direct';
    $('#gen2Panel').classList.toggle('is-disabled',mysteryMode||state.bench!=='direct');
    $('#gen1Panel').classList.toggle('is-disabled',mysteryMode);
    $('#gen1Panel').classList.toggle('is-mystery',mysteryMode);$('#gen2Panel').classList.toggle('is-mystery',mysteryMode);
    $('#genLoad').disabled=mysteryMode;$('#scopeTermination').disabled=mysteryMode;$('#probeCompensation').disabled=state.bench!=='calibratie';
  }
  function settingsFor(channel){
    let g=channel===1?state.g1:state.g2;
    if(state.bench==='calibratie'&&channel===1)g={wave:'blok',freq:1000,vpp:3,offset:0,phase:0,on:state.g1.on};
    if(state.bench==='mysterie'&&channel===1)g={...mystery,on:true};
    return g;
  }
  function loadFactor(channel){
    const r=channel===1?state.termination:1000000;
    const assumed=state.genLoad==='50'?2:1;
    return assumed*r/(r+50);
  }
  function waveformUnit(wave,phase){
    const frac=((phase/(2*Math.PI))%1+1)%1;
    if(wave==='blok')return frac<.5?1:-1;
    if(wave==='driehoek')return 2/Math.PI*Math.asin(Math.sin(phase));
    if(wave==='zaagtand')return 2*frac-1;
    return Math.sin(phase);
  }
  function generatorSignal(channel,t){
    const g=settingsFor(channel);if(!g.on)return 0;
    const scale=loadFactor(channel),peak=g.vpp*scale/2,offset=g.offset*scale,phase=2*Math.PI*g.freq*t+g.phase*Math.PI/180;
    return offset+peak*waveformUnit(g.wave,phase);
  }
  function calibrationSignal(t){
    const g=settingsFor(1);if(!g.on)return 0;
    const scale=loadFactor(1),phase=2*Math.PI*g.freq*t+g.phase*Math.PI/180,frac=((phase/(2*Math.PI))%1+1)%1;
    let unit=waveformUnit('blok',phase);
    if(state.compensation==='under')unit=Math.tanh(3.4*Math.sin(phase));
    if(state.compensation==='over'){
      const edgeDistance=Math.min(frac,Math.abs(frac-.5),1-frac),side=(frac<.25||frac>.75)?1:-1;
      unit=clamp(unit+side*.32*Math.exp(-edgeDistance*72)*Math.sin(edgeDistance*2*Math.PI*20),-1.28,1.28);
    }
    return g.offset*scale+g.vpp*scale/2*unit;
  }
  function signalFrequency(channel){
    if(state.bench==='mysterie')return mystery.freq;
    if(state.bench==='calibratie')return channel===1?1000:0;
    if(state.bench!=='direct')return channel===1?state.g1.freq:state.g1.freq;
    return channel===1?state.g1.freq:state.g2.freq;
  }
  function channelActive(channel){
    if(state.bench==='mysterie')return channel===1;
    if(state.bench==='calibratie')return channel===1&&state.g1.on;
    if(state.bench==='direct')return channel===1?state.g1.on:state.g2.on;
    return state.g1.on;
  }
  function signalRaw(channel,t){
    if(state.bench==='mysterie')return channel===1?generatorSignal(1,t):0;
    if(state.bench==='calibratie')return channel===1?calibrationSignal(t):0;
    if(channel===1)return generatorSignal(1,t);
    if(state.bench==='direct')return generatorSignal(2,t);
    if(!state.g1.on)return 0;
    const g=settingsFor(1),scale=loadFactor(1),f=Math.max(1,g.freq),amp=g.vpp*scale/2,off=g.offset*scale,phase=2*Math.PI*f*t+g.phase*Math.PI/180;
    if(state.bench==='laagdoorlaat'||state.bench==='hoogdoorlaat'){
      const fc=1000,x=f/fc;
      if(state.bench==='laagdoorlaat')return off+amp/Math.sqrt(1+x*x)*Math.sin(phase-Math.atan(x));
      return amp*x/Math.sqrt(1+x*x)*Math.sin(phase+Math.atan(1/x));
    }
    if(state.bench==='gelijkrichter')return Math.max(0,off+amp*Math.sin(phase)-.7);
    if(state.bench==='versterker')return clamp(2.5*(off+amp*Math.sin(phase)),-5,5);
    return 0;
  }
  function meanRaw(channel){
    const f=signalFrequency(channel);if(!f||!Number.isFinite(f))return 0;
    let sum=0,n=160;for(let i=0;i<n;i++)sum+=signalRaw(channel,i/(f*n));return sum/n;
  }
  function displaySignal(channel,t,shift=0,mean=0){
    const c=state.channels[channel];if(c.coupling==='GND')return 0;
    let value=signalRaw(channel,t+shift);if(c.coupling==='AC')value-=mean;
    return value*c.setting/c.physical;
  }
  function getScreenStart(){return (state.hpos-5)*state.timeDiv}
  function triggerSearch(means){
    const source=state.trigger.source,c=state.channels[source],freq=signalFrequency(source);
    if(!c.show||c.coupling==='GND'||!freq||!channelActive(source))return {valid:false,shift:0,range:[0,0]};
    const period=1/freq,level=state.trigger.level,n=1600,values=[];
    for(let i=0;i<=n;i++)values.push(displaySignal(source,period*i/n,0,means[source]));
    let lo=Math.min(...values),hi=Math.max(...values),cross=null;
    for(let i=0;i<n;i++){
      const a=values[i],b=values[i+1],matches=state.trigger.edge==='rise'?(a<=level&&b>=level):(a>=level&&b<=level);
      if(matches&&a!==b){const fraction=clamp((level-a)/(b-a),0,1);cross=(i+fraction)*period/n;break}
    }
    if(cross===null)return {valid:false,shift:0,range:[lo,hi]};
    const target=getScreenStart()+2*state.timeDiv;
    const cycle=Math.round((target-cross)/period),alignedCross=cross+cycle*period;
    return {valid:true,shift:alignedCross-target,range:[lo,hi]};
  }
  function buildGrid(){
    const grid=$('#gridLayer'),labels=$('#axisLabels');grid.replaceChildren();labels.replaceChildren();
    for(let x=0;x<=1000;x+=20){const major=x%100===0;grid.append(makeSvg('line',{x1:x,y1:50,x2:x,y2:450,class:major?'scope-grid-major':'scope-grid-minor'}))}
    for(let y=50;y<=450;y+=10){const major=(y-50)%50===0;const center=y===250;grid.append(makeSvg('line',{x1:0,y1:y,x2:1000,y2:y,class:center?'scope-grid-center':major?'scope-grid-major':'scope-grid-minor'}))}
    for(let i=0;i<=8;i++){const y=50+i*50,div=4-i;const label=makeSvg('text',{x:6,y:y-3,class:`scope-axis-label${i===4?' axis-bright':''}`});label.textContent=String(div);labels.append(label)}
  }
  function svgPathFromSamples(channel,samples,shift,means){
    const c=state.channels[channel],points=[];
    for(let i=0;i<samples;i++){
      const x=1000*i/(samples-1),t=getScreenStart()+state.timeDiv*10*i/(samples-1),v=displaySignal(channel,t,shift,means[channel]);
      const y=250-(v/c.vdiv+c.pos)*50;points.push(`${i?'L':'M'}${x.toFixed(2)} ${y.toFixed(2)}`)
    }
    return points.join(' ')
  }
  function getChannelSamples(channel,shift,mean,count=1600){
    const span=state.timeDiv*10,t0=getScreenStart(),out=[];
    for(let i=0;i<count;i++){const t=t0+span*i/(count-1);out.push({t,v:displaySignal(channel,t,shift,mean)})}
    return out;
  }
  function measure(samples,channel){
    if(!samples.length)return null;
    let min=Infinity,max=-Infinity,sum=0,sum2=0,high=0;
    for(const p of samples){min=Math.min(min,p.v);max=Math.max(max,p.v);sum+=p.v;sum2+=p.v*p.v}
    const mean=sum/samples.length,mid=(min+max)/2;
    for(const p of samples)if(p.v>=mid)high++;
    const cycles=signalFrequency(channel)*state.timeDiv*10;
    let crossings=[];
    if(cycles<=150){for(let i=1;i<samples.length;i++){const a=samples[i-1],b=samples[i];if(a.v<mid&&b.v>=mid&&b.v!==a.v){const f=(mid-a.v)/(b.v-a.v);crossings.push(a.t+f*(b.t-a.t))}}}
    let period=null,freq=null;
    if(crossings.length>=2){const intervals=[];for(let i=1;i<crossings.length;i++)if(crossings[i]>crossings[i-1])intervals.push(crossings[i]-crossings[i-1]);if(intervals.length){period=intervals.reduce((a,b)=>a+b,0)/intervals.length;freq=1/period}}
    return {min,max,vpp:max-min,mean,rms:Math.sqrt(sum2/samples.length),duty:100*high/samples.length,period,freq,cycles};
  }
  function updateMeasurements(shift,means){
    const ch=state.measureChannel,c=state.channels[ch],samples=getChannelSamples(ch,shift,means[ch],5000),m=measure(samples,ch);
    const enabled=c.show&&channelActive(ch)&&c.coupling!=='GND';
    if(!enabled){$('#mVpp').textContent='—';$('#mMaxMin').textContent='—';$('#mMean').textContent='—';$('#mRms').textContent='—';$('#mFreq').textContent='—';$('#mPeriod').textContent='—';$('#mDuty').textContent='—';$('#measureNote').textContent='Geen actief signaal op dit kanaal.';return}
    $('#mVpp').textContent=formatVoltage(m.vpp);$('#mMaxMin').textContent=`${formatVoltage(m.max)} / ${formatVoltage(m.min)}`;$('#mMean').textContent=formatVoltage(m.mean);$('#mRms').textContent=formatVoltage(m.rms);$('#mDuty').textContent=`${nl(m.duty,1)} %`;
    if(m.cycles>150){$('#mFreq').textContent='—';$('#mPeriod').textContent='—';$('#measureNote').textContent='Tijdbasis te traag voor deze frequentie; zoom in om perioden te meten.'}
    else if(!m.freq){$('#mFreq').textContent='—';$('#mPeriod').textContent='—';$('#measureNote').textContent='Toon minstens twee volledige perioden en vermijd een afgesneden golf.'}
    else{$('#mFreq').textContent=formatFrequency(m.freq);$('#mPeriod').textContent=formatTime(m.period);let note='Berekend uit de samples op het scherm.';if(c.physical!==c.setting)note=`Foutieve amplitudefactor: sonde ×${c.physical}, scope ×${c.setting}.`;else if(m.cycles<2)note='Weinig perioden in beeld; frequentie kan onnauwkeurig zijn.';$('#measureNote').textContent=note}
  }
  function updateCursorReadout(){
    const box=$('#cursorReadout');box.classList.toggle('is-active',state.cursors.on);
    if(!state.cursors.on){box.textContent='Cursors staan uit. Schakel ze in en sleep T1/T2 of V1/V2 over het scherm.';return}
    if(state.cursors.type==='time'){
      const dt=Math.abs(state.cursors.x2-state.cursors.x1)/100*state.timeDiv,reciprocal=dt>0?1/dt:Infinity;
      box.textContent=`T1 ${formatTime(state.cursors.x1/100*state.timeDiv)} · T2 ${formatTime(state.cursors.x2/100*state.timeDiv)} · Δt ${formatTime(dt)} · 1/Δt ${formatFrequency(reciprocal)}`;
    }else{
      const dy=Math.abs(state.cursors.y2-state.cursors.y1)/50*state.channels[state.measureChannel].vdiv;
      box.textContent=`V1 en V2 op CH${state.measureChannel} · ΔV ${formatVoltage(dy)} · sleep de paarse lijnen naar de niveaus die je wilt vergelijken.`;
    }
  }
  function updateCursorLines(){
    const timeOn=state.cursors.on&&state.cursors.type==='time',voltageOn=state.cursors.on&&state.cursors.type==='voltage';
    const x1=$('#cursorX1'),x2=$('#cursorX2'),y1=$('#cursorY1'),y2=$('#cursorY2');
    x1.classList.toggle('is-visible',timeOn);x2.classList.toggle('is-visible',timeOn);y1.classList.toggle('is-visible',voltageOn);y2.classList.toggle('is-visible',voltageOn);
    x1.setAttribute('x1',state.cursors.x1);x1.setAttribute('x2',state.cursors.x1);x2.setAttribute('x1',state.cursors.x2);x2.setAttribute('x2',state.cursors.x2);
    y1.setAttribute('y1',state.cursors.y1);y1.setAttribute('y2',state.cursors.y1);y2.setAttribute('y1',state.cursors.y2);y2.setAttribute('y2',state.cursors.y2);
    const xl1=$('#cursorX1Label'),xl2=$('#cursorX2Label'),yl1=$('#cursorY1Label'),yl2=$('#cursorY2Label');
    [xl1,xl2].forEach(label=>label.classList.toggle('is-visible',timeOn));[yl1,yl2].forEach(label=>label.classList.toggle('is-visible',voltageOn));
    xl1.setAttribute('x',clamp(state.cursors.x1+5,5,965));xl2.setAttribute('x',clamp(state.cursors.x2+5,5,965));yl1.setAttribute('y',clamp(state.cursors.y1-6,58,445));yl2.setAttribute('y',clamp(state.cursors.y2-6,58,445));
    const cursorButton=$('#cursorToggle');cursorButton.setAttribute('aria-pressed',String(state.cursors.on));cursorButton.classList.toggle('is-active',state.cursors.on);const cursorLabel=cursorButton.querySelector('[data-cursor-label]');if(cursorLabel)cursorLabel.textContent=state.cursors.on?'Cursors aan':'Cursors uit';else cursorButton.textContent=state.cursors.on?'Cursors aan':'Cursors uit';updateCursorReadout();
  }
  function updateAxisLabels(){
    const group=$('#axisLabels');group.replaceChildren();const c=state.channels[1];
    for(let i=0;i<=8;i++){const y=50+i*50,div=4-i,value=div*c.vdiv-c.pos*c.vdiv,t=makeSvg('text',{x:5,y:y-3,class:`scope-axis-label${i===4?' axis-bright':''}`});t.textContent=formatVoltageShort(value);group.append(t)}
  }
  function setPath(path,d){path.setAttribute('d',d||'');path.style.display=d?'':'none'}
  function renderScope(){
    readUI();refreshDials();
    $('#horizontalPosOut').value=`${nl(state.hpos,1)} div`;
    for(const n of [1,2])$(`#verticalPosOut${n}`).value=`${nl(state.channels[n].pos,1)} div`;
    const means={1:meanRaw(1),2:meanRaw(2)},trigger=triggerSearch(means);
    let shift=0;
    if(trigger.valid){shift=trigger.shift;lastTriggerShift=shift}
    else if(state.trigger.mode==='AUTO'){
      const f=Math.max(1,signalFrequency(state.trigger.source)||state.g1.freq||1000);
      shift=(performance.now()/1000*.38)/f;
    }else shift=lastTriggerShift;
    const mode=state.displayMode,points=1400;
    const ch1On=state.channels[1].show&&channelActive(1)&&state.channels[1].coupling!=='GND';
    const ch2On=state.channels[2].show&&channelActive(2)&&state.channels[2].coupling!=='GND';
    if(mode==='YT'){
      setPath($('#traceCh1'),ch1On?svgPathFromSamples(1,points,shift,means):'');
      setPath($('#traceCh2'),ch2On?svgPathFromSamples(2,points,shift,means):'');setPath($('#traceMath'),'');
    }else if(mode==='XY'){
      setPath($('#traceCh1'),'');setPath($('#traceCh2'),'');
      if(ch1On&&ch2On){const parts=[];for(let i=0;i<points;i++){const f=i/(points-1),t=getScreenStart()+state.timeDiv*10*f,v1=displaySignal(1,t,shift,means[1]),v2=displaySignal(2,t,shift,means[2]),x=500+(v1/state.channels[1].vdiv+state.channels[1].pos)*125,y=250-(v2/state.channels[2].vdiv+state.channels[2].pos)*50;parts.push(`${i?'L':'M'}${x.toFixed(2)} ${y.toFixed(2)}`)}setPath($('#traceMath'),parts.join(' '))}else setPath($('#traceMath'),'');
    }else{
      setPath($('#traceCh1'),ch1On?svgPathFromSamples(1,points,shift,means):'');setPath($('#traceCh2'),ch2On?svgPathFromSamples(2,points,shift,means):'');
      const parts=[];for(let i=0;i<points;i++){const f=i/(points-1),t=getScreenStart()+state.timeDiv*10*f,v1=displaySignal(1,t,shift,means[1]),v2=displaySignal(2,t,shift,means[2]),v=mode==='ADD'?v1+v2:v1-v2,y=250-(v/state.channels[1].vdiv+state.channels[1].pos)*50;parts.push(`${i?'L':'M'}${(1000*f).toFixed(2)} ${y.toFixed(2)}`)}setPath($('#traceMath'),parts.join(' '));
    }
    const triggerChannel=state.channels[state.trigger.source],triggerY=250-(state.trigger.level/triggerChannel.vdiv+triggerChannel.pos)*50;
    $('#triggerLevelLine').setAttribute('y1',triggerY);$('#triggerLevelLine').setAttribute('y2',triggerY);$('#triggerLevelLine').style.display=state.displayMode==='YT'?'':'none';
    $('#triggerMarker').setAttribute('d',`M986 ${triggerY-8} L999 ${triggerY} L986 ${triggerY+8} Z`);$('#triggerMarkerLabel').setAttribute('y',Math.max(40,triggerY-9));
    updateAxisLabels();updateCursorLines();updateMeasurements(shift,means);
    $('#screenTime').textContent=formatDiv(state.timeDiv,'s');$('#screenCh1').textContent=`CH1 ${formatDiv(state.channels[1].vdiv,'V')}`;$('#screenCh2').textContent=`CH2 ${formatDiv(state.channels[2].vdiv,'V')}`;
    $('#screenTrigger').textContent=`${state.trigger.mode} · CH${state.trigger.source}`;$('#screenTrigger').classList.toggle('waiting',!trigger.valid&&state.trigger.mode!=='AUTO');$('#screenTrigger').classList.toggle('error',!trigger.valid&&state.trigger.mode==='AUTO');
    $('#screenModeLabel').textContent=mode==='YT'?'Y–T':mode==='XY'?'X–Y':mode==='ADD'?'CH1+CH2':'CH1−CH2';
    $('#scopeViewStatus').textContent=mode==='YT'?'Tijdweergave · 10 × 8 divisies':mode==='XY'?'X–Y · CH1 horizontaal / CH2 verticaal':`Wiskundeweergave · ${mode==='ADD'?'CH1 + CH2':'CH1 − CH2'}`;
    const message=trigger.valid?`Trigger stabiel · ${state.trigger.edge==='rise'?'stijgende':'dalende'} flank op CH${state.trigger.source}`:state.trigger.mode==='AUTO'?'Geen geldige trigger · AUTO laat de golf vrijlopen':'Wacht op een geldige trigger · controleer bron, flank en niveau';
    $('#traceStatus').textContent=message;$('#traceStatus').classList.toggle('is-warning',!trigger.valid);
    $('#scopeScreen').setAttribute('aria-label',`Oscilloscoopscherm: ${benchInfo[state.bench].title}, ${formatDiv(state.timeDiv,'s')}, CH1 ${formatDiv(state.channels[1].vdiv,'V')}, CH2 ${formatDiv(state.channels[2].vdiv,'V')}. ${message}.`);
  }
  function nearest(list,value){return list.reduce((best,item)=>Math.abs(item-value)<Math.abs(best-value)?item:best,list[0])}
  function autoSet(){
    readUI();const freq=Math.max(1,signalFrequency(1)||1000),amplitude=state.bench==='mysterie'?mystery.vpp:state.g1.vpp*loadFactor(1);
    state.timeDiv=nearest(timeScales,.2/freq);state.channels[1].vdiv=nearest(voltScales,Math.max(.02,amplitude/4));state.channels[1].show=true;state.channels[1].pos=0;state.trigger.source=1;state.trigger.edge='rise';state.trigger.mode='AUTO';state.trigger.level=state.bench==='mysterie'?mystery.offset:state.g1.offset*loadFactor(1);state.displayMode='YT';
    if(state.bench!=='calibratie'&&state.bench!=='mysterie'){state.channels[2].show=true;state.channels[2].vdiv=nearest(voltScales,Math.max(.02,(state.bench==='direct'?state.g2.vpp*loadFactor(2):amplitude)/4));state.channels[2].pos=0}
    writeUI();renderScope();
  }
  function setBench(name){
    if(!benchInfo[name])return;
    state.bench=name;state.mysteryRevealed=false;
    state.g1={...generatorDefaults};state.g2={...generatorDefaults,freq:2000};state.genLoad='highz';state.termination=1000000;
    state.channels[1]={show:true,vdiv:.5,pos:0,physical:1,setting:1,coupling:'DC'};state.channels[2]={show:true,vdiv:.5,pos:0,physical:1,setting:1,coupling:'DC'};
    state.timeDiv=.0002;state.hpos=5;state.trigger={source:1,edge:'rise',mode:'AUTO',level:0};state.displayMode='YT';state.measureChannel=1;state.cursors.on=false;
    if(name==='calibratie'){state.g1={wave:'blok',freq:1000,vpp:3,offset:0,phase:0,on:true};state.g2.on=false;state.channels[1].vdiv=1;state.channels[2].show=false;state.channels[1].physical=10;state.channels[1].setting=10}
    if(name==='laagdoorlaat'||name==='hoogdoorlaat'){state.g1.wave='sinus';state.g1.freq=1000;state.g1.vpp=2;state.g2.on=false;state.channels[1].vdiv=.5;state.channels[2].vdiv=.5;state.trigger.level=0}
    if(name==='gelijkrichter'){state.g1.wave='sinus';state.g1.vpp=6;state.g2.on=false;state.channels[1].vdiv=1;state.channels[2].vdiv=1}
    if(name==='versterker'){state.g1.wave='sinus';state.g1.vpp=1;state.g2.on=false;state.channels[1].vdiv=.2;state.channels[2].vdiv=.5}
    if(name==='mysterie'){state.g1={wave:'sinus',freq:1000,vpp:2,offset:0,phase:0,on:true};state.g2.on=false;state.channels[1].vdiv=1;state.channels[2].show=false;state.trigger.level=.4}
    if(['laagdoorlaat','hoogdoorlaat','gelijkrichter','versterker'].includes(name))state.measureChannel=2;
    $('#benchExplanation').textContent=`${benchInfo[name].title}. ${benchInfo[name].text}`;updateBenchCircuit(name);
    $$('#benchPresets button').forEach(button=>button.classList.toggle('active',button.dataset.bench===name));
    $('#mysteryFeedback').textContent='';$('#mysteryFeedback').className='';$('#mysteryWaveGuess').value='';$('#mysteryFreqGuess').value='';$('#mysteryVppGuess').value='';
    writeUI();renderScope();
  }
  function initGridAndEvents(){
    buildGrid();initDials();
    $$('#benchPresets [data-bench]').forEach(button=>button.addEventListener('click',()=>setBench(button.dataset.bench)));
    $$('input,select').filter(el=>!['mysteryWaveGuess','mysteryFreqGuess','mysteryVppGuess'].includes(el.id)).forEach(el=>{
      if(['horizontalPos','verticalPos1','verticalPos2'].includes(el.id))el.addEventListener('input',renderScope);
      else el.addEventListener('change',renderScope),el.addEventListener('input',()=>{if(el.type==='number')renderScope()});
    });
    $('#autoset').addEventListener('click',autoSet);
    $('#cursorToggle').addEventListener('click',()=>{readUI();state.cursors.on=!state.cursors.on;renderScope()});
    $('#cursorMode').addEventListener('change',()=>{readUI();renderScope()});
    $('#measureChannel').addEventListener('change',()=>{readUI();renderScope()});
    $$('#schakelingen [data-bench-load]').forEach(button=>button.addEventListener('click',()=>{setBench(button.dataset.benchLoad);$('#simulator').scrollIntoView({behavior:'smooth',block:'start'})}));
    $('#expandScope').addEventListener('click',toggleExpandedScope);
    $('#benchFullscreenToggle').addEventListener('click',()=>toggleBenchFullscreen());
    $('#scopeScreen').addEventListener('pointerdown',startCursorDrag);
    $('#scopeScreen').addEventListener('pointermove',moveCursorDrag);
    $('#scopeScreen').addEventListener('pointerup',endCursorDrag);
    $('#scopeScreen').addEventListener('pointercancel',endCursorDrag);
    $('#checkMystery').addEventListener('click',checkMysteryGuess);
    $('#revealMystery').addEventListener('click',revealMystery);
    $('#quizReset').addEventListener('click',()=>{quizAnswers={};renderQuiz()});
    $$('#lessonNav [data-target]').forEach(button=>button.addEventListener('click',()=>{const target=document.getElementById(button.dataset.target);if(target){setActiveNav(target.id);target.scrollIntoView({behavior:'auto',block:'start'});if(innerWidth<=800)$('#sidebar').classList.remove('open')}}));
    $('#menuBtn').addEventListener('click',()=>$('#sidebar').classList.toggle('open'));
    $$('[data-mark]').forEach(button=>button.addEventListener('click',()=>toggleProgress(Number(button.dataset.mark))));
    document.addEventListener('keydown',event=>{if(event.key!=='Escape')return;if($('#scopeScreenWrap').classList.contains('is-expanded'))toggleExpandedScope(false);else if($('#simulator').classList.contains('is-fullscreen'))toggleBenchFullscreen(false)});
    const sections=$$('.m28-section');
    const syncActiveNav=()=>{
      if(!sections.length)return;
      const marker=Math.min(180,Math.max(80,innerHeight*.2));let current=sections[0];
      for(const section of sections){if(section.getBoundingClientRect().top<=marker)current=section;else break}
      if(window.scrollY+innerHeight>=document.documentElement.scrollHeight-4)current=sections[sections.length-1];
      setActiveNav(current.id);
    };
    let navSyncPending=false;
    const scheduleNavSync=()=>{if(navSyncPending)return;navSyncPending=true;requestAnimationFrame(()=>{navSyncPending=false;syncActiveNav()})};
    window.addEventListener('scroll',scheduleNavSync,{passive:true});window.addEventListener('resize',scheduleNavSync,{passive:true});syncActiveNav();
    if(animationTimer)clearInterval(animationTimer);animationTimer=setInterval(()=>{if(document.hidden||state.trigger.mode!=='AUTO')return;const means={1:meanRaw(1),2:meanRaw(2)};if(!triggerSearch(means).valid)renderScope()},100);
  }
  function toggleProgress(index){
    progress[index]=progress[index]!==true;
    try{localStorage.setItem(PROGRESS_KEY,JSON.stringify(progress))}catch(e){}
    renderProgress();
  }
  function renderProgress(){
    const count=Array.from({length:CHAPTERS},(_,i)=>progress[i]===true).filter(Boolean).length;
    $('#sideCount').textContent=`${count} / ${CHAPTERS}`;$('#sideBar').style.width=`${Math.round(count/CHAPTERS*100)}%`;
    $$('[data-mark]').forEach(button=>{const index=Number(button.dataset.mark),done=progress[index]===true;button.classList.toggle('is-done',done);button.querySelector('span').textContent=done?'✓':'○';button.setAttribute('aria-pressed',String(done));button.lastChild.textContent=done?button.lastChild.textContent.replace(/^ Markeer: /,'✓ Voltooid: '):button.lastChild.textContent.replace(/^✓ Voltooid: /,' Markeer: ')})
    $$('#lessonNav [data-target]').forEach(button=>{const index=Array.from($$('#lessonNav [data-target]')).indexOf(button);button.querySelector('.navcheck').textContent=progress[index]===true?'✓':''});
  }
  function setActiveNav(id){
    $$('#lessonNav [data-target]').forEach(button=>{const active=button.dataset.target===id;button.classList.toggle('active',active);if(active)button.setAttribute('aria-current','location');else button.removeAttribute('aria-current')});
  }
  function toggleExpandedScope(force){
    const wrap=$('#scopeScreenWrap'),open=typeof force==='boolean'?force:!wrap.classList.contains('is-expanded');wrap.classList.toggle('is-expanded',open);document.body.classList.toggle('scope-expanded-open',open);$('#expandScope').setAttribute('aria-pressed',String(open));$('#expandScope').textContent=open?'× Sluit scherm':'⛶ Vergroot scherm';
  }
  function toggleBenchFullscreen(force){
    const section=$('#simulator'),button=$('#benchFullscreenToggle'),open=typeof force==='boolean'?force:!section.classList.contains('is-fullscreen');
    if($('#scopeScreenWrap').classList.contains('is-expanded'))toggleExpandedScope(false);
    section.classList.toggle('is-fullscreen',open);document.body.classList.toggle('bench-fullscreen-open',open);button.setAttribute('aria-pressed',String(open));
    button.setAttribute('aria-label',open?'Volledige weergave sluiten':'Simulator op volledig scherm weergeven');
    const label=button.querySelector('[data-bench-fullscreen-label]'),icon=button.querySelector('.bench-fullscreen-icon');
    if(label)label.textContent=open?'Terug naar les':'Volledig scherm';if(icon)icon.textContent=open?'×':'⛶';
  }
  function startCursorDrag(event){
    const line=event.target.closest?.('[data-cursor]');if(!line||!state.cursors.on)return;
    const id=line.dataset.cursor,allowed=state.cursors.type==='time'?id.startsWith('x'):id.startsWith('y');if(!allowed)return;
    event.preventDefault();dragCursor=id;$('#scopeScreen').setPointerCapture?.(event.pointerId);moveCursorDrag(event);
  }
  function moveCursorDrag(event){
    if(!dragCursor)return;const svg=$('#scopeScreen'),point=svg.createSVGPoint();point.x=event.clientX;point.y=event.clientY;const p=point.matrixTransform(svg.getScreenCTM().inverse());
    if(dragCursor==='x1'||dragCursor==='x2')state.cursors[dragCursor]=clamp(p.x,0,1000);else state.cursors[dragCursor]=clamp(p.y,50,450);
    renderScope();
  }
  function endCursorDrag(){dragCursor=null}
  function checkMysteryGuess(){
    if(state.bench!=='mysterie'){setBench('mysterie');return}
    const wave=$('#mysteryWaveGuess').value,freq=Number($('#mysteryFreqGuess').value),vpp=Number($('#mysteryVppGuess').value),shape=wave===mystery.wave,freqOk=Number.isFinite(freq)&&Math.abs(freq-mystery.freq)/mystery.freq<=.05,vppOk=Number.isFinite(vpp)&&Math.abs(vpp-mystery.vpp)<=.15;
    const feedback=$('#mysteryFeedback');feedback.className=(shape&&freqOk&&vppOk)?'good':'bad';
    if(shape&&freqOk&&vppOk)feedback.textContent='Juist! Het is een driehoek van 1,8 kHz en ongeveer 3,6 Vpp, met een DC-offset van +0,4 V.';
    else{const hints=[];if(!shape)hints.push('bekijk de vorm en helling van de golf');if(!freqOk)hints.push('gebruik T en f = 1/T');if(!vppOk)hints.push('tel de verticale divisies en vermenigvuldig met V/div');feedback.textContent=`Nog niet helemaal: ${hints.join('; ')}.`}
  }
  function revealMystery(){
    state.mysteryRevealed=true;const feedback=$('#mysteryFeedback');feedback.className='good';feedback.textContent='Oplossing: driehoek · 1,8 kHz · 3,6 Vpp · DC-offset +0,4 V. Controleer Vpp, gemiddelde en periode op het scherm.';
  }
  function renderQuiz(){
    const root=$('#quizQuestions');root.innerHTML=quizzes.map((item,i)=>`<article class="quiz-question" data-question="${i}"><h3>${i+1}. ${item.q}</h3><div class="quiz-options">${item.options.map((option,j)=>`<button type="button" data-q="${i}" data-answer="${j}" aria-pressed="${quizAnswers[i]===j}">${option}</button>`).join('')}</div><p class="quiz-feedback ${quizAnswers[i]===undefined?'':quizAnswers[i]===item.answer?'good':'bad'}" aria-live="polite">${quizAnswers[i]===undefined?'':(quizAnswers[i]===item.answer?'Juist! ':'Niet helemaal. ')+item.why}</p></article>`).join('');
    root.querySelectorAll('[data-q]').forEach(button=>button.addEventListener('click',()=>{const q=Number(button.dataset.q),answer=Number(button.dataset.answer);quizAnswers[q]=answer;renderQuiz();root.querySelector(`[data-q="${q}"][data-answer="${answer}"]`)?.focus({preventScroll:true})}));
    const answered=Object.keys(quizAnswers).length,correct=quizzes.filter((item,i)=>quizAnswers[i]===item.answer).length;$('#quizScore').textContent=answered?`Juist: ${correct} / ${quizzes.length} · beantwoord: ${answered} / ${quizzes.length}`:'Nog geen antwoorden.';
  }
  function renderProgressAndQuiz(){renderProgress();renderQuiz()}
  $('#benchExplanation').textContent=`${benchInfo.direct.title}. ${benchInfo.direct.text}`;updateBenchCircuit(state.bench);
  writeUI();initGridAndEvents();renderProgressAndQuiz();renderScope();
})();
