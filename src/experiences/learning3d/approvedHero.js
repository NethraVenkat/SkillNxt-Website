import {THREE,V,material,box,cylinder,sphere,tube,texture} from '../program3d/shared';
const colors=['#9879c4','#75a9a7','#d3ae67','#7398b9','#b28fbc','#92ad80'];
export function buildApprovedHero(scene,initial){
 const kind='fair';
 const root=new THREE.Group();scene.add(root);
 const wood=material('#dfc39e',{map:texture('wood'),roughness:.66}),cream=material('#f2ede2'),graphite=material('#464759',{metalness:.25,roughness:.4}),violet=material('#8361bd'),silver=material('#c8d0d7',{metalness:.65,roughness:.3});
 const mats=colors.map(c=>material(c,{roughness:.42})),ink=material('#45505f');
 const labels=[],pickables=[];let tick=()=>false,update=()=>{},duration=3.6;
 function tag(parent,text,pos,w=1.5,size=34){const c=document.createElement('canvas');c.width=512;c.height=128;const ctx=c.getContext('2d');ctx.fillStyle='#faf7ef';ctx.fillRect(0,0,512,128);ctx.fillStyle='#38344d';ctx.font=`600 ${size}px Segoe UI`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(text,256,65,480);const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;const obj=new THREE.Mesh(new THREE.PlaneGeometry(w,w/4),new THREE.MeshStandardMaterial({map:tex,roughness:.8,side:THREE.DoubleSide}));obj.position.set(...pos);parent.add(obj);return obj;}
 function base(w=9,d=6){box(root,[w,.28,d],wood,[0,-.18,0],.12);box(root,[w-.18,.08,d-.18],cream,[0,0,0],.06);}
 function table(parent,x,z,w=1.45,d=1){const g=new THREE.Group();g.position.set(x,0,z);parent.add(g);box(g,[w,.13,d],wood,[0,.83,0]);for(const a of [-1,1])for(const b of [-1,1])box(g,[.1,.8,.1],wood,[a*(w/2-.14),.38,b*(d/2-.1)]);return g;}
 function bin(parent,x,z,mat){const g=new THREE.Group();g.position.set(x,.13,z);parent.add(g);box(g,[1,.07,.95],mat,[0,.035,0],.04);for(const dx of [-.47,.47])box(g,[.06,.6,.95],mat,[dx,.35,0],.02);for(const dz of [-.445,.445])box(g,[.88,.6,.06],mat,[0,.35,dz],.02);box(g,[.86,.025,.81],graphite,[0,.085,0],.01);box(g,[.3,.12,.02],cream,[0,.36,.48]);return g;}
 function paper(parent,pos){const g=new THREE.Group();g.position.set(...pos);parent.add(g);for(let i=0;i<4;i++)box(g,[.7,.025,.55],cream,[i*.018,i*.026,0],.008);for(let i=0;i<3;i++)box(g,[.45,.006,.015],ink,[0,.11,-.12+i*.09],.002);return g;}
 function bottle(parent,pos){const g=new THREE.Group();g.position.set(...pos);parent.add(g);cylinder(g,.18,.2,.56,material('#9fcfd0',{metalness:.1,roughness:.22}),[0,.3,0]);cylinder(g,.085,.12,.16,mats[1],[0,.66,0]);cylinder(g,.1,.1,.05,graphite,[0,.76,0]);cylinder(g,.185,.2,.2,cream,[0,.32,0]);return g;}
 function can(parent,pos){const g=new THREE.Group();g.position.set(...pos);parent.add(g);cylinder(g,.22,.22,.49,silver,[0,.26,0]);for(const y of [.025,.5])cylinder(g,.235,.235,.025,silver,[0,y,0]);box(g,[.11,.02,.05],graphite,[0,.52,0]);return g;}
 function item(parent,name,pos){if(name==='Paper')return paper(parent,pos);if(name==='Plastic')return bottle(parent,pos);if(name==='Metal')return can(parent,pos);const g=new THREE.Group();g.position.set(...pos);parent.add(g);box(g,[.46,.42,.48],mats[4],[0,.23,0],.1);return g;}
 function person(parent,x,z,color=mats[0]){const g=new THREE.Group();g.position.set(x,0,z);parent.add(g);cylinder(g,.17,.24,.5,color,[0,.67,0]);sphere(g,.18,material('#b88362'),[0,1.06,0]);sphere(g,.185,graphite,[0,1.11,-.035],[1,.6,1]);for(const dx of [-.09,.09])box(g,[.1,.35,.12],ink,[dx,.25,0]);return g;}
 function tree(parent,x,z){cylinder(parent,.07,.1,.65,wood,[x,.35,z]);sphere(parent,.34,mats[5],[x,.95,z],[1,1.3,1]);sphere(parent,.24,mats[5],[x+.23,.83,z+.1]);cylinder(parent,.27,.22,.22,cream,[x,.12,z]);}
 function stall(parent,x,z,mat=mats[0]){const g=table(parent,x,z,1.4,.9);for(const dx of [-.65,.65])box(g,[.06,1.7,.06],wood,[dx,.9,-.3]);box(g,[1.65,.12,1.1],mat,[0,1.72,-.05],.06);for(let i=0;i<7;i++)box(g,[.2,.12,.15],i%2?cream:mat,[-.63+i*.21,1.65,.43]);return g;}
 function desk(parent,index,x,z){const g=table(parent,x,z,1.65,1.1);if(index===0){box(g,[.78,.05,.52],graphite,[0,.94,0]);const screen=box(g,[.78,.54,.055],graphite,[0,1.22,-.22]);screen.rotation.x=-.13;box(g,[.67,.42,.02],mats[1],[0,1.22,-.177]);for(let i=0;i<3;i++)box(g,[.12,.08,.03],mats[i],[i*.19-.19,1.21,-.156]);}
  if(index===1){for(const dx of [-.4,.4])box(g,[.09,.55,.18],silver,[dx,1.17,0]);box(g,[1.2,.08,.2],wood,[0,1.45,0]);cylinder(g,.14,.1,.22,cream,[0,1.01,.1]);}
  if(index===2){cylinder(g,.08,.15,.38,silver,[-.35,1.08,0]);sphere(g,.13,graphite,[-.35,1.36,0]);box(g,[.6,.4,.05],mats[2],[.3,1.2,0]);}
  if(index===3){paper(g,[-.3,.92,0]);for(let i=0;i<4;i++)cylinder(g,.13,.13,.055,mats[2],[.35,.94+i*.058,0]);}
  if(index===4){box(g,[1.25,.88,.06],wood,[0,1.35,-.2]);for(let i=0;i<4;i++)box(g,[.4,.28,.02],mats[i],[(i%2)*.52-.26,1.55-Math.floor(i/2)*.36,-.15]);}
  if(index===5){paper(g,[0,.92,0]);for(const dx of [-.6,.6]){box(g,[.4,.1,.4],mats[dx<0?0:1],[dx,.6,.65]);box(g,[.4,.45,.06],mats[dx<0?0:1],[dx,.85,.82]);}}
  return g;
 }
 if(kind==='fair'){
  base(11,7.5);const coords=[[-3.5,-2.2],[3.5,-2.2],[-3.5,2.2],[3.5,2.2],[0,-2.2],[0,2.2]];
  stall(root,0,0,violet);tag(root,'THE LOWER-WASTE FAIR',[0,1.4,.53],1.5,29);
  const paths=coords.map(([x,z],i)=>{const mid=z*.48;const points=[[0,.09,z<0?-.45:.45],[x,.09,mid],[x,.09,z+(z<0?.55:-.55)]];const route=tube(root,points,.075,material('#d6ccdf'),35);route.mesh.userData.index=i;return route;});
  const desks=coords.map(([x,z],i)=>{const g=desk(root,i,x,z);g.traverse(o=>{if(o.isMesh){o.userData.station=i;pickables.push(o);}});return g;});
  [[-4.65,-.3],[4.65,.3],[-1.7,3.15],[1.7,-3.15]].forEach(([x,z])=>tree(root,x,z));
  const marker=sphere(root,.1,violet,[0,.17,0]);let active=initial.active??0;
  update=s=>{active=s.active??0;paths.forEach((p,i)=>{p.mesh.material.color.set(i===active?'#7953bd':'#d5cadf');});};
  tick=({time,reduced})=>{paths.forEach((p,i)=>{p.mesh.material.emissive.set(i===active?'#36244c':'#000000');p.mesh.material.emissiveIntensity=.13;});marker.position.copy(paths[active].curve.getPoint(reduced?.65:(time*.18)%1));marker.position.y+=.07;desks.forEach((g,i)=>g.position.y=i===active?.055:0);return !reduced;};
  coords.forEach(([x,z],i)=>labels.push({text:['01 · Rule desk','02 · Model bench','03 · Welcome point','04 · Materials desk','05 · Idea wall','06 · Team table'][i],point:V(x,.05,z+.78)}));

 }
 return {root,labels,pickables,update,tick,duration,camera:[7,8,13],target:[0,.6,0]};
}
