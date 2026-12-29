'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ThreeCore = require('../assets/vendor/three.min.js');

const projectRoot = path.join(__dirname, '..');
const source = fs.readFileSync(path.join(projectRoot, 'm31-motor-atlas.js'), 'utf8');
const lessonSource = fs.readFileSync(path.join(projectRoot, 'elektromotoren.js'), 'utf8');
const lessonHtml = fs.readFileSync(path.join(projectRoot, 'elektromotoren.html'), 'utf8');
const lessonCss = fs.readFileSync(path.join(projectRoot, 'elektromotoren.css'), 'utf8');

class FakeElement {
  constructor(tagName='div') {
    this.tagName=tagName.toUpperCase();this.className='';this.style={};this.dataset={};this.attributes={};
    this.listeners=new Map();this.children=[];this.parentElement=null;this.hidden=false;this.disabled=false;
    this.textContent='';this.title='';this.width=300;this.height=150;this.clientWidth=900;this.clientHeight=420;
    this.scrollLeft=0;this.scrollTop=0;this.classes=new Set();
    this.classList={
      add:(...names)=>names.forEach(name=>this.classes.add(name)),
      remove:(...names)=>names.forEach(name=>this.classes.delete(name)),
      contains:name=>this.classes.has(name),
      toggle:(name,force)=>{if(force===undefined)force=!this.classes.has(name);force?this.classes.add(name):this.classes.delete(name);return force;}
    };
  }
  appendChild(child){this.children.push(child);child.parentElement=this;return child;}
  removeChild(child){const index=this.children.indexOf(child);if(index>=0)this.children.splice(index,1);child.parentElement=null;return child;}
  addEventListener(type,fn){this.listeners.set(type,fn);}
  removeEventListener(type){this.listeners.delete(type);}
  setAttribute(name,value){this.attributes[name]=String(value);}
  getAttribute(name){return this.attributes[name]??null;}
  setPointerCapture(){}
  getBoundingClientRect(){return {left:0,top:0,width:this.clientWidth,height:this.clientHeight,right:this.clientWidth,bottom:this.clientHeight};}
}

function makeBrowser() {
  const calls=[];
  class MockRenderer {
    constructor(options){this.domElement=options.canvas;this.shadowMap={enabled:false,type:null};this.pixelRatio=1;this.disposed=false;}
    setPixelRatio(value){this.pixelRatio=value;}
    setSize(width,height){this.domElement.width=Math.round(width*this.pixelRatio);this.domElement.height=Math.round(height*this.pixelRatio);calls.push(['size',width,height]);}
    render(scene,camera){calls.push(['render',scene.children.length,camera.position.toArray()]);}
    dispose(){this.disposed=true;}
  }
  const canvas=new FakeElement('canvas'),stage=new FakeElement('div');
  stage.clientWidth=900;stage.clientHeight=420;canvas.clientWidth=900;canvas.clientHeight=420;stage.appendChild(canvas);
  const observers=[];
  class MockResizeObserver {
    constructor(callback){this.callback=callback;this.disconnected=false;observers.push(this);}
    observe(target){this.target=target;}
    disconnect(){this.disconnected=true;}
  }
  const window={
    THREE:{...ThreeCore,WebGLRenderer:MockRenderer},devicePixelRatio:1,ResizeObserver:MockResizeObserver,
    matchMedia(){return {matches:false};},addEventListener(){},removeEventListener(){}
  };
  const document={createElement(tag){return new FakeElement(tag);}};
  let nextFrame=0;
  const sandbox={window,document,ResizeObserver:MockResizeObserver,
    requestAnimationFrame(){nextFrame+=1;return nextFrame;},cancelAnimationFrame(){},console};
  vm.runInNewContext(source,sandbox,{filename:'m31-motor-atlas.js'});
  return {api:window.M31MotorAtlas,canvas,stage,calls,observers};
}

