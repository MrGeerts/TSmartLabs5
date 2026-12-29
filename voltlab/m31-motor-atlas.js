/* TSmartLabs M31 · originaal, procedureel opgebouwd 3D-model van een kooiankermotor.
 * De motorgeometrie is lokaal gemaakt; de Engine‑X-GLB wordt niet gebruikt.
 * Three.js wordt lokaal geladen onder de MIT-licentie in assets/vendor/three-LICENSE.txt.
 */
(() => {
  'use strict';
  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
  const RAD = Math.PI / 180;
  const PART_ORDER = ['frame','stator','windings','rotor','cage','shaft','key','bearings','endshield','fan','fanCover','terminal','fasteners'];
  const PART_NAMES = {
    frame:'Motorhuis', stator:'Statorpakket', windings:'Statorwikkelingen', rotor:'Rotorpakket',
    cage:'Kooianker', shaft:'As', key:'Spie', bearings:'Lagers', endshield:'Lagerschilden',
    fan:'Ventilator', fanCover:'Ventilatorkap', terminal:'Klemmenkast', fasteners:'Bevestigingsbouten'
  };
  const PART_START_STEP = {
    frame:0, stator:1, windings:1, rotor:2, cage:2, shaft:2, key:2,
    bearings:3, endshield:3, fan:4, fanCover:4, terminal:4, fasteners:3
  };
  const DEFAULTS = {
    mode:'explode', step:0, selected:'stator', speed:24, running:true,
    explode:68, cut:55, xray:false, labels:true,
    yaw:24, pitch:17, zoom:1, rotorAngle:0
  };

  let canvas=null, stage=null, ctxThree=null, renderer=null, scene=null, camera=null;
  let state=null, callbacks={onSelect:()=>{},onChange:()=>{}};
  let resizeObserver=null, frameId=0, lastFrame=0, disposed=false;
  let spinAssembly=null, cutIndicator=null, hotspotLayer=null;
  let drag=null, pickables=[], anchors={}, partGroups={}, movableGroups=[], geometries=new Set(), materialBank={}, materialsByPart={};
  let raycaster=null, pointerNdc=null, width=0, height=0, pixelRatio=1;
  let hotspotButtons={}, trackedTextures=new Set();

  function normalize(next) {
    const s={...DEFAULTS,...(next||{})};
    if(!['assembly','cross','explode','build'].includes(s.mode))s.mode='explode';
    s.step=clamp(Number(s.step)||0,0,4);
    s.speed=clamp(Number(s.speed)||0,0,100);
    s.explode=clamp(Number(s.explode)||0,0,100);
    s.cut=clamp(Number(s.cut)||0,0,100);
    s.yaw=((Number(s.yaw)||0)%360+360)%360;
    s.pitch=clamp(Number(s.pitch)||0,5,68);
    s.zoom=clamp(Number(s.zoom)||1,.65,1.55);
    s.rotorAngle=Number(s.rotorAngle)||0;
    s.running=Boolean(s.running);s.xray=Boolean(s.xray);s.labels=Boolean(s.labels);
    if(!PART_ORDER.includes(s.selected))s.selected='stator';
    return s;
  }

  function vec(x=0,y=0,z=0){return new ctxThree.Vector3(x,y,z);}
  function trackGeometry(geometry){geometries.add(geometry);return geometry;}
  function material(part,color,roughness=.42,metalness=.56,extra={}){
    const key=`${part}|${color}|${roughness}|${metalness}|${extra.emissive||''}`;
    if(materialBank[key])return materialBank[key];
    const mat=new ctxThree.MeshStandardMaterial({color,roughness,metalness,side:ctxThree.DoubleSide,...extra});
    materialBank[key]=mat;
    if(!materialsByPart[part])materialsByPart[part]=new Set();
    materialsByPart[part].add(mat);
    return mat;
  }
  function mesh(part,parent,geometry,mat,position=[0,0,0],rotation=[0,0,0]){
    const object=new ctxThree.Mesh(trackGeometry(geometry),mat);
    object.position.set(position[0],position[1],position[2]);
    object.rotation.set(rotation[0],rotation[1],rotation[2]);
    object.castShadow=true;object.receiveShadow=true;object.userData.partId=part;
    parent.add(object);pickables.push(object);return object;
  }
  function box(part,parent,size,position,mat,rotationX=0){
    return mesh(part,parent,new ctxThree.BoxGeometry(size[0],size[1],size[2]),mat,position,[rotationX,0,0]);
  }
  function cylinderX(part,parent,radius,length,position,mat,segments=32){
    return mesh(part,parent,new ctxThree.CylinderGeometry(radius,radius,length,segments,1,false),mat,position,[0,0,Math.PI/2]);
  }
  function cylinderY(part,parent,radius,length,position,mat,segments=24){
    return mesh(part,parent,new ctxThree.CylinderGeometry(radius,radius,length,segments,1,false),mat,position);
  }
  function tubeXGeometry(outer,inner,length,segments=48){
    const positions=[],indices=[],half=length/2;
    const point=(x,r,a)=>[x,r*Math.sin(a),r*Math.cos(a)];
    const quad=(a,b,c,d)=>{
      const start=positions.length/3;positions.push(...a,...b,...c,...d);
      indices.push(start,start+1,start+2,start,start+2,start+3);
    };
    for(let i=0;i<segments;i++){
      const a0=i/segments*Math.PI*2,a1=(i+1)/segments*Math.PI*2;
      quad(point(-half,outer,a0),point(half,outer,a0),point(half,outer,a1),point(-half,outer,a1));
      quad(point(-half,inner,a0),point(-half,inner,a1),point(half,inner,a1),point(half,inner,a0));
      quad(point(-half,outer,a0),point(-half,outer,a1),point(-half,inner,a1),point(-half,inner,a0));
      quad(point(half,outer,a0),point(half,inner,a0),point(half,inner,a1),point(half,outer,a1));
    }
    const geometry=new ctxThree.BufferGeometry();
    geometry.setAttribute('position',new ctxThree.Float32BufferAttribute(positions,3));
    geometry.setIndex(indices);geometry.computeVertexNormals();geometry.computeBoundingSphere();
    return geometry;
  }
  function perforatedDiscGeometry(radius,thickness,holeCount=16,holeRadius=.07,holeCircle=.82){
    const shape=new ctxThree.Shape();shape.absarc(0,0,radius,0,Math.PI*2,false);
    for(let i=0;i<holeCount;i++){
      const angle=i/holeCount*Math.PI*2,path=new ctxThree.Path();
      path.absarc(Math.cos(angle)*holeCircle,Math.sin(angle)*holeCircle,holeRadius,0,Math.PI*2,true);
      shape.holes.push(path);
    }
    const geometry=new ctxThree.ExtrudeGeometry(shape,{depth:thickness,steps:1,bevelEnabled:false,curveSegments:24});
    geometry.translate(0,0,-thickness/2);return geometry;
  }
  function ringX(part,parent,outer,inner,length,position,mat,segments=48){
    return mesh(part,parent,tubeXGeometry(outer,inner,length,segments),mat,position);
  }
  function torusX(part,parent,radius,tube,position,mat,segments=48){
    return mesh(part,parent,new ctxThree.TorusGeometry(radius,tube,12,segments),mat,position,[0,Math.PI/2,0]);
  }
  function torusY(part,parent,radius,tube,position,mat,segments=32){
    return mesh(part,parent,new ctxThree.TorusGeometry(radius,tube,10,segments),mat,position,[Math.PI/2,0,0]);
  }
  function tubePath(part,parent,points,radius,mat,segments=48,radialSegments=8,closed=false){
    const curve=new ctxThree.CatmullRomCurve3(points.map(p=>vec(p[0],p[1],p[2])),closed,'centripetal');
    return mesh(part,parent,new ctxThree.TubeGeometry(curve,segments,radius,radialSegments,closed),mat);
  }
  function radialPoint(radius,angle){return {y:Math.cos(angle)*radius,z:Math.sin(angle)*radius};}
  function createPartAssembly(part,parent,home=[0,0,0],explode=[0,0,0]){
    const group=new ctxThree.Group();
    group.position.set(home[0],home[1],home[2]);
    group.userData.partId=part;
    group.userData.home=vec(...home);
    group.userData.explode=vec(...explode);
    parent.add(group);
    movableGroups.push(group);
    if(!partGroups[part])partGroups[part]=[];
    partGroups[part].push(group);
    return group;
  }
  function anchor(part,parent,position){
    const point=new ctxThree.Object3D();point.position.set(position[0],position[1],position[2]);
    point.name=`${part}-hotspot-anchor`;parent.add(point);if(!anchors[part])anchors[part]=point;return point;
  }
  function makeShapeBlade(theta){
    const shape=new ctxThree.Shape();
    const p=(r,a)=>[r*Math.cos(a),r*Math.sin(a)];
    const a=p(.27,theta),b=p(.94,theta+.28),c=p(.91,theta+.56),d=p(.36,theta+.72),e=p(.30,theta+.37);
    shape.moveTo(a[0],a[1]);shape.bezierCurveTo(a[0]+.11,a[1]+.04,b[0]-.07,b[1]-.03,b[0],b[1]);
    shape.lineTo(c[0],c[1]);shape.bezierCurveTo(c[0]-.08,c[1]+.04,d[0]+.05,d[1]-.02,d[0],d[1]);
    shape.lineTo(e[0],e[1]);shape.closePath();
    const geometry=new ctxThree.ExtrudeGeometry(shape,{depth:.10,steps:1,bevelEnabled:true,bevelSegments:1,bevelSize:.014,bevelThickness:.012});
    geometry.translate(0,0,-.05);return geometry;
  }

  function buildMotor(){
    const T=ctxThree;
    scene=new T.Scene();scene.background=new T.Color('#111719');scene.fog=new T.Fog('#111719',17,38);
    scene.add(new T.HemisphereLight(0xeaf4ff,0x28363a,1.7));
    const keyLight=new T.DirectionalLight(0xfff0d7,2.35);keyLight.position.set(-5,8,7);keyLight.castShadow=true;
    keyLight.shadow.mapSize.set(1024,1024);keyLight.shadow.camera.left=-8;keyLight.shadow.camera.right=8;keyLight.shadow.camera.top=7;keyLight.shadow.camera.bottom=-7;keyLight.shadow.bias=-.0005;scene.add(keyLight);
    const rimLight=new T.DirectionalLight(0xa8d0ed,1.35);rimLight.position.set(5,4,-7);scene.add(rimLight);
    const fillLight=new T.DirectionalLight(0xffba83,.6);fillLight.position.set(1,-1,6);scene.add(fillLight);
    const ground=mesh('frame',scene,new T.PlaneGeometry(80,80),new T.MeshStandardMaterial({color:'#171e20',roughness:.92,metalness:.04}),[0,-1.97,0],[-Math.PI/2,0,0]);
    ground.receiveShadow=true;ground.castShadow=false;ground.userData.partId='';
    const grid=new T.GridHelper(24,24,0x253538,0x1c292b);grid.position.y=-1.958;
    if(Array.isArray(grid.material)){grid.material.forEach(m=>{m.transparent=true;m.opacity=.2;});}else{grid.material.transparent=true;grid.material.opacity=.2;}
    scene.add(grid);
    const shadow=new T.Mesh(new T.CircleGeometry(3.6,48),new T.MeshBasicMaterial({color:0x050809,transparent:true,opacity:.42,depthWrite:false}));
    shadow.rotation.x=-Math.PI/2;shadow.scale.set(1.45,.58,1);shadow.position.set(0,-1.952,0);shadow.renderOrder=1;scene.add(shadow);trackGeometry(shadow.geometry);

    const camera=new T.PerspectiveCamera(36,1,.1,100);camera.position.set(8,5,10);camera.lookAt(0,.18,0);
    const root=new T.Group();scene.add(root);
    spinAssembly=new T.Group();root.add(spinAssembly);

    const frameMat=material('frame','#526f7b',.38,.68);
    const frameLight=material('frame','#78919a',.36,.63);
    const frameDark=material('frame','#344f59',.48,.58);
    const coreMat=material('stator','#aab4b1',.32,.82);
    const coreDark=material('stator','#7c8987',.4,.78);
    const copper=material('windings','#c77748',.29,.72,{emissive:0x210d04,emissiveIntensity:.12});
    const copperBright=material('windings','#df965d',.28,.68);
    const rotorMat=material('rotor','#68767a',.34,.85);
    const rotorLam=material('rotor','#9ca8a7',.3,.86);
    const cageMat=material('cage','#bd8056',.27,.8);
    const cageAlt=material('cage','#d29a69',.3,.73);
    const shaftMat=material('shaft','#c3d0d0',.22,.9);
    const shaftDark=material('shaft','#899a9e',.3,.82);
    const keyMat=material('key','#e4b964',.26,.78);
    const bearingMat=material('bearings','#c6d0d0',.22,.9);
    const bearingDark=material('bearings','#627176',.33,.84);
    const shieldMat=material('endshield','#647f89',.35,.72);
    const shieldLight=material('endshield','#879ba0',.31,.78);
    const fanMat=material('fan','#3f545b',.34,.65);
    const fanLight=material('fan','#71848a',.34,.72);
    const guardMat=material('fanCover','#526f7b',.38,.68);
    const terminalMat=material('terminal','#355662',.43,.53);
    const terminalLight=material('terminal','#536f78',.38,.58);
    const terminalDark=material('terminal','#182d33',.5,.43);
    const brass=material('terminal','#d3a35e',.26,.77);
    const boltMat=material('fasteners','#abb9ba',.24,.88);
    const boltDark=material('fasteners','#697b80',.31,.82);

    // Motorhuis: gegoten geribde behuizing, montagevoeten en randflenzen.
    const frame=createPartAssembly('frame',root,[0,0,0],[-3.15,0,0]);
    ringX('frame',frame,1.76,1.48,3.42,[0,0,0],frameMat,64);
    ringX('frame',frame,1.78,1.45,.16,[-1.62,0,0],frameLight,64);
    ringX('frame',frame,1.78,1.45,.16,[1.62,0,0],frameLight,64);
    for(let i=0;i<28;i++){
      const a=i/28*Math.PI*2,p=radialPoint(1.76,a);
      box('frame',frame,[2.82,.11,.105],[0,p.y,p.z],i%4===0?frameLight:frameDark,a);
    }
    for(const z of [-.62,.62]){
      box('frame',frame,[2.85,.18,.42],[0,-1.69,z],frameMat);
      for(const x of [-1.05,1.05]){
        box('frame',frame,[.74,.24,.4],[x,-1.78,z],frameLight);
        const slot=new T.Mesh(new T.CylinderGeometry(.105,.105,.04,20),terminalDark);
        slot.rotation.x=Math.PI/2;slot.position.set(x,-1.65,z);slot.userData.partId='frame';frame.add(slot);pickables.push(slot);trackGeometry(slot.geometry);
      }
    }
    box('frame',frame,[2.55,.12,.15],[0,-1.62,0],frameDark);

    // Klein identificatieplaatje op de zichtbare voorzijde van het motorhuis.
    const plateBacking=material('frame','#aeb9b8',.38,.65),plateFace=material('frame','#e7ece8',.42,.28);
    const plateInk=material('frame','#233e47',.58,.18),plateScrew=material('frame','#77888a',.28,.82);
    const plateX=-.48,plateY=.34,plateZ=1.75;
    box('frame',frame,[.82,.44,.055],[plateX,plateY,plateZ],plateBacking);
    box('frame',frame,[.76,.38,.012],[plateX,plateY,plateZ+.034],plateFace);
    let plateTexture=null;
    try{
      const plateCanvas=document.createElement('canvas');plateCanvas.width=512;plateCanvas.height=256;
      const paint=plateCanvas.getContext&&plateCanvas.getContext('2d');
      if(paint){
        paint.fillStyle='#e7ece8';paint.fillRect(0,0,512,256);
        paint.strokeStyle='#60777d';paint.lineWidth=7;paint.strokeRect(5,5,502,246);
        paint.fillStyle='#203e48';paint.font='bold 36px Arial';paint.fillText('TSM · MOTOR',22,58);
        paint.font='bold 31px Arial';paint.fillText('3~  ·  50 Hz  ·  4P',22,126);
        paint.font='bold 24px Arial';paint.fillText('KOOIANKER · MODEL',22,191);
        paint.fillStyle='#809194';paint.fillRect(22,213,180,6);paint.fillRect(212,213,95,6);paint.fillRect(317,213,145,6);
        plateTexture=new T.CanvasTexture(plateCanvas);plateTexture.colorSpace=T.SRGBColorSpace;trackedTextures.add(plateTexture);
      }
    }catch(_){plateTexture=null;}
    if(plateTexture){
      const plateMat=material('frame','#ffffff',.42,.24,{map:plateTexture});
      mesh('frame',frame,new T.PlaneGeometry(.76,.38),plateMat,[plateX,plateY,plateZ+.043]);
    }else{
      box('frame',frame,[.30,.026,.012],[plateX-.12,plateY+.095,plateZ+.043],plateInk);
      box('frame',frame,[.46,.019,.012],[plateX+.09,plateY+.015,plateZ+.043],plateInk);
      box('frame',frame,[.37,.019,.012],[plateX-.015,plateY-.075,plateZ+.043],plateInk);
    }
    for(const dx of [-.34,.34])for(const dy of [-.16,.16]){
      mesh('frame',frame,new T.CylinderGeometry(.024,.024,.016,16),plateScrew,[plateX+dx,plateY+dy,plateZ+.048],[Math.PI/2,0,0]);
    }
    anchor('frame',frame,[plateX,plateY+.34,plateZ+.06]);

    // Gelamelleerd statorpakket met zichtbare tandsegmenten rond de luchtspleet.
    const stator=createPartAssembly('stator',root,[0,0,0],[-.75,0,0]);
    for(let i=0;i<22;i++){
      const x=-1.13+i*(2.26/21);
      ringX('stator',stator,1.48,1.07,.055,[x,0,0],i%4===0?coreDark:coreMat,56);
    }
    for(let i=0;i<30;i++){
      const a=i/30*Math.PI*2,p=radialPoint(1.095,a);
      box('stator',stator,[2.16,.135,.092],[0,p.y,p.z],i%3===0?coreDark:coreMat,a);
    }
    anchor('stator',stator,[0,1.36,.20]);

    // Koperkleurige spoelzijden en gebogen koppen: afzonderlijke windingen rond de statorslots.
    const winding=createPartAssembly('windings',root,[0,0,0],[-1.15,.32,0]);
    const coilRadius=1.115, slots=24;
    for(let i=0;i<slots;i++){
      const a=i/slots*Math.PI*2,p=radialPoint(coilRadius,a);
      cylinderX('windings',winding,.052,2.05,[0,p.y,p.z],i%3===0?copperBright:copper,14);
    }
    for(let i=0;i<12;i++){
      const a0=i/12*Math.PI*2,a1=a0+Math.PI/12,am=(a0+a1)/2;
      for(const side of [-1,1]){
        const xEnd=side*1.04,bulge=side*1.18;
        const p0=radialPoint(coilRadius,a0),p1=radialPoint(coilRadius+.13,am),p2=radialPoint(coilRadius,a1);
        tubePath('windings',winding,[
          [xEnd,p0.y,p0.z],[bulge,p1.y,p1.z],[xEnd,p2.y,p2.z]
        ],.052,i%3===0?copperBright:copper,22,8,false);
      }
    }
    anchor('windings',winding,[0,1.12,.38]);

    // Rotorlamellen en kooi: de staven en beide kortsluitringen zijn aparte zichtbare meshes.
    const rotor=createPartAssembly('rotor',spinAssembly,[0,0,0],[0,0,0]);
    cylinderX('rotor',rotor,.84,1.82,[0,0,0],rotorMat,56);
    for(let i=0;i<18;i++){
      const x=-.86+i*(1.72/17);
      ringX('rotor',rotor,.875,.28,.025,[x,0,0],i%3===0?rotorLam:rotorMat,48);
    }
    anchor('rotor',rotor,[0,.88,.18]);

    const cage=createPartAssembly('cage',spinAssembly,[0,0,0],[0,0,0]);
    torusX('cage',cage,.852,.062,[-.91,0,0],cageAlt,48);
    torusX('cage',cage,.852,.062,[.91,0,0],cageAlt,48);
    for(let i=0;i<28;i++){
      const base=i/28*Math.PI*2,points=[];
      for(let j=0;j<=3;j++){
        const u=j/3,x=-.91+u*1.82,a=base+.085*u,p=radialPoint(.852,a);
        points.push([x,p.y,p.z]);
      }
      tubePath('cage',cage,points,.035,i%4===0?cageAlt:cageMat,18,7,false);
    }
    anchor('cage',cage,[0,.60,.72]);

    // Eén doorlopende, gecentreerde as steekt links door het gesloten schild uit en eindigt rechts ín de ventilatorhub.
    const shaft=createPartAssembly('shaft',spinAssembly,[0,0,0],[0,0,0]);
    cylinderX('shaft',shaft,.145,4.88,[-.21,0,0],shaftMat,40); // van x=-2,65 tot x=2,23: links iets verder uitstekend, rechts nog steeds in de ventilatorhub
    cylinderX('shaft',shaft,.19,.20,[-1.61,0,0],shaftDark,32); // korte lagerzitting
    anchor('shaft',shaft,[1.55,.18,.08]);

    // Slechts één spie: op het uitstekende aseinde aan de zijde van het gesloten lagerschild, tegenover de ventilator.
    const key=createPartAssembly('key',spinAssembly,[0,0,0],[-.45,.40,-.15]);
    box('key',key,[.43,.075,.09],[-2.35,.156,0],keyMat);
    anchor('key',key,[-2.35,.28,-.02]);

    // Twee lagers: binnenring, buitenring en rollichamen zijn afzonderlijk herkenbaar.
    for(const side of [-1,1]){
      const bearing=createPartAssembly('bearings',root,[side*1.49,0,0],[side*3.70,.18,0]);
      torusX('bearings',bearing,.425,.075,[0,0,0],bearingDark,48);
      torusX('bearings',bearing,.275,.052,[side*.025,0,0],bearingMat,48);
      for(let i=0;i<12;i++){
        const a=i/12*Math.PI*2,p=radialPoint(.35,a);
        cylinderX('bearings',bearing,.056,.17,[0,p.y,p.z],i%3===0?bearingMat:bearingDark,12);
      }
      if(side>0)anchor('bearings',bearing,[0,.54,.08]);
    }

    // Eén gesloten schild met centrale asboring; aan de ventilatorzijde blijft het schild opengewerkt.
    for(const side of [-1,1]){
      const shield=createPartAssembly('endshield',root,[side*1.77,0,0],[side*4.40,.18,0]);
      if(side<0){
        ringX('endshield',shield,1.58,.20,.18,[0,0,0],shieldMat,56); // gesloten eindplaat, alleen de centrale boring blijft open
        ringX('endshield',shield,.57,.18,.30,[-.02,0,0],shieldLight,48);
        torusX('endshield',shield,.58,.035,[-.17,0,0],shieldLight,48);
        anchor('endshield',shield,[0,1.39,.20]);
      }else{
        ringX('endshield',shield,1.58,1.25,.18,[0,0,0],shieldMat,56);
        ringX('endshield',shield,.59,.25,.30,[side*.02,0,0],shieldLight,48);
        torusX('endshield',shield,.60,.035,[side*.13,0,0],shieldLight,48);
        for(let i=0;i<8;i++){
          const a=i/8*Math.PI*2,p=radialPoint(.90,a);
          box('endshield',shield,[.15,.79,.16],[0,p.y,p.z],i%2===0?shieldLight:shieldMat,a);
        }
      }
    }

    // Ventilator: zeven gebogen schoepen, centrale naaf en een montageflens.
    const fan=createPartAssembly('fan',spinAssembly,[2.12,0,0],[4.25,0,0]);
    cylinderX('fan',fan,.36,.34,[0,0,0],fanMat,40);
    ringX('fan',fan,.40,.18,.10,[.10,0,0],fanLight,40);
    torusX('fan',fan,.35,.035,[.18,0,0],fanLight,40);
    for(let i=0;i<7;i++){
      const blade=mesh('fan',fan,trackGeometry(makeShapeBlade(i/7*Math.PI*2)),i%2===0?fanLight:fanMat,[0,0,0],[0,Math.PI/2,0]);
      blade.castShadow=true;
    }
    anchor('fan',fan,[0,.90,.12]);

    // Gesloten blauwe ventilatorkap met kleine perforaties uitsluitend in het ronde eindvlak.
    const fanCover=createPartAssembly('fanCover',root,[2.12,0,0],[5.35,0,0]);
    const guardRim=material('fanCover','#78919a',.34,.68);
    ringX('fanCover',fanCover,1.12,1.02,.88,[0,0,0],guardMat,64); // gesloten mantel zonder perforaties rondom
    torusX('fanCover',fanCover,1.12,.045,[-.40,0,0],guardRim,56);
    torusX('fanCover',fanCover,1.12,.045,[.40,0,0],guardRim,56);
    mesh('fanCover',fanCover,perforatedDiscGeometry(1.12,.12,16,.07,.82),guardMat,[.40,0,0],[0,Math.PI/2,0]); // perforaties uitsluitend in de ronde buitenzijde
    anchor('fanCover',fanCover,[0,1.18,0]);

    // Klemmenkast: zes aansluitingen in twee rijen; drie bruglatjes vormen de driehoekschakeling.
    const terminal=createPartAssembly('terminal',root,[0,0,0],[-3.15,0,0]);
    box('terminal',terminal,[1.04,.12,.90],[-.18,1.77,0],terminalMat);
    box('terminal',terminal,[.10,.43,.86],[-.65,2.04,0],terminalLight);
    box('terminal',terminal,[.10,.43,.86],[.29,2.04,0],terminalLight);
    box('terminal',terminal,[.84,.43,.10],[-.18,2.04,-.38],terminalLight);
    box('terminal',terminal,[.84,.43,.10],[-.18,2.04,.38],terminalLight);
    box('terminal',terminal,[.80,.025,.66],[-.18,1.85,0],terminalDark);
    const terminalColumns=[-.42,-.18,.06],terminalRows=[-.18,.18];
    for(const z of terminalRows)for(const x of terminalColumns){
      box('terminal',terminal,[.16,.14,.14],[x,1.95,z],terminalLight);
      cylinderY('terminal',terminal,.062,.045,[x,2.055,z],brass,16);
      cylinderY('terminal',terminal,.023,.14,[x,2.12,z],brass,12);
      cylinderY('terminal',terminal,.043,.035,[x,2.19,z],brass,16);
    }
    // In de standaard volgorde U1/V1/W1 boven W2/U2/V2 verbinden verticale bruglatjes U1-W2, V1-U2 en W1-V2.
    for(const x of terminalColumns){
      box('terminal',terminal,[.10,.035,.38],[x,2.205,0],brass);
      cylinderY('terminal',terminal,.022,.018,[x,2.232,-.16],terminalLight,12);
      cylinderY('terminal',terminal,.022,.018,[x,2.232,.16],terminalLight,12);
    }
    cylinderY('terminal',terminal,.15,.20,[.42,2.02,.17],terminalMat,24);
    torusY('terminal',terminal,.12,.022,[.42,2.125,.17],terminalLight,24);
    const terminalLid=createPartAssembly('terminal',root,[0,0,0],[-3.15,1.20,0]);
    box('terminal',terminalLid,[1.12,.11,.96],[-.18,2.30,0],terminalMat);
    box('terminal',terminalLid,[.96,.045,.80],[-.18,2.375,0],terminalLight);
    anchor('terminal',terminalLid,[-.18,2.50,.34]);

    // Bouten op beide schilden, klemmenkastdeksel en voeten: echte losse meshes in de assemblage.
    function addShieldBolt(side,angle){
      const p=radialPoint(1.43,angle),home=[side*1.90,p.y,p.z],explode=[side*4.20,p.y*.18,p.z*.18];
      const bolt=createPartAssembly('fasteners',root,home,explode);
      cylinderX('fasteners',bolt,.064,.09,[0,0,0],boltMat,12);
      torusX('fasteners',bolt,.085,.018,[-side*.052,0,0],boltDark,20);
      return bolt;
    }
    for(const side of [-1,1])for(let i=0;i<8;i++){
      const bolt=addShieldBolt(side,i/8*Math.PI*2);
      if(side>0&&i===1)anchor('fasteners',bolt,[0,.10,.10]);
    }
    for(const x of [-.60,.24])for(const z of [-.31,.31]){
      const bolt=createPartAssembly('fasteners',root,[x,2.40,z],[-3.15,.58,0]);
      cylinderY('fasteners',bolt,.045,.075,[0,0,0],boltMat,12);
      box('fasteners',bolt,[.055,.02,.018],[0,.047,0],boltDark);
    }
    for(const x of [-1.05,1.05])for(const z of [-.62,.62]){
      const bolt=createPartAssembly('fasteners',root,[x,-1.62,z],[-3.15,-.24,z*.2]);
      cylinderY('fasteners',bolt,.072,.09,[0,0,0],boltMat,12);
    }

    // Indicatief snijvlak; de semi-transparante plaat verplaatst met de bestaande snijschuif.
    cutIndicator=new T.Group();
    const cutFace=new T.Mesh(new T.PlaneGeometry(3.75,3.75),new T.MeshBasicMaterial({color:0xf2ba6c,transparent:true,opacity:.055,side:T.DoubleSide,depthWrite:false}));
    cutFace.rotation.y=Math.PI/2;cutIndicator.add(cutFace);trackGeometry(cutFace.geometry);
    const edge=new T.LineSegments(new T.EdgesGeometry(new T.PlaneGeometry(3.75,3.75)),new T.LineBasicMaterial({color:0xf2ba6c,transparent:true,opacity:.65}));
    edge.rotation.y=Math.PI/2;cutIndicator.add(edge);trackGeometry(edge.geometry);scene.add(cutIndicator);
    raycaster=new T.Raycaster();pointerNdc=new T.Vector2();
    return camera;
  }

  function makeHotspots(){
    if(!stage||!document.createElement)return;
    hotspotLayer=document.createElement('div');hotspotLayer.className='m31-atlas-hotspots';
    hotspotLayer.setAttribute('aria-label','Genummerde motoronderdelen');
    stage.appendChild(hotspotLayer);
    hotspotButtons={};
    PART_ORDER.forEach((id,index)=>{
      const button=document.createElement('button');button.type='button';button.className='m31-atlas-hotspot';
      button.textContent=String(index+1);button.dataset.partId=id;button.title=`${index+1}. ${PART_NAMES[id]}`;
      button.setAttribute('aria-label',`${index+1}. ${PART_NAMES[id]}`);button.setAttribute('aria-pressed','false');
      button.addEventListener('click',()=>selectPart(id));hotspotLayer.appendChild(button);hotspotButtons[id]=button;
    });
  }
  function isPartVisible(id){
    if(!partGroups[id])return false;
    if(state.mode!=='build')return true;
    return state.step>=PART_START_STEP[id];
  }
  function updatePartVisibility(){
    Object.entries(partGroups).forEach(([id,groups])=>groups.forEach(group=>{group.visible=isPartVisible(id);}));
    if(cutIndicator)cutIndicator.visible=state.mode==='cross';
  }
  function updateExplode(){
    const amount=state.mode==='explode'?state.explode/100:0;
    // Signed axial offsets spread the left-hand assemblies left and the right-hand assemblies right.
    movableGroups.forEach(group=>group.position.copy(group.userData.home).addScaledVector(group.userData.explode,amount));
    if(cutIndicator)cutIndicator.position.x=-1.55+(state.cut/100)*3.1;
  }
  function updateMaterials(){
    const opacities={};
    if(state.xray){Object.assign(opacities,{frame:.13,stator:.32,windings:.78,rotor:.78,cage:.94,shaft:1,key:1,bearings:.85,endshield:.24,fan:.72,fanCover:.18,terminal:.38,fasteners:1});}
    if(state.mode==='cross'&&!state.xray){Object.assign(opacities,{frame:.22,stator:.92,windings:1,rotor:1,cage:1,shaft:1,key:1,bearings:.92,endshield:.52,fan:.7,fanCover:.18,terminal:1,fasteners:1});}
    PART_ORDER.forEach(id=>{
      const alpha=opacities[id]===undefined?1:opacities[id];
      (materialsByPart[id]||[]).forEach(mat=>{mat.transparent=alpha<1;mat.opacity=alpha;mat.depthWrite=alpha>.72;mat.needsUpdate=true;});
    });
  }
  function updateSelection(){
    PART_ORDER.forEach(id=>{
      const active=state.selected===id;
      (materialsByPart[id]||[]).forEach(mat=>{
        if(mat.emissive){mat.emissive.setHex(active?0x4a2d10:0x000000);mat.emissiveIntensity=active?.34:0;}
      });
      const button=hotspotButtons[id];
      if(button){button.setAttribute('aria-pressed',String(active));button.classList.toggle('is-selected',active);}
    });
  }
  function cameraDistance(){
    const aspect=Math.max(.35,width/Math.max(1,height));
    const explosion=state.mode==='explode'?state.explode/100:0;
    const fov=36*RAD,halfHeight=Math.tan(fov/2);
    const spanX=6.20+8.00*explosion,spanY=4.80+1.45*explosion;
    const fit=Math.max(spanX/(2*halfHeight*aspect),spanY/(2*halfHeight),7.5)*1.12;
    return fit/state.zoom;
  }
  function updateCamera(){
    if(!camera||!width||!height)return;
    const yaw=state.yaw*RAD,pitch=state.pitch*RAD,distance=cameraDistance();
    camera.aspect=width/height;camera.fov=36;camera.position.set(distance*Math.cos(pitch)*Math.sin(yaw),.18+distance*Math.sin(pitch),distance*Math.cos(pitch)*Math.cos(yaw));
    camera.lookAt(0,.18,0);camera.updateProjectionMatrix();camera.updateMatrixWorld(true);
  }
  function layoutHotspots(){
    if(!hotspotLayer||!canvas||!camera||!state)return;
    const canvasRect=canvas.getBoundingClientRect(),stageRect=stage.getBoundingClientRect();
    const cssWidth=canvas.clientWidth||canvasRect.width,cssHeight=canvas.clientHeight||canvasRect.height;
    const scrollLeft=stage.scrollLeft||0,scrollTop=stage.scrollTop||0;
    hotspotLayer.style.width=`${cssWidth}px`;hotspotLayer.style.height=`${cssHeight}px`;
    PART_ORDER.forEach(id=>{
      const button=hotspotButtons[id],point=anchors[id];
      if(!button)return;
      if(!state.labels||!isPartVisible(id)||!point){button.hidden=true;return;}
      const projected=point.getWorldPosition(vec()).project(camera);
      const x=(projected.x*.5+.5)*width,y=(-projected.y*.5+.5)*height;
      const visible=projected.z>-1&&projected.z<1&&x>-8&&x<width+8&&y>-8&&y<height+8;
      button.hidden=!visible;
      if(!visible)return;
      const left=canvasRect.left-stageRect.left+scrollLeft+x;
      const top=canvasRect.top-stageRect.top+scrollTop+y;
      button.style.left=`${left}px`;button.style.top=`${top}px`;
    });
  }
  function render(){
    if(!renderer||!scene||!camera||!canvas||disposed)return;
    updateCamera();scene.updateMatrixWorld(true);renderer.render(scene,camera);layoutHotspots();
  }
  function resize(){
    if(!canvas||!renderer||disposed)return;
    const rect=canvas.getBoundingClientRect();
    width=canvas.clientWidth||rect.width;height=canvas.clientHeight||rect.height;
    if(width<10||height<10){const parent=canvas.parentElement;const box=parent&&parent.getBoundingClientRect?parent.getBoundingClientRect():rect;width=Math.max(10,box.width);height=Math.max(10,box.height);}
    pixelRatio=Math.min(2,window.devicePixelRatio||1);renderer.setPixelRatio(pixelRatio);renderer.setSize(width,height,false);
    if(camera){camera.aspect=width/height;camera.updateProjectionMatrix();}
    render();
  }
  function selectPart(id){
    if(!PART_ORDER.includes(id))return;
    state.selected=id;updateSelection();render();
    if(typeof callbacks.onSelect==='function')callbacks.onSelect(id);
  }
  function findPart(event){
    if(!renderer||!raycaster||!pointerNdc||!camera)return null;
    const rect=canvas.getBoundingClientRect();
    pointerNdc.set(((event.clientX-rect.left)/rect.width)*2-1,-((event.clientY-rect.top)/rect.height)*2+1);
    camera.updateMatrixWorld(true);scene.updateMatrixWorld(true);raycaster.setFromCamera(pointerNdc,camera);
    const hits=raycaster.intersectObjects(pickables.filter(object=>object.visible&&PART_ORDER.includes(object.userData.partId)&&isPartVisible(object.userData.partId)),false);
    return hits.length?hits[0].object.userData.partId:null;
  }
  function onPointerDown(event){
    if(event.button!==undefined&&event.button!==0)return;
    drag={id:event.pointerId,x:event.clientX,y:event.clientY,lastX:event.clientX,lastY:event.clientY,moved:0};
    canvas.classList.add('is-dragging');try{canvas.setPointerCapture(event.pointerId);}catch(_){}
  }
  function onPointerMove(event){
    if(!drag||drag.id!==event.pointerId)return;
    const dx=event.clientX-drag.lastX,dy=event.clientY-drag.lastY;
    drag.moved+=Math.abs(dx)+Math.abs(dy);drag.lastX=event.clientX;drag.lastY=event.clientY;
    if(drag.moved>2){state.yaw=(state.yaw-dx*.42+360)%360;state.pitch=clamp(state.pitch+dy*.32,5,68);render();
      if(typeof callbacks.onChange==='function')callbacks.onChange({workshopYaw:state.yaw,workshopPitch:state.pitch});}
  }
  function onPointerUp(event){
    if(!drag||drag.id!==event.pointerId)return;
    const moved=drag.moved;drag=null;canvas.classList.remove('is-dragging');
    if(moved<7){const part=findPart(event);if(part)selectPart(part);}
  }
  function onWheel(event){
    event.preventDefault();state.zoom=clamp(state.zoom+(event.deltaY<0?.07:-.07),.65,1.55);render();
    if(typeof callbacks.onChange==='function')callbacks.onChange({workshopZoom:state.zoom});
  }
  function onContextMenu(event){event.preventDefault();}
  const handlers={pointerdown:onPointerDown,pointermove:onPointerMove,pointerup:onPointerUp,pointercancel:onPointerUp,wheel:onWheel,contextmenu:onContextMenu};
  function syncAnimation(){
    if(state&&state.running&&state.speed>0){if(!frameId){lastFrame=0;frameId=requestAnimationFrame(tick);}}
    else if(frameId){cancelAnimationFrame(frameId);frameId=0;lastFrame=0;}
  }
  function tick(now){
    if(disposed||!canvas||!state||!state.running||state.speed<=0){frameId=0;lastFrame=0;return;}
    if(!lastFrame)lastFrame=now;
    const dt=Math.min(.06,(now-lastFrame)/1000);lastFrame=now;
    state.rotorAngle=(state.rotorAngle+dt*state.speed*5.4)%360;
    if(spinAssembly)spinAssembly.rotation.x=state.rotorAngle*RAD;
    render();frameId=requestAnimationFrame(tick);
  }
  function update(next={}){
    if(!canvas||!state)return;
    Object.assign(state,next);state=normalize(state);
    if(spinAssembly)spinAssembly.rotation.x=state.rotorAngle*RAD;
    updateExplode();updatePartVisibility();updateMaterials();updateSelection();render();syncAnimation();
  }
  function mount(target,initial={},handlersFromPage={}){
    unmount();canvas=target;stage=canvas&&canvas.parentElement?canvas.parentElement:null;
    if(!canvas||!stage||!window.THREE||!window.THREE.WebGLRenderer)return false;
    try{
      ctxThree=window.THREE;state=normalize(initial);callbacks={onSelect:handlersFromPage.onSelect||(()=>{}),onChange:handlersFromPage.onChange||(()=>{})};
      renderer=new ctxThree.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'});
      renderer.setPixelRatio(Math.min(2,window.devicePixelRatio||1));
      renderer.outputColorSpace=ctxThree.SRGBColorSpace;renderer.toneMapping=ctxThree.ACESFilmicToneMapping;renderer.toneMappingExposure=1.08;
      renderer.shadowMap.enabled=true;renderer.shadowMap.type=ctxThree.PCFSoftShadowMap;
      camera=buildMotor();disposed=false;
      makeHotspots();
      Object.entries(handlers).forEach(([type,fn])=>canvas.addEventListener(type,fn,type==='wheel'?{passive:false}:false));
      if(window.ResizeObserver){resizeObserver=new ResizeObserver(resize);resizeObserver.observe(stage);}else window.addEventListener('resize',resize);
      try{if(window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches){state.running=false;if(callbacks.onChange)callbacks.onChange({workshopRunning:false});}}catch(_){}
      spinAssembly.rotation.x=state.rotorAngle*RAD;updateExplode();updatePartVisibility();updateMaterials();updateSelection();resize();syncAnimation();return true;
    }catch(error){
      unmount();return false;
    }
  }
  function unmount(){
    if(frameId)cancelAnimationFrame(frameId);frameId=0;lastFrame=0;disposed=true;
    if(resizeObserver){resizeObserver.disconnect();resizeObserver=null;}else window.removeEventListener('resize',resize);
    if(canvas)Object.entries(handlers).forEach(([type,fn])=>canvas.removeEventListener(type,fn));
    if(canvas&&canvas.classList)canvas.classList.remove('is-dragging');
    if(hotspotLayer&&stage&&stage.removeChild){try{stage.removeChild(hotspotLayer);}catch(_){} }
    const sceneMaterials=new Set();
    if(scene){scene.traverse(object=>{
      if(object.geometry)object.geometry.dispose?.();
      if(object.material)(Array.isArray(object.material)?object.material:[object.material]).forEach(mat=>sceneMaterials.add(mat));
    });}
    geometries.forEach(geometry=>geometry.dispose?.());
    sceneMaterials.forEach(mat=>mat.dispose?.());
    trackedTextures.forEach(texture=>texture.dispose?.());
    if(renderer){renderer.dispose?.();}
    canvas=null;stage=null;ctxThree=null;renderer=null;scene=null;camera=null;state=null;spinAssembly=null;cutIndicator=null;hotspotLayer=null;
    raycaster=null;pointerNdc=null;pickables=[];anchors={};partGroups={};movableGroups=[];geometries=new Set();materialBank={};materialsByPart={};hotspotButtons={};trackedTextures=new Set();drag=null;callbacks={onSelect:()=>{},onChange:()=>{}};width=0;height=0;
  }
  window.M31MotorAtlas={mount,update,unmount};
})();
