import {THREE,box,cylinder,sphere,group,rod,material,mesh,ring} from '../learning3d/objects';
import {disposeTree} from '../program3d/shared';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';

export async function createWorkstation(host){
 const renderer=new THREE.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'});
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;
 const canvas=renderer.domElement;canvas.dataset.kind='ai-workstation';canvas.setAttribute('aria-hidden','true');host.append(canvas);
 const scene=new THREE.Scene(),root=group(scene),camera=new THREE.PerspectiveCamera(34,1,.1,80);
 camera.position.set(9,7.3,12);camera.lookAt(0,1.1,0);
 const white=material('#f4f0ff',{roughness:.32,metalness:.15}),purple=material('#7850bd',{roughness:.3,metalness:.25}),indigo=material('#252444',{roughness:.3,metalness:.3}),metal=material('#b8b8d0',{roughness:.24,metalness:.78}),lavender=material('#c9b4eb',{roughness:.36}),ink=material('#171a34',{roughness:.42});
 scene.add(new THREE.HemisphereLight('#fff7ef','#8c82aa',2));
 const sun=new THREE.DirectionalLight('#fff4ea',3);sun.position.set(-4,10,7);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-8,right:8,top:8,bottom:-8});sun.shadow.normalBias=.035;scene.add(sun);
 const fill=new THREE.DirectionalLight('#d5c6ff',2);fill.position.set(6,5,-5);scene.add(fill);
 const pmrem=new THREE.PMREMGenerator(renderer),room=new RoomEnvironment(),env=pmrem.fromScene(room,.06);scene.environment=env.texture;scene.environmentIntensity=.5;room.dispose();pmrem.dispose();
 const ground=mesh(scene,new THREE.PlaneGeometry(18,14),new THREE.ShadowMaterial({opacity:.16}),[0,-.18,0],[-Math.PI/2,0,0]);ground.castShadow=false;
 // A low pearl platform anchors every object in a single coherent workspace.
 box(root,[8.6,.22,5.4],white,[0,0,0],.18);box(root,[8.2,.06,5.05],lavender,[0,.14,0],.12);
 const laptop=group(root,[-1,.23,.25]);
 box(laptop,[4.5,.18,3],metal,[0,.05,0],.13);box(laptop,[4.26,.035,2.76],white,[0,.16,0],.09);
 for(let row=0;row<4;row++)for(let col=0;col<11;col++)box(laptop,[.29,.035,.19],row===0?purple:indigo,[-1.72+col*.344,.197,-.87+row*.26],.025);
 box(laptop,[1.3,.015,.65],metal,[0,.199,.88],.055);
 const lid=group(laptop,[0,.18,-1.28]);lid.rotation.x=-.15;
 box(lid,[4.5,2.9,.16],indigo,[0,1.44,0],.12);box(lid,[4.12,2.48,.015],ink,[0,1.48,.088],.045);
 sphere(lid,.035,metal,[0,2.78,.09]);
 // Crisp, code-like geometry rather than generated or distorted text.
 for(let row=0;row<7;row++){const y=2.4-row*.27;box(lid,[.12,.055,.018],lavender,[-1.78,y,.105],.02);box(lid,[.35+(row%3)*.22,.055,.018],row%2?white:purple,[-1.23+(row%2)*.17,y,.107],.02);box(lid,[.8+(row%3)*.16,.055,.018],row%2?lavender:white,[-.2+(row%2)*.2,y,.107],.02);}
 const processor=group(root,[2.75,.2,-1.15]);
 box(processor,[1.6,.22,1.65],indigo,[0,.15,0],.12);box(processor,[1.28,.2,1.33],purple,[0,.35,0],.12);
 for(const sign of [-1,1])for(let i=0;i<4;i++){box(processor,[.3,.07,.1],metal,[sign*.88,.24,-.48+i*.32],.025);box(processor,[.1,.07,.3],metal,[-.48+i*.32,.24,sign*.9],.025);}
 const neural=group(processor,[0,.62,0]);
 const points=[[-.48,.5,.1],[.02,.95,0],[.48,.6,.1],[-.31,.1,.34],[.3,.1,.3],[0,.47,-.35]];
 for(const [a,b] of [[0,1],[1,2],[0,3],[3,4],[4,2],[0,5],[1,5],[2,5],[3,5],[4,5]])rod(neural,points[a],points[b],.025,metal);
 points.forEach((p,i)=>sphere(neural,i===5?.13:.105,i%2?white:lavender,p));
 // Three connected computational tiles, sitting on the desktop.
 const tiles=[];for(let i=0;i<3;i++){const tile=group(root,[1.2+i*1.02,.25,1.3]);box(tile,[.78,.16,.92],i===1?purple:white,[0,0,0],.09);const sign=i===1?white:purple;for(let n=0;n<3;n++)box(tile,[.35-n*.07,.025,.05],sign,[0,.1,-.22+n*.2],.012);if(i<2)rod(root,[1.59+i*1.02,.25,1.3],[1.83+i*1.02,.25,1.3],.027,metal);tiles.push(tile);}
 // A slim translucent UI panel is attached to its workstation stand.
 const ui=group(root,[2.6,.35,-2.05]);rod(ui,[0,0,0],[0,2.6,0],.035,metal);box(ui,[1.65,1.18,.08],white,[0,2.36,0],.1);for(let i=0;i<3;i++){box(ui,[1.18,.07,.025],i===0?purple:lavender,[0,2.65-i*.25,.06],.025);}ring(root,.25,.035,purple,[-3.25,.3,1.65],[Math.PI/2,0,0]);
 let disposed=false,frame=0,visible=true,last=0,time=0,frames=0,reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const resize=()=>{const w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;camera.aspect=w/h;camera.position.set(9,7.3,12).multiplyScalar(w/h<1.3?1.04:.92);camera.lookAt(0,1.1,0);camera.updateProjectionMatrix();renderer.setSize(w,h,false);draw();};
 function draw(){if(disposed)return;renderer.render(scene,camera);canvas.dataset.frames=String(++frames);}
 function animate(now){frame=0;if(disposed||!visible||document.hidden)return;const dt=last?Math.min((now-last)/1000,.05):0;last=now;time+=dt;root.rotation.y=reduced?0:Math.sin(time*.35)*.035;root.rotation.z=reduced?0:Math.sin(time*.26)*.012;neural.position.y=reduced?.62:.62+Math.sin(time*.7)*.035;draw();if(!reduced)frame=requestAnimationFrame(animate);}
 const wake=()=>{if(!disposed&&visible&&!frame){last=0;frame=requestAnimationFrame(animate);}};
 const ro=new ResizeObserver(resize);ro.observe(host);const io=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;if(visible)wake();else{cancelAnimationFrame(frame);frame=0;}},{threshold:.01});io.observe(host);
 const media=matchMedia('(prefers-reduced-motion: reduce)'),motion=()=>{reduced=media.matches;wake();};media.addEventListener('change',motion);
 const visibility=()=>{if(document.hidden){cancelAnimationFrame(frame);frame=0;}else wake();};document.addEventListener('visibilitychange',visibility);
 resize();await renderer.compileAsync(scene,camera);host.dataset.ready='true';wake();
 return()=>{disposed=true;cancelAnimationFrame(frame);ro.disconnect();io.disconnect();media.removeEventListener('change',motion);document.removeEventListener('visibilitychange',visibility);disposeTree(scene);env.dispose();renderer.dispose();renderer.forceContextLoss();canvas.remove();};
}
