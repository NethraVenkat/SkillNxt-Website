import {THREE,V,kit,group,material,mesh,box,cylinder,sphere,rod,ring,tube,label,bolts,materialObject,paper,bottle,can,arrowSign,marker,labelSheet,planter,student,stool,pavilion} from './objects';
import {sortingResult,widthResult} from '../learningLogic';
const ease=t=>{t=THREE.MathUtils.clamp(t,0,1);return t*t*(3-2*t);};
const themes=['Digital lab','Engineering','Presentation','Materials store','Innovation','Team learning'];
export function buildStudioModel(scene,kind,initial){
 const root=new THREE.Group();scene.add(root);const m=kit(),labels=[],pickables=[];let update=()=>{},tick=()=>false,duration=4.2,camera=[7,8,11],target=[0,.7,0];
 function retire(object){if(!object)return;root.remove(object);const retained=new Set(Object.values(m)),geometries=new Set(),owned=new Set();object.traverse(o=>{if(o.geometry)geometries.add(o.geometry);for(const mat of o.material?Array.isArray(o.material)?o.material:[o.material]:[])if(!retained.has(mat))owned.add(mat);});geometries.forEach(g=>g.dispose());owned.forEach(mat=>{for(const value of Object.values(mat))if(value?.isTexture)value.dispose();mat.dispose();});}
 function shadow(w=12,d=9){const ground=mesh(scene,new THREE.PlaneGeometry(w,d),new THREE.ShadowMaterial({opacity:.16}),[0,-.08,0],[-Math.PI/2,0,0]);ground.castShadow=false;}
 function foot(x,z){cylinder(root,.12,.15,.16,m.rubber,[x,.08,z]);}
 function tray(parent,x,z,color=m.teal,w=1.6,d=1.8){const g=group(parent,[x,0,z]);box(g,[w,.08,d],m.ink,[0,.04,0],.05);for(const dx of [-w/2,w/2])box(g,[.06,.45,d],color,[dx,.3,0],.03);for(const dz of [-d/2,d/2])box(g,[w,.45,.06],color,[0,.3,dz],.03);box(g,[w-.12,.02,d-.12],m.rubber,[0,.09,0],.02);return g;}
 function screen(parent,text,pos,w=1.6,h=.65){box(parent,[w+.12,h+.12,.1],m.ink,pos,.06);return label(parent,text,[pos[0],pos[1],pos[2]+.057],w,h,{size:40});}
 function path(parent,points,color=m.teal,width=.09){return tube(parent,points,width,color,40);}
 function ringFloor(parent,r1,r2,mat,pos){return mesh(parent,new THREE.RingGeometry(r1,r2,64),mat,pos,[-Math.PI/2,0,0]);}
 function miniBin(parent,x,z,color=m.teal){const g=group(parent,[x,0,z]);box(g,[.55,.58,.5],color,[0,.3,0],.06);box(g,[.58,.06,.53],m.ink,[0,.6,0],.04);box(g,[.15,.07,.16],m.rubber,[0,.637,0]);label(g,'↻',[0,.34,.26],.24,.22,{background:'#348c92',color:'#fff',size:70});return g;}
 if(kind==='sort'){
  camera=[7,5,16];shadow();
  // Painted metal housing, suspended rollers and guarded linear diverter lanes.
  box(root,[7.8,.54,1.72],m.ink,[0,.72,-1.4],.12);box(root,[7.7,.1,1.55],m.metal,[0,1.04,-1.4],.04);
  const rollers=[];for(let i=0;i<29;i++){const r=cylinder(root,.065,.065,1.38,m.metal,[-3.55+i*.254,1.13,-1.4],20);r.rotation.x=Math.PI/2;rollers.push(r);}for(const x of [-3.5,3.5])for(const z of [-1.95,-.85]){rod(root,[x,.75,z],[x,.18,z],.07,m.metal);foot(x,z);}
  for(const z of [-2.18,-.62])box(root,[7.6,.14,.08],m.teal,[0,1.18,z],.03);
  const input=tray(root,-3.55,-1.4,m.metal,.95,1.55);input.position.y=.95;
  for(const x of [-.9,.9])box(root,[.15,1.7,.15],m.white,[x,1.75,-2.08]);box(root,[2.06,.3,.32],m.teal,[0,2.56,-2.08],.08);const display=group(root,[0,0,0]);let displayMesh;
  box(root,[2,1.05,.025],m.glass,[0,1.9,-2.17],.04);box(root,[.1,.85,.1],m.metal,[-.94,1.77,-2.17]);box(root,[.1,.85,.1],m.metal,[.94,1.77,-2.17]);
  const gate=group(root,[0,1.23,-.7]);rod(gate,[0,0,0],[0,0,.75],.055,m.amber);cylinder(root,.16,.16,.16,m.ink,[0,1.2,-.7]);
  const xs=[-2.55,0,2.55],surfaces=[],destinations=[];
  xs.forEach((x,i)=>{const color=[m.violet,m.teal,m.amber][i],z=.8;box(root,[1.85,.18,2.65],m.ink,[x,.72,z],.08);box(root,[1.66,.05,2.58],m.rubber,[x,.83,z],.03);for(const side of [-1,1])box(root,[.055,.19,2.6],color,[x+side*.87,.95,z],.02);for(let n=0;n<11;n++)box(root,[1.62,.013,.018],m.metal,[x,.87,-.4+n*.23],.002);const compartment=tray(root,x,2.55,color,1.85,1.35);compartment.position.y=.1;label(root,['MATCH','OTHER','INSPECT'][i],[x,.42,3.245],1.45,.25,{background:['#7850bd','#348c92','#c69137'][i],color:'#fff'});surfaces.push(box(root,[1.5,.025,.2],color,[x,.9,1.35]));destinations.push(x);});
  // A short transfer carriage carries the material sideways at the checkpoint.
  const shuttle=group(root,[0,1.15,-1.4]);box(shuttle,[.9,.09,.9],m.white,[0,0,0]);for(const x of [-.4,.4])cylinder(shuttle,.06,.06,.03,m.rubber,[x,-.06,.28]);
  let object,name='',dest=0,rule='';update=s=>{if(s.item!==name){retire(object);object=materialObject(root,s.item||'Plastic',[0,0,0],m);name=s.item;}dest={matched:0,other:1,manual:2}[sortingResult(s.rule,s.item)];if(rule!==s.rule){rule=s.rule;displayMesh?.material.map?.dispose();if(displayMesh){display.remove(displayMesh);displayMesh.geometry.dispose();displayMesh.material.dispose();}displayMesh=label(display,'IF '+(s.rule||'Paper').toUpperCase(),[0,2.56,-1.91],1.8,.24,{background:'#183d45',color:'#c8f7df',size:42});}};
  labels.push(
 {text:'Input tray',point:V(-3.55,1.3,-1.4),edge:'top'},
 {text:'Conveyor belt',point:V(-1.7,1.18,-1.4),edge:'top'},
 {text:'Rule check',point:V(0,2.56,-2.08),edge:'top'},
 {text:'Sorting gate',point:V(0,1.25,-.7),position:[86,29]},
 {text:'Match',point:V(-2.55,.5,2.55),edge:'bottom'},
 {text:'No match',point:V(0,.5,2.55),edge:'bottom'},
 {text:'Manual check',point:V(2.55,.5,2.55),edge:'bottom'});
  const light=sphere(root,.055,material('#c7dfd4',{roughness:.3}),[.73,2.56,-1.89]);
  tick=({state,progress,dt})=>{const t=state.playing||state.done?progress:0,x=destinations[dest];if(t<.4){object.position.set(-3.55+ease(t/.4)*3.55,1.22,-1.4);shuttle.position.set(0,1.15,-1.4);object.rotation.y=0;}else if(t<.6){const q=ease((t-.4)/.2);shuttle.position.set(x*q,1.15,-1.4);object.position.set(x*q,1.22,-1.4);}else{const q=ease((t-.6)/.4);shuttle.position.set(x,1.15,-1.4+3.05*Math.min(q/.84,1));object.position.set(x,1.22-ease((q-.93)/.07)*1,-1.4+3.95*q);}
   gate.rotation.y=t>.38?THREE.MathUtils.damp(gate.rotation.y,(dest-1)*.75,12,dt):0;light.material.emissive.set(t>.37&&t<.65?['#56c9a3','#e4ad51','#d7879d'][dest]:'#000000');light.material.emissiveIntensity=.5;if(state.playing)rollers.forEach(r=>r.rotation.y-=dt*3);surfaces.forEach((s,i)=>s.material.emissive.set(state.done&&i===dest?'#263a44':'#000000'));return state.playing;};
 }else if(kind==='fit'){
  camera=[5.6,8.5,12.5];shadow(13,12);
  box(root,[10.1,.52,10.2],m.ink,[0,.45,0],.18);box(root,[9.8,.12,10],m.metal,[0,.77,0],.08);box(root,[7.9,.035,9.5],m.white,[0,.85,0],.04);bolts(root,9.8,10,.85,m.ink);for(const x of [-4.5,4.5])for(const z of [-4.5,4.5])foot(x,z);
  for(const z of [-.55,.55]){box(root,[9.3,.14,.16],m.ink,[0,.92,z],.04);cylinder(root,.075,.075,9.4,m.metal,[0,1,-.55]).rotation.z=Math.PI/2;}
  for(let i=0;i<=32;i++)box(root,[.02,.012,i%2?.14:.25],m.ink,[-4+i*.25,.88,-1.15]);
  const dial=group(root,[4.75,1,-.55]);cylinder(dial,.26,.26,.12,m.ink,[0,0,0]).rotation.z=Math.PI/2;ring(dial,.28,.04,m.metal,[0,0,0],[0,Math.PI/2,0]);rod(dial,[.07,0,0],[.07,.2,.1],.035,m.metal);
  const guides=[-1,1].map(sign=>{const g=group(root);g.userData.sign=sign;box(g,[.45,.14,1.6],m.teal,[0,1.05,0],.05);box(g,[.2,1.2,.65],m.metal,[0,1.7,0],.04);box(g,[.025,1.06,.68],m.ink,[-sign*.1,1.72,0],.02);for(const z of [-.6,.6])cylinder(g,.07,.07,.035,m.ink,[0,1.14,z]);return g;});
  const arrow=path(root,[[0,.91,3.2],[0,.91,-3.2]],m.violet,.025);for(const z of [-2.8,2.8]){rod(root,[-.16,.91,z+.2],[0,.91,z],.025,m.violet);rod(root,[.16,.91,z+.2],[0,.91,z],.025,m.violet);}
  let object,name='';update=s=>{if(s.object!==name){retire(object);object=group(root);if(s.object==='Container'){box(object,[6,.8,1.45],m.teal,[0,.44,0],.18);box(object,[5.9,.09,1.4],m.white,[0,.89,0],.08);for(const x of [-2.2,2.2])box(object,[.45,.1,.6],m.ink,[x,.87,0],.05);}else{const profile=[[0,0],[1.27,0],[1.75,1.72],[1.69,1.72],[1.22,.065],[0,.065]].map(([x,y])=>new THREE.Vector2(x,y));mesh(object,new THREE.LatheGeometry(profile,56),m.paper);ring(object,1.72,.035,m.paper,[0,1.72,0],[Math.PI/2,0,0]);for(let i=0;i<32;i++){const a=i*Math.PI/16;rod(object,[Math.cos(a)*1.5,.9,Math.sin(a)*1.5],[Math.cos(a)*1.55,1.15,Math.sin(a)*1.55],.006,m.white);}}name=s.object;}};
  const dimension=group(root);let measured=8;tick=({state,dt,progress,reduced})=>{const gap=state.gap||8,target=gap*.25;guides.forEach(g=>{const x=g.userData.sign*(target+.1125);g.position.x=reduced?x:THREE.MathUtils.damp(g.position.x,x,18,dt);});const t=state.playing||state.done?ease(progress):0,status=widthResult(gap,state.object==='Container'?12:7).status,stop=state.object==='Container'?1.18:2.15;object.position.set(0,.9,3+(status==='clear'?-6:stop-3)*t);if(gap!==measured)dial.rotation.x+=dt*(gap-measured);measured=gap;return state.playing||guides.some(g=>Math.abs(Math.abs(g.position.x)-target-.1125)>.002);};
 }else if(kind==='communication'||kind==='fair'){
  camera=kind==='fair'?[7,5.5,16]:[6.5,5.5,16];shadow();
  const floor=mesh(root,new THREE.CylinderGeometry(5.6,5.7,.2,8),material('#b9cbb8'),[0,.05,0],[0,Math.PI/8,0]);floor.scale.z=.71;
  box(root,[7.4,.08,.88],material('#c3aa82'),[.3,.19,1.2],.06);box(root,[.9,.08,4.5],material('#c3aa82'),[3.6,.19,-.5],.06);
  const building=group(root,[0,0,-2.5]);box(building,[7.2,2.1,.6],material('#ccae8b'),[0,1.12,0],.04);box(building,[7.5,.14,.9],m.white,[0,2.25,0]);for(let i=0;i<7;i++){box(building,[.65,1.1,.035],m.ink,[-2.85+i*.95,1.3,.32]);box(building,[.055,1.15,.06],m.white,[-2.85+i*.95,1.3,.36]);box(building,[.65,.04,.06],m.white,[-2.85+i*.95,1.3,.36]);}label(building,'SCHOOL FAIR',[0,2,.39],2.3,.25,{background:'#e7d5bb',color:'#493a54'});
  const stalls=[pavilion(root,-2.2,-1.25,m,m.violet),pavilion(root,0,-1.25,m,m.amber),pavilion(root,2.2,-1.25,m,m.teal)];stalls.forEach(g=>g.scale.setScalar(.65));
  const entrance=group(root,[-3.8,0,1.2]);entrance.scale.setScalar(1.15);for(const x of [-.5,.5]){box(entrance,[.2,1.7,.25],m.white,[x,.85,0]);box(entrance,[.3,.1,.35],m.violet,[x,1.75,0]);}box(entrance,[1.35,.3,.25],m.violet,[0,1.6,0]);label(entrance,'WELCOME',[0,1.6,.14],1.2,.2,{background:'#7850bd',color:'#fff'});
  labels.push({text:'Entrance',point:V(-3.8,1,1.2),position:[11,77]},{text:'Side path',point:V(.2,.25,1.2),position:[48,92]},{text:'Activity stalls',point:V(0,1.4,-1.25),position:[46,7]},{text:'Sorting station',point:V(3.6,.6,-1.1),position:[85,65]});
  const sign=arrowSign(root,[2.9,.18,.8],m),bins=group(root,[3.6,.18,-1.1]);[-.4,.25].forEach((x,i)=>miniBin(bins,x,0,i?m.teal:m.violet));
  const points=[[-3.8,.24,1.2],[-2.5,.24,1.2],[.9,.24,1.2],[3.6,.24,.8],[3.6,.24,-1.1]],routes=[path(root,points.slice(0,2),m.violet,.055),path(root,points.slice(1,4),m.teal,.055),path(root,points.slice(3),m.amber,.055)];
  for(const [x,z]of [[-4.6,-1.6],[4.6,-1.8],[-1.5,2.65],[1.6,2.65]])planter(root,x,z,m,.8);
  const visitor=student(root,[-3.8,.22,1.2],m,1);visitor.root.scale.setScalar(.6);student(root,[-1.2,.22,-.1],m,0).root.scale.setScalar(.5);
  let lastInstruction=-1;tick=({state,progress,time,reduced})=>{const order=state.order||[2,0,1],step=Math.min(2,Math.floor(progress*3)),instruction=state.playing||state.done?order[step]:state.instruction??2,phase=(progress*3)%1;
   routes.forEach((r,i)=>r.mesh.material.emissive.set(i===instruction?['#263c51','#165d5a','#5e3e10'][i]:'#000000'));
   routes.forEach((r,i)=>r.mesh.material.emissiveIntensity=i===instruction?.45:0);entrance.scale.setScalar(instruction===2?1.035:1);sign.scale.setScalar(instruction===1?1.1:1);
   const supported=order.join(',')==='2,0,1';if((state.playing||state.done)&&supported){const map={2:0,0:1,1:2},q=state.done?1:ease(phase);visitor.root.position.copy(routes[map[instruction]].curve.getPoint(q));visitor.root.position.y=.22;}else if(state.playing||state.done){visitor.root.position.set(-3.8,.22,1.2);}
   visitor.arms[0].rotation.x=state.playing&&!reduced?Math.sin(time*5)*.13:0;
   if(kind==='fair'){const active=state.active??0;stalls.forEach((g,i)=>g.position.y=i===active%2?.035:0);}return !!state.playing;};
  if(kind==='fair'){
   // Dedicated activity map uses small station equipment around the architectural fair.
   const coords=[[-3,-1],[3,-1],[-3,1.7],[3,1.7],[0,-1],[0,1.8]],selectors=[];
   coords.forEach(([x,z],i)=>{const zone=group(root,[x,.2,z]);const plate=cylinder(zone,.34,.34,.055,material(['#7850bd','#348c92','#dda750','#c58193','#7850bd','#348c92'][i]),[0,0,0]);selectors.push(plate);zone.traverse(o=>{if(o.isMesh){o.userData.station=i;pickables.push(o);}});});
   const priorTick=tick;tick=args=>{priorTick(args);selectors.forEach((p,i)=>{p.material.emissive.set(i===(args.state.active??0)?'#736099':'#000000');p.material.emissiveIntensity=.45;p.scale.setScalar(i===(args.state.active??0)?1.22:1);});return !!args.state.playing;};
  }
 }else if(kind==='finance'){
  camera=[3,4.7,12];shadow();
  // Shop shelving and a checkout counter, with exact-count supplies in a wire basket.
  const back=group(root,[-.8,0,-1.8]);box(back,[7.6,2.9,.18],material('#d9e7e4'),[0,1.5,0],.06);for(const y of [.35,1.4,2.5]){box(back,[7.8,.12,.65],m.white,[0,y,.4],.03);for(const x of [-3.6,3.6])box(back,[.08,2.9,.08],m.teal,[x,1.5,.5]);}
  for(let i=0;i<3;i++){const s=arrowSign(back,[-2.8+i*1.1,1.45,1.0],m);s.scale.setScalar(.95);}for(let i=0;i<8;i++){const pen=marker(back,[-2.9+i*.36,.42,1.0],m);pen.scale.setScalar(1.45);pen.rotation.z=.12;}
  for(let i=0;i<4;i++)labelSheet(back,[1+i*.6,.42,1.0],m).scale.setScalar(1.2);
  const counter=group(root,[.1,0,1.25]);box(counter,[8.4,.95,2.65],m.teal,[0,.55,0],.15);box(counter,[8.65,.13,2.82],m.white,[0,1.09,0],.08);for(const x of [-3.5,3.5])box(counter,[.1,.75,.1],m.ink,[x,.28,0]);
  const basket=group(counter,[-1,1.2,0]);box(basket,[4.7,.06,2.1],m.ink,[0,0,0],.05);for(let i=0;i<13;i++)for(const z of [-1.05,1.05])rod(basket,[-2.3+i*.38,0,z],[-2.3+i*.38,.24,z],.015,m.metal);for(let i=0;i<7;i++)for(const x of [-2.35,2.35])rod(basket,[x,0,-1.02+i*.34],[x,.24,-1.02+i*.34],.015,m.metal);for(const y of [.12,.24]){rod(basket,[-2.35,y,-1.05],[2.35,y,-1.05],.02,m.metal);rod(basket,[-2.35,y,1.05],[2.35,y,1.05],.02,m.metal);rod(basket,[-2.35,y,-1.05],[-2.35,y,1.05],.02,m.metal);rod(basket,[2.35,y,-1.05],[2.35,y,1.05],.02,m.metal);}
  const checkout=group(counter,[2.65,1.16,-.2]);box(checkout,[1.3,.18,1.4],m.ink,[0,0,0],.1);box(checkout,[1.25,.9,.1],m.ink,[0,.48,-.4],.08);screen(checkout,'₹ 300',[0,.48,-.33],1.05,.45);for(let i=0;i<12;i++)box(checkout,[.15,.04,.15],i===11?m.teal:m.white,[(i%3)*.23-.23,.12,Math.floor(i/3)*.22-.35],.025);paper(counter,[2.85,1.18,.9],m);
  const units=Array.from({length:3},(_,i)=>Array.from({length:10},(_,n)=>{const pen=i===1,x=(i-1)*1.45+(pen?.62:(n%2)*.9-.45),y=.27+(pen?Math.floor(n/5)*.18:Math.floor(n/4)*.17),z=pen?-.65+(n%5)*.32:Math.floor(n%4/2)*1-.5;const g=group(basket,[x,y,z]);let o;if(i===0){o=arrowSign(g,[0,.05,.46],m,m.amber);o.scale.setScalar(1.6);o.rotation.x=n===0?0:-Math.PI/2;}else if(i===1){o=marker(g,[0,.08,0],m);o.scale.setScalar(2.5);o.rotation.z=Math.PI/2;}else{o=labelSheet(g,[0,0,0],m);o.scale.setScalar(1.6);}g.userData.current=0;g.userData.target=0;g.visible=false;return g;}));
  update=s=>units.forEach((items,i)=>items.forEach((g,n)=>g.userData.target=n<(s.counts?.[i]||0)?1:0));tick=({dt,reduced})=>{let moving=false;units.flat().forEach(g=>{const v=reduced?g.userData.target:THREE.MathUtils.damp(g.userData.current,g.userData.target,9,dt);g.userData.current=Math.abs(v-g.userData.target)<.004?g.userData.target:v;g.visible=g.userData.current>.004;g.scale.setScalar(Math.max(.001,g.userData.current));moving||=g.userData.current!==g.userData.target;});return moving;};
 }else if(kind==='team'){
  camera=[5,4.7,12];shadow();
  const roomFloor=cylinder(root,4.3,4.35,.12,material('#e4d9d2'),[0,0,0],64);roomFloor.userData.cameraIgnore=true;const wall=mesh(root,new THREE.CylinderGeometry(4.35,4.35,2.4,48,1,true,Math.PI*.65,Math.PI*.72),material('#e8e4ef'),[0,1.25,0]);wall.material.side=THREE.DoubleSide;wall.userData.cameraIgnore=true;
  const table=group(root,[0,0,.2]);cylinder(table,2.1,2.1,.16,m.white,[0,1.1,0],64);cylinder(table,.28,.6,1,m.teal,[0,.55,0]);cylinder(table,1.1,1.1,.08,m.ink,[0,.07,0]);box(table,[2.5,.03,1.55],m.sage,[0,1.2,0],.07);box(table,[2.2,.025,.3],m.paper,[0,1.24,.3]);for(const x of [-.7,.3]){const p=pavilion(table,x,-.3,m,x<0?m.violet:m.amber);p.scale.setScalar(.28);p.position.y=1.24;}
  const options=[miniBin(table,-.9,.45,m.violet),miniBin(table,.9,-.3,m.teal)];options.forEach(g=>{g.position.y=1.25;g.scale.setScalar(.35);});const indicators=[ringFloor(table,.15,.23,m.violet,[-.9,1.26,.45]),ringFloor(table,.15,.23,m.teal,[.9,1.26,-.3])];
  const you=student(root,[-2.55,.08,1],m,0,true),peer=student(root,[2.55,.08,.3],m,1,true);you.root.scale.setScalar(1.8);peer.root.scale.setScalar(1.8);you.root.rotation.y=.45;peer.root.rotation.y=-.7;planter(root,-2.3,-2.5,m,1.2).userData.cameraIgnore=true;const board=group(root,[.2,0,-2.75]);board.userData.cameraIgnore=true;box(board,[2.5,1.5,.1],m.white,[0,1.5,0],.09);box(board,[2.2,1.2,.03],m.sage,[0,1.5,.07]);for(let i=0;i<3;i++)box(board,[.5,.3,.02],[m.violet,m.teal,m.amber][i],[-.7+i*.7,1.7,.1]);rod(board,[-.8,.7,0],[-1,0,.2],.04,m.metal);rod(board,[.8,.7,0],[1,0,.2],.04,m.metal);
  const speakerRings=[ringFloor(root,.48,.55,m.violet,[-2.55,.09,1]),ringFloor(root,.48,.55,m.teal,[2.55,.09,.3])];let previous='',gesture=0;update=s=>{const key=s.choice+':'+s.next;if(key!==previous){gesture=1;previous=key;}};tick=({state,dt,reduced})=>{gesture=Math.max(0,gesture-dt*.6);const a=reduced?0:Math.sin((1-gesture)*Math.PI*2)*gesture*.35;speakerRings.forEach((g,i)=>{g.visible=state.choice!==null&&state.choice!==undefined&&(i===(state.next!==null&&state.next!==undefined?0:1));});peer.arms[0].rotation.z=-.3-a;you.arms[1].rotation.x=state.next!==null&&state.next!==undefined?-.65+a:0;indicators.forEach((g,i)=>{g.visible=state.choice!==null&&state.choice!==undefined;g.scale.setScalar(i===(state.choice===0?0:1)?1.2:1);});return gesture>0&&!reduced;};
 }else if(kind==='idea'){
  camera=[2,5,10];shadow(10,6);const positions=[[-2.7,0,0],[-.9,0,0],[.9,0,0],[2.7,0,0]],concepts=[];
  positions.forEach((pos,i)=>{const g=group(root,pos);cylinder(g,.72,.8,.12,[m.violet,m.teal,m.amber,m.rose][i],[0,.1,0],48);if(i===0){const s=student(g,[0,.18,0],m,1);s.root.scale.setScalar(.85);}if(i===1){ring(g,.4,.07,m.metal,[0,1,0],[.15,.1,0]);rod(g,[.25,.7,0],[.6,.23,0],.075,m.teal);mesh(g,new THREE.CircleGeometry(.35,32),m.glass,[0,1,0]);}if(i===2){sphere(g,.35,material('#efd8a0',{emissive:'#a76c18',emissiveIntensity:.12,roughness:.3}),[0,1.08,0]);cylinder(g,.17,.17,.24,m.metal,[0,.64,0]);for(const y of [.56,.62,.68])ring(g,.17,.015,m.ink,[0,y,0],[Math.PI/2,0,0]);}if(i===3){box(g,[.95,.5,.6],m.rose,[0,.45,0],.09);ring(g,.2,.04,m.metal,[0,.83,0]);box(g,[.2,.22,.62],m.metal,[0,.6,0],.02);rod(g,[-.3,.65,0],[-.2,1.1,.05],.025,m.ink);}concepts.push(g);});
  const paths=positions.slice(0,3).map((p,i)=>path(root,[[p[0]+.72,.2,0],[p[0]+1.08,.2,0]],m.metal,.025));tick=({state,dt,reduced})=>{let moving=false;concepts.forEach((g,i)=>{const y=state.completed?.[i]?.22:0;const target=reduced?y:THREE.MathUtils.damp(g.position.y,y,9,dt);moving||=Math.abs(g.position.y-target)>.002;g.position.y=target;g.children[0].material.emissive.set(state.completed?.[i]?'#493155':'#000000');g.children[0].material.emissiveIntensity=.18;});paths.forEach((p,i)=>p.mesh.material.color.set(state.completed?.[i]?'#7850bd':'#aebbc5'));return moving;};
 }else if(kind==='campus'||kind.startsWith('hero-')){
  camera=kind==='campus'?[10,10.5,15]:[8,8,12];shadow(16,13);const chosen=initial.active??(Number(kind.split('-')[1])||0);
  // An open innovation campus, with six distinct architectural volumes around a shared atrium.
  const campus=kind==='campus',coords=campus?[[-3,-2],[3,-2],[-3,2],[3,2],[0,-3],[0,3]]:[[0,0]],zones=[];
  const lawn=mesh(root,new THREE.CylinderGeometry(campus?6.4:3.7,campus?6.5:3.8,.16,64),material('#d2dfd0'),[0,-.02,0]);lawn.scale.z=.78;
  if(campus){cylinder(root,1.1,1.15,.14,m.white,[0,.1,0],48);for(let i=0;i<8;i++){const a=i*Math.PI/4;rod(root,[Math.cos(a)*.9,.15,Math.sin(a)*.9],[Math.cos(a)*.9,1.7,Math.sin(a)*.9],.035,m.metal);}cylinder(root,1.28,1.28,.12,m.glass,[0,1.75,0],48);}
  coords.forEach(([x,z],j)=>{const i=campus?j:chosen,g=group(root,[x,0,z]);zones.push(g);const color=[m.violet,m.teal,m.amber,m.rose,m.violet,m.teal][i];box(g,[2.45,.18,1.8],m.white,[0,.15,0],.12);box(g,[2.4,1.55,.12],m.white,[0,1,-.82],.04);box(g,[.12,1.55,1.65],color,[-1.16,1,0],.04);box(g,[2.7,.14,1.95],color,[0,1.86,-.04],.08);for(const dx of [-.9,.9])rod(g,[dx,.25,.65],[dx,1.8,.65],.025,m.metal);box(g,[2.15,.55,.02],m.glass,[0,1.35,-.74]);
   if(i===0){screen(g,'{ code }',[0,1,-.7],1.45,.6);box(g,[1.65,.07,.65],m.ink,[0,.55,0]);for(let n=0;n<3;n++)box(g,[.32,.05,.2],m.teal,[-.5+n*.5,.61,.05]);}
   if(i===1){box(g,[1.5,.7,.6],m.ink,[0,.6,0]);const arm=group(g,[0,.98,0]);rod(arm,[0,0,0],[.45,.5,0],.08,m.amber);rod(arm,[.45,.5,0],[.8,.3,0],.06,m.metal);sphere(arm,.13,m.teal,[0,0,0]);}
   if(i===2){cylinder(g,.48,.55,.12,color,[.25,.32,0]);box(g,[.45,.7,.4],m.wood,[-.45,.7,0]);rod(g,[-.45,1.05,0],[-.38,1.3,.1],.025,m.ink);screen(g,'SHARE IDEAS',[.4,1.05,-.68],1,.55);}
   if(i===3){box(g,[1.6,.7,.6],color,[0,.61,0]);arrowSign(g,[-.45,.99,-.1],m,m.amber).scale.setScalar(.6);marker(g,[.35,.98,0],m);labelSheet(g,[.4,1,.2],m);screen(g,'₹ 300',[.45,1.12,-.5],.7,.4);}
   if(i===4){for(let n=0;n<4;n++)box(g,[.55,.4,.04],[m.teal,m.amber,m.rose,m.violet][n],[(n%2)*.7-.35,1.25-Math.floor(n/2)*.55,-.7]);sphere(g,.2,m.amber,[.55,.7,.1]);box(g,[1.5,.1,.5],m.ink,[0,.5,.1]);}
   if(i===5){cylinder(g,.65,.65,.1,m.paper,[0,.66,0]);cylinder(g,.1,.25,.5,m.metal,[0,.35,0]);paper(g,[0,.73,0],m);for(const dx of [-.8,.8]){const s=student(g,[dx,.2,.25],m,dx<0?0:1);s.root.scale.setScalar(.55);}}
   if(campus){path(root,[[0,.1,0],[x*.6,.1,z*.6],[x,.1,z+(z>0?-.9:.9)]],m.paper,.12);g.traverse(o=>{if(o.isMesh){o.userData.station=i;pickables.push(o);}});}else{planter(root,2.2,-1,m);planter(root,-2,1.2,m,.8);g.scale.setScalar(1.6);}
  });if(campus)[[-5,-1],[5,-1],[-3.8,3.5],[3.8,3.5],[0,-4.5]].forEach(([x,z])=>planter(root,x,z,m,1.2));
  tick=({state,dt,reduced})=>{let moving=false;zones.forEach((g,i)=>{const target=campus&&i===(state.active??0)?.09:0;const y=reduced?target:THREE.MathUtils.damp(g.position.y,target,8,dt);moving||=Math.abs(g.position.y-y)>.002;g.position.y=y;});return moving;};
 }
 return {root,labels,pickables,update,tick,duration,camera,target,annotated:['sort','communication'].includes(kind)};
}
