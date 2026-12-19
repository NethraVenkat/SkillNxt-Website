import {THREE,V,material,mesh,box,cylinder,sphere,tube,texture,floor,clamp} from './shared';

export function build(scene){
 const root=new THREE.Group();scene.add(root);const wood=material('#d5b48b',{map:texture('wood')}),glass=new THREE.MeshPhysicalMaterial({color:'#e1f1e9',roughness:.1,metalness:0,transparent:true,opacity:.22,depthWrite:false,side:THREE.DoubleSide,clearcoat:1}),waterMat=new THREE.MeshPhysicalMaterial({color:'#64bec8',roughness:.08,metalness:.08,transparent:true,opacity:.7,clearcoat:1}),capMat=material('#e6dfd1'),teal=material('#477b7e',{roughness:.35}),soilMat=material('#70523a',{map:texture('soil')}),potMat=material('#c58560',{roughness:.87});
 box(root,[5.8,.15,3.2],wood,[0,.02,0],.08);floor(scene,15,12).position.y=-.09;
 box(root,[1.5,.12,1.1],wood,[-1.65,.17,.1]);for(const z of [-.33,.53])box(root,[.12,3.25,.12],wood,[-2.15,1.85,z]);box(root,[.3,.18,1.15],wood,[-2.15,3.35,.1]);
 const reservoir=mesh(root,new THREE.CylinderGeometry(.49,.49,1.5,48,1,true),glass,[-1.65,2.8,.1]);reservoir.castShadow=false;
 sphere(root,.49,glass,[-1.65,3.55,.1],[1,.22,1]);mesh(root,new THREE.CylinderGeometry(.49,.19,.4,48,1,true),glass,[-1.65,1.85,.1]).castShadow=false;
 for(const y of [2.22,2.38,3.2,3.36]){const rib=mesh(root,new THREE.TorusGeometry(.495,.016,8,48),glass,[-1.65,y,.1]);rib.rotation.x=Math.PI/2;rib.castShadow=false;}
 for(const z of [-.35,.55]){const strap=box(root,[.32,.1,.08],teal,[-2.13,2.85,z]);strap.rotation.x=.05;}tube(root,[[-2.2,2.84,-.4],[-1.65,2.85,-.43],[-1.15,2.84,.1],[-1.65,2.85,.63],[-2.2,2.84,.6]],.025,teal,30);
 const water=cylinder(root,.465,.465,1.12,waterMat,[-1.65,2.65,.1],48);water.castShadow=false;const waterSurface=mesh(root,new THREE.CircleGeometry(.46,48),new THREE.MeshPhysicalMaterial({color:'#9dd8d9',roughness:.07,metalness:.12,transparent:true,opacity:.75}),[-1.65,3.21,.1],[-Math.PI/2,0,0]);waterSurface.castShadow=false;
 cylinder(root,.2,.2,.17,capMat,[-1.65,1.58,.1]);const aperture=new THREE.Group();aperture.position.set(-1.65,1.53,.31);root.add(aperture);let opening;
 const tubeCurve=new THREE.CatmullRomCurve3([V(-1.65,1.53,.33),V(-1.62,1.42,.3),V(-1.25,1.39,.1),V(-.4,1.37,.1),V(.45,1.35,.1),V(1.25,1.31,.1),V(1.45,1.28,.1)]);
 const delivery=mesh(root,new THREE.TubeGeometry(tubeCurve,64,.071,12,false),glass);delivery.castShadow=false;
 const stream=mesh(root,new THREE.TubeGeometry(tubeCurve,64,.034,10,false),waterMat.clone());stream.castShadow=false;stream.material.opacity=.42;
 const potPoints=[V(.48,.12,0),V(.6,.2,0),V(.76,1.05,0),V(.8,1.08,0),V(.81,1.17,0),V(.72,1.2,0),V(.67,1.08,0),V(.52,.24,0)].map(p=>new THREE.Vector2(p.x,p.y));const pot=mesh(root,new THREE.LatheGeometry(potPoints,48),potMat,[1.5,.1,.05]);pot.material.side=THREE.DoubleSide;
 cylinder(root,.69,.69,.04,soilMat,[1.5,1.2,.05],40);const rim=mesh(root,new THREE.TorusGeometry(.76,.05,10,48),potMat,[1.5,1.27,.05]);rim.rotation.x=Math.PI/2;
 tube(root,[[1.6,1.21,.05],[1.59,1.7,.05],[1.62,2.1,.1],[1.75,2.46,.08]],.025,material('#5e7c48'),24);
 const leaves=[];for(const [x,y,z,side]of [[1.6,1.6,.05,-1],[1.62,1.9,.05,1],[1.69,2.2,.08,-1],[1.74,2.44,.08,1]]){const leaf=sphere(root,.22,material(side<0?'#69894f':'#8ba963'),[x+side*.16,y+.07,z],[1.3,.13,.64]);leaf.rotation.z=side*.55;leaf.rotation.y=side*.2;leaves.push(leaf);}
 const dropletMat=new THREE.MeshPhysicalMaterial({color:'#6fced8',roughness:.03,metalness:.15,transparent:true,opacity:.9,clearcoat:1});const drops=Array.from({length:20},()=>{const d=sphere(root,.042,dropletMat,[0,0,0],[.8,1.2,.8]);d.castShadow=false;return d;});
 const ripples=Array.from({length:3},()=>{const m=mesh(root,new THREE.TorusGeometry(.07,.006,5,28),material('#a0d6d2',{transparent:true,opacity:.4,roughness:.3}),[1.45,1.228,.1],[-Math.PI/2,0,0]);m.castShadow=false;return m;});
 const notebook=new THREE.Group();notebook.position.set(-.15,.18,1.05);notebook.rotation.y=-.12;root.add(notebook);box(notebook,[1.25,.065,.76],material('#837397'),[0,0,0]);box(notebook,[1.18,.045,.7],material('#f5eedc'),[0,.05,0]);for(let i=0;i<5;i++)box(notebook,[.65,.005,.008],material('#b9b0ab'),[.15,.075,-.2+i*.08],.001);box(notebook,[.035,.035,.65],material('#82639b'),[-.33,.1,0]);
 let choice=-1;
 function update(state){if(state.choice!==choice){choice=state.choice;if(opening){opening.geometry.dispose();aperture.remove(opening);}opening=mesh(aperture,new THREE.RingGeometry(choice===0?.045:.085,.19,40),capMat,[0,0,0]);const dark=aperture.getObjectByName('hole');if(dark){dark.geometry.dispose();dark.material.dispose();aperture.remove(dark);}const hole=mesh(aperture,new THREE.CircleGeometry(choice===0?.045:.085,32),material('#244a53'),[0,0,.004]);hole.name='hole';}}
 return {root:root,ambient:true,duration:12,camera:{position:V(6.5,4.7,8.5),target:V(-.05,1.7,0),span:5},labels:state=>[[state.choice===0?'Small outlet':'Wide outlet',V(-2.8,1.6,.1)],['Same starting water level',V(-1.65,3.65,.1)],['Delivery to soil',V(2.65,1.85,.2)]],update,reset(){},tick({state,time,progress,reduced}){
  const wide=state.choice===1,remaining=1-progress*(wide?.7:.3),height=1.12*remaining;water.scale.y=remaining;water.position.y=2.09+height/2;waterSurface.position.y=2.09+height;waterSurface.rotation.z=reduced?0:Math.sin(time*1.5)*.009;
  const active=progress>0&&progress<1,shown=reduced&&progress===1;stream.visible=(wide&&active&&progress>.08)||shown;const count=wide?18:6;
  drops.forEach((drop,i)=>{drop.visible=(active||shown)&&i<count;if(!drop.visible)return;const u=reduced?(i+.5)/count:((progress*12*(wide?.42:.22)+i/count)%1);if(i>=count-2)drop.position.set(1.45,1.28-u*.06,.1);else drop.position.copy(tubeCurve.getPointAt(u));drop.scale.set(.8,wide?1.25:1.6,.8);});
  ripples.forEach((r,i)=>{r.visible=active||shown;const phase=reduced?.5:(progress*14.4+i/3)%1;r.scale.setScalar(.6+phase*2);r.material.opacity=(1-phase)*.35;});
  return state.playing;
 },count:()=>20};
}