test('M31 atlas builds and controls the original, multi-component Three.js motor', () => {
  const {api,canvas,stage,calls,observers}=makeBrowser();
  const selected=[],changes=[];
  assert.equal(api.mount(canvas,{
    mode:'explode',step:0,selected:'stator',speed:24,running:true,explode:68,cut:55,
    labels:true,yaw:24,pitch:17,zoom:1
  },{onSelect:id=>selected.push(id),onChange:patch=>changes.push(patch)}),true);
  assert.ok(calls.some(call=>call[0]==='render'),'the Three.js scene renders');
  assert.ok(calls.some(call=>call[0]==='size'),'the renderer is sized to the atlas viewport');
  const hotspotLayer=stage.children.find(child=>child.className==='m31-atlas-hotspots');
  assert.ok(hotspotLayer,'numbered, accessible part hotspots are mounted');
  assert.equal(hotspotLayer.children.length,13,'all thirteen component groups get a hotspot');
  const frameButton=hotspotLayer.children.find(button=>button.dataset.partId==='frame');
  frameButton.listeners.get('click')({});
  assert.deepEqual(selected,['frame'],'choosing a model hotspot selects its corresponding part');
  assert.equal(frameButton.getAttribute('aria-pressed'),'true');

  for(const mode of ['assembly','cross','explode','build']){
    api.update({mode,step:mode==='build'?4:0,explode:82,cut:36,xray:mode==='cross',selected:'rotor',labels:true});
  }
  canvas.listeners.get('pointerdown')({button:0,pointerId:1,clientX:120,clientY:120});
  canvas.listeners.get('pointermove')({pointerId:1,clientX:148,clientY:130});
  canvas.listeners.get('pointerup')({pointerId:1,clientX:148,clientY:130});
  assert.ok(changes.some(patch=>Number.isFinite(patch.workshopYaw)),'dragging rotates the 3D camera');
  let prevented=false;
  canvas.listeners.get('wheel')({deltaY:-1,preventDefault(){prevented=true;}});
  assert.equal(prevented,true,'the wheel zooms the model without scrolling the lesson');
  assert.ok(changes.some(patch=>Number.isFinite(patch.workshopZoom)),'zoom updates the lesson control state');

  api.unmount();
  assert.equal(canvas.listeners.size,0,'unmount removes canvas event listeners');
  assert.equal(observers[0].disconnected,true,'unmount disconnects the resize observer');
  assert.ok(!stage.children.includes(hotspotLayer),'unmount removes generated hotspot controls');
});

