import {THREE,material,mesh,box,cylinder,sphere,group,ring,rod,kit,paper,label} from './objects';

export function buildEntrepreneurshipModel(scene,kind,initial){
 const root=group(scene),m=kit(),hero=kind==='entrepreneurship-hero',labels=[],pickables=[];
 const navy=material('#252444',{metalness:.28,roughness:.35}),pearl=material('#f4f0ff',{metalness:.1,roughness:.34}),glass=material('#f8e3a2',{transparent:true,opacity:.52,roughness:.17}),glow=material('#f1bb59',{emissive:'#f0ad36',emissiveIntensity:.45,roughness:.22});
 box(root,[8.8,.26,5.8],navy,[0,0,0],.19);box(root,[8.65,.09,5.65],pearl,[0,.18,0],.14);
 const highlights=[];
 if(hero){
  // The illuminated idea is fixed to a weighted desk lamp base.
  const idea=group(root,[-2.75,.25,.35]);cylinder(idea,.62,.68,.16,m.violet,[0,.1,0],48);rod(idea,[0,.2,0],[0,1.48,0],.065,m.metal);cylinder(idea,.28,.28,.25,m.metal,[0,1.62,0],40);sphere(idea,.59,glass,[0,2.16,0],[.92,1.04,.92]);sphere(idea,.38,glow,[0,2.13,0]);for(const x of[-.18,.18])rod(idea,[x,1.88,.33],[x,2.28,.33],.027,m.amber);ring(idea,.39,.03,m.amber,[0,1.74,0],[Math.PI/2,0,0]);
  // Product prototype and its folded display package.
  const product=group(root,[-.72,.28,1.16]);box(product,[1.85,.16,1.35],m.teal,[0,.08,0],.08);box(product,[1.18,1.2,.92],m.violet,[0,.78,0],.17);box(product,[.8,.57,.05],pearl,[0,.89,.49],.09);box(product,[.48,.14,.06],m.teal,[0,1.08,.53],.04);for(let i=0;i<3;i++)box(product,[.2,.05,.06],m.amber,[-.26+i*.26,.75,.53],.02);box(product,[.3,.16,.25],m.amber,[.45,1.46,.1],.04);
  // Physical planning board with pinned cards, connectors and sequential cues.
  const board=group(root,[1.35,.25,-1.58]);box(board,[3.45,2.13,.18],navy,[0,1.45,0],.14);box(board,[3.15,1.86,.03],pearl,[0,1.45,.11],.08);for(let i=0;i<4;i++){const x=-1.15+i*.76,y=1.52+(i%2)*.34;box(board,[.58,.61,.055],i===3?m.teal:m.violet,[x,y,.15],.06);box(board,[.37,.035,.01],pearl,[x,y+.1,.185]);sphere(board,.047,m.amber,[x,y+.25,.19]);if(i<3)rod(board,[x+.31,y,.18],[x+.46,y+(i%2?-.34:.34),.18],.018,m.metal);}highlights.push(board);
  // Customer feedback display and an integrated growth chart.
  const screen=group(root,[2.86,.26,.75]);box(screen,[1.5,1.26,.14],navy,[0,1.06,0],.12);box(screen,[1.27,1.02,.025],pearl,[0,1.07,.085],.07);for(let i=0;i<3;i++){sphere(screen,.11,i===0?m.amber:m.teal,[-.38+i*.37,1.28,.12]);box(screen,[.7-i*.1,.04,.02],m.violet,[-.08,1.04-i*.16,.12],.015);}rod(screen,[0,.25,0],[0,.4,0],.05,m.metal);box(screen,[.85,.08,.4],navy,[0,.22,.13],.05);
  const notebook=paper(root,[.9,.32,1.95],m);notebook.rotation.y=-.24;notebook.scale.setScalar(1.6);for(let i=0;i<5;i++)ring(root,.055,.014,m.amber,[.48+i*.17,.46,1.52],[Math.PI/2,0,0]);
  const chart=group(root,[3.25,.27,-1.75]);box(chart,[1.27,.1,.85],m.white,[0,.05,0],.05);for(let i=0;i<4;i++)box(chart,[.18,.22+i*.18,.23],i===3?m.amber:m.teal,[-.43+i*.27,.16+i*.09,0],.035);
 }else{
  // Four substantial, connected desk objects mirror the input sequence.
  const bases=[];for(let i=0;i<4;i++){const x=-3.1+i*2.06;const base=box(root,[1.7,.15,2.1],m.white,[x,.32,0],.12);bases.push(base);box(root,[1.73,.08,2.13],i%2?m.teal:m.violet,[x,.24,0],.1);if(i<3)rod(root,[x+.88,.29,0],[x+1.2,.29,0],.035,m.metal);}
  const people=group(root,[-3.1,.43,0]);for(const x of[-.29,.29]){sphere(people,.23,m.amber,[x,1.08,0]);box(people,[.46,.66,.38],x<0?m.violet:m.teal,[x,.55,0],.19);}
  const problem=group(root,[-1.04,.43,0]);ring(problem,.47,.09,m.metal,[-.08,.91,0],[0,0,0]);rod(problem,[.23,.58,.02],[.65,.17,.12],.095,navy);sphere(problem,.18,m.violet,[-.09,.91,-.03]);
  const solution=group(root,[1.02,.43,0]);cylinder(solution,.48,.5,.14,m.violet,[0,.12,0],40);rod(solution,[0,.16,0],[0,.56,0],.055,m.metal);sphere(solution,.45,glass,[0,1.03,0]);sphere(solution,.26,glow,[0,1.02,0]);
  const resources=group(root,[3.08,.43,0]);box(resources,[1.12,.78,.83],m.teal,[0,.4,0],.12);box(resources,[1.17,.12,.89],navy,[0,.82,0],.07);box(resources,[.48,.09,.09],m.amber,[0,.84,.46],.025);rod(resources,[-.32,.86,0],[-.32,1.13,0],.05,m.metal);rod(resources,[.32,.86,0],[.32,1.13,0],.05,m.metal);rod(resources,[-.32,1.13,0],[.32,1.13,0],.05,m.metal);
  root.userData.bases=bases;
 }
 const shadow=mesh(root,new THREE.PlaneGeometry(14,11),new THREE.ShadowMaterial({opacity:.15}),[0,-.13,0],[-Math.PI/2,0,0]);shadow.castShadow=false;shadow.userData.cameraIgnore=true;
 return {root,labels,pickables,camera:hero?[7,7.5,12]:[5,6,12],target:hero?[0,1,0]:[0,.7,0],duration:0,update(state){if(!hero){root.userData.bases?.forEach((base,i)=>{base.material=state?.completed?.[i]?m.amber:m.white;});}},tick({state,time,reduced}){glow.emissiveIntensity=reduced?.4:.4+Math.sin(time*1.5)*.15;if(hero)highlights[0].children.forEach((obj,i)=>{if(obj.material?.emissive)obj.material.emissiveIntensity=reduced?0:(i%4===Math.floor(time*.8)%4?.12:0);});return !reduced;},metrics:()=>({stationaryPlatform:'true',objects:hero?'idea,prototype,planning board,feedback,notebook,growth chart':'people,problem,solution,resources'})};
}