test('the assembly puts one key on the closed-shield side and leaves the fan side keyless', () => {
  assert.match(source,/const PART_ORDER = \['frame','stator','windings','rotor','cage','shaft','key','bearings','endshield','fan','fanCover','terminal','fasteners'\]/);
  assert.match(source,/cylinderX\('shaft',shaft,\.145,4\.88,\[-\.21,0,0\]/,'the shaft protrudes farther at the closed-shield end and still reaches into the fan hub');
  assert.equal((source.match(/box\('key',key,/g)||[]).length,1,'the model contains exactly one visible key');
  assert.match(source,/box\('key',key,\[\.43,\.075,\.09\],\[-2\.35,\.156,0\]/,'the key is moved slightly farther toward the exposed shaft tip');
  assert.match(source,/ringX\('endshield',shield,1\.58,\.20,\.18/,'the opposite bearing shield is a closed plate with a shaft bore');
  assert.match(source,/side\*3\.70/,'left and right bearings are pulled outward on opposite axial sides');
  assert.match(source,/side\*4\.40/,'left and right end shields are pulled outward on opposite axial sides');
  assert.match(source,/createPartAssembly\('terminal',root,\[0,0,0\],\[-3\.15,0,0\]/,'the terminal box follows the left-shifted housing');
  assert.match(source,/createPartAssembly\('fan',spinAssembly,\[2\.12,0,0\]/,'the fan stays at the keyless shaft end');
  assert.match(source,/ringX\('fanCover',fanCover,1\.12,1\.02,\.88/,'the cylindrical fan-cover wall stays closed');
  assert.match(source,/perforatedDiscGeometry\(1\.12,\.12,16,\.07,\.82\)/,'only the circular end face gets small perforations');
  assert.match(source,/material\('fanCover','#526f7b'/,'the fan cover uses the motor-housing blue');
  assert.ok(source.includes('TSM · MOTOR'),'the housing has an identification plate on its front face');
  assert.ok(lessonSource.includes('schematische identificatieplaat'),'the motor-house description mentions the plate');
  assert.ok(lessonSource.includes('Kleine perforaties in de ronde buitenzijde'),'the fan-cover description matches the model');
  assert.match(source,/terminalColumns=\[-\.42,-\.18,\.06\],terminalRows=\[-\.18,\.18\]/,'the terminal box has two rows by three columns');
  assert.match(source,/for\(const x of terminalColumns\)\{\s*box\('terminal',terminal,\[\.10,\.035,\.38\]/,'one bridge bar joins each terminal pair in delta');
  assert.ok(lessonSource.includes('zes aansluitklemmen met drie bruglatjes in driehoekschakeling'),'the terminal description identifies the six-post delta layout');
  assert.match(lessonSource,/workshopMode: 'explode'/,'the component exploded view opens by default');
  assert.match(lessonSource,/ONDERDELEN \/ 13/,'the lesson lists the expanded component groups');
  assert.match(lessonSource,/Aan de ventilatorzijde loopt dezelfde as zonder spie tot in de ventilatorhub/,'the shaft and key arrangement is documented in the lesson');
  assert.ok(lessonCss.includes('.m31-atlas-hotspots'),'3D part labels are styled and accessible');
});

test('Module 31 loads local Three.js before the atlas and preserves fullscreen behavior', async () => {
  const ids=['lessonContent','lessonNav','lessonWrap','lessonLayout','prev','next','sideCount','rightCount','sideBar','rightBar','sidebar','menuBtn','printButton','printCourseContent','emMotorAtlas','emFullscreenStatus'];
  const elements=Object.fromEntries(ids.map(id=>[id,{
    id,innerHTML:'',textContent:'',hidden:false,disabled:false,style:{},dataset:{},listeners:{},
    classList:{remove(){},toggle(){}},addEventListener(type,callback){this.listeners[type]=callback;},
    querySelectorAll(){return [];},setAttribute(){}
  }]));
  const makeClassList=()=>{
    const values=new Set();
    return {add(...names){names.forEach(name=>values.add(name));},remove(...names){names.forEach(name=>values.delete(name));},contains(name){return values.has(name);},toggle(name,force){if(force===undefined)force=!values.has(name);force?values.add(name):values.delete(name);return force;}};
  };
  elements.lessonWrap.classList=makeClassList();
  elements.lessonLayout.classList=makeClassList();
  const documentListeners={};
  const panel=elements.emMotorAtlas;panel.classList=makeClassList();
  const fullscreenButton={textContent:'⛶ Volledig scherm',dataset:{emAction:'workshopFullscreen'},attributes:{},setAttribute(name,value){this.attributes[name]=value;}};
  panel.querySelector=selector=>selector==='[data-em-action="workshopFullscreen"]'?fullscreenButton:null;
  const document={
    title:'',fullscreenElement:null,body:{classList:makeClassList()},
    querySelector(selector){return elements[selector.startsWith('#')?selector.slice(1):'']||null;},
    querySelectorAll(){return [];},addEventListener(type,callback){documentListeners[type]=callback;},
    exitFullscreen(){this.fullscreenElement=null;documentListeners.fullscreenchange?.();return Promise.resolve();}
  };
  panel.requestFullscreen=()=>{document.fullscreenElement=panel;documentListeners.fullscreenchange?.();return Promise.resolve();};
  const window={scrollTo(){},matchMedia(){return {matches:false};},innerWidth:1200,location:{}};
  vm.runInNewContext(lessonSource,{document,window,localStorage:{getItem(){return '{}';},setItem(){}},alert(){},console});
  assert.ok(elements.lessonContent.innerHTML.includes('Van elektrische energie naar beweging'));
  assert.equal(elements.lessonWrap.classList.contains('em-atlas-focus'),false,'the full-width layout is inactive outside chapter 02');
  elements.lessonNav.listeners.click({target:{closest(selector){return selector==='[data-chapter]'?{dataset:{chapter:'1'}}:null;}}});
  const chapter=elements.lessonContent.innerHTML;
  assert.equal(elements.lessonWrap.classList.contains('em-atlas-focus'),true,'chapter 02 expands the lesson wrapper');
  assert.equal(elements.lessonLayout.classList.contains('em-atlas-focus'),true,'chapter 02 hides the right progress sidebar');
  assert.ok(chapter.includes('id="emMotorCanvas"'),'the 3D atlas canvas appears in chapter 2');
  assert.ok(chapter.includes('data-em-value="explode"'),'exploded-view control appears');
  assert.ok(chapter.includes('data-em-action="workshopXray"'),'X-ray control appears');
  assert.ok(chapter.includes('data-em-action="workshopFullscreen"'),'the fullscreen control appears');
  assert.ok(chapter.includes('data-em-action="workshopNext"'),'the assembly sequence remains');
  assert.ok(chapter.includes('data-em-value="cage"'),'the cage is a separately selectable component');
  assert.ok(chapter.includes('geen montage-, demontage- of onderhoudsinstructie'),'the safety note remains visible');
  assert.ok(lessonHtml.includes('id="lessonWrap"')&&lessonHtml.includes('id="lessonLayout"'),'the chapter layout hooks exist');
  assert.ok(lessonCss.includes('.lesson-wrap.em-atlas-focus')&&lessonCss.includes('.lesson-layout.em-atlas-focus>.right'),'the atlas-focused layout fills the page and hides only the outer right sidebar');
  elements.lessonNav.listeners.click({target:{closest(selector){return selector==='[data-chapter]'?{dataset:{chapter:'0'}}:null;}}});
  assert.equal(elements.lessonWrap.classList.contains('em-atlas-focus'),false,'leaving chapter 02 restores the normal page layout');
  assert.equal(elements.lessonLayout.classList.contains('em-atlas-focus'),false);
  elements.lessonNav.listeners.click({target:{closest(selector){return selector==='[data-chapter]'?{dataset:{chapter:'1'}}:null;}}});
  assert.equal(elements.lessonWrap.classList.contains('em-atlas-focus'),true,'reopening chapter 02 expands the atlas layout again');
  assert.ok(lessonHtml.indexOf('assets/vendor/three.min.js')<lessonHtml.indexOf('m31-motor-atlas.js'),'local Three.js loads before the atlas');
  assert.ok(lessonHtml.includes('m31-motor-atlas.js?v=m31-motor-atlas-3d-20261211-v13'));
  assert.ok(lessonHtml.includes('elektromotoren.css?v=m31-motor-atlas-3d-20261211-v3'));
  assert.ok(lessonHtml.includes('elektromotoren.js?v=m31-motor-atlas-fullscreen-20261211-v11'));
  assert.ok(fs.existsSync(path.join(projectRoot,'assets/vendor/three-LICENSE.txt')),'the local Three.js MIT license is present');
  const fullscreenClick={target:{closest(selector){return selector==='[data-em-action]'?fullscreenButton:null;}}};
  elements.lessonContent.listeners.click(fullscreenClick);
  assert.equal(document.fullscreenElement,panel,'the fullscreen control requests native browser fullscreen');
  assert.equal(fullscreenButton.attributes['aria-pressed'],'true');
  assert.match(fullscreenButton.textContent,/sluiten/);
  elements.lessonContent.listeners.click(fullscreenClick);
  assert.equal(document.fullscreenElement,null,'the same control exits fullscreen');
  assert.equal(fullscreenButton.attributes['aria-pressed'],'false');
  panel.requestFullscreen=()=>Promise.reject(new Error('fullscreen blocked'));
  elements.lessonContent.listeners.click(fullscreenClick);
  await new Promise(resolve=>setImmediate(resolve));
  assert.equal(panel.classList.contains('em-pseudo-fullscreen'),true,'a denied native request falls back to a viewport-filling panel');
  assert.equal(document.body.classList.contains('em-atlas-pseudo-lock'),true,'the page behind the fallback cannot scroll');
  elements.lessonContent.listeners.click(fullscreenClick);
  assert.equal(panel.classList.contains('em-pseudo-fullscreen'),false,'the fullscreen button closes the fallback too');
});
