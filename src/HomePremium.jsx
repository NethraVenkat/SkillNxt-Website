import React,{useEffect,useId,useState,useRef} from 'react';
import {trackEvent} from './analytics';

export function ReadinessScene(){
 const scene=useRef(null);
 useEffect(()=>{
  const element=scene.current;if(!element)return;
  const media=matchMedia('(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)');
  let frame=0,point=null;
  const reset=()=>{cancelAnimationFrame(frame);frame=0;element.style.removeProperty('--scene-x');element.style.removeProperty('--scene-y');};
  const observer=new IntersectionObserver(([entry])=>{element.classList.toggle('is-visible',entry.isIntersecting);if(!entry.isIntersecting)reset();},{threshold:.05});observer.observe(element);
  const move=e=>{if(!media.matches||!element.classList.contains('is-visible'))return;point={x:e.clientX,y:e.clientY};if(frame)return;frame=requestAnimationFrame(()=>{frame=0;const r=element.getBoundingClientRect();element.style.setProperty('--scene-x',((Math.max(0,Math.min(1,(point.x-r.left)/r.width))-.5)*5).toFixed(2)+'deg');element.style.setProperty('--scene-y',((.5-Math.max(0,Math.min(1,(point.y-r.top)/r.height)))*3).toFixed(2)+'deg');});};
  const banner=element.closest('.future-banner');banner.addEventListener('pointermove',move,{passive:true});banner.addEventListener('pointerleave',reset);media.addEventListener('change',reset);
  return()=>{observer.disconnect();banner.removeEventListener('pointermove',move);banner.removeEventListener('pointerleave',reset);media.removeEventListener('change',reset);reset();};
 },[]);
 return <div ref={scene} className="readiness-scene animated-readiness" aria-hidden="true">
  <span className="readiness-ground robot-ground"/><span className="readiness-ground rocket-ground"/>
  <span className="readiness-robot robot-rig"><span className="robot-presence"><img src="/future-area-1.webp" alt="" width="96" height="96" loading="lazy"/><span className="robot-antenna-light"/><span className="robot-blink blink-left"/><span className="robot-blink blink-right"/></span></span>
  <span className="readiness-rocket rocket-rig"><span className="rocket-hover"><img src="/closing-rocket-matched-v2.png" alt="" width="1024" height="1536" loading="lazy"/><span className="rocket-engine-light"/></span></span>
 </div>;
}

// Depth follows the pointer only on precise-pointer devices. No idle animation.
export function useSurfaceDepth(ref){
 useEffect(()=>{
  const root=ref.current;if(!root)return;
  const media=window.matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
  let frame=0,active=null,point=null;
  const reset=()=>{if(active){active.style.removeProperty('--surface-x');active.style.removeProperty('--surface-y');active.style.removeProperty('--light-x');active.style.removeProperty('--light-y');}active=null;};
  const move=event=>{
   if(!media.matches)return;
   const target=event.target.closest('.future-capabilities .flip-card,.future-areas .future-area');
   if(!target||!root.contains(target)){reset();return;}
   if(active!==target){reset();active=target;}
   point={x:event.clientX,y:event.clientY};if(frame)return;
   frame=requestAnimationFrame(()=>{frame=0;if(!active||!point)return;const box=active.getBoundingClientRect(),x=Math.max(0,Math.min(1,(point.x-box.left)/box.width)),y=Math.max(0,Math.min(1,(point.y-box.top)/box.height));active.style.setProperty('--surface-x',((.5-y)*4).toFixed(2)+'deg');active.style.setProperty('--surface-y',((x-.5)*5).toFixed(2)+'deg');active.style.setProperty('--light-x',(x*100).toFixed(1)+'%');active.style.setProperty('--light-y',(y*100).toFixed(1)+'%');});
  };
  root.addEventListener('pointermove',move,{passive:true});root.addEventListener('pointerleave',reset);media.addEventListener('change',reset);
  return()=>{root.removeEventListener('pointermove',move);root.removeEventListener('pointerleave',reset);media.removeEventListener('change',reset);cancelAnimationFrame(frame);reset();};
 },[ref]);
}

export function HomeFaq({items}){
 const [opened,setOpened]=useState(0),id=useId();
 return <div className="home-faq-list premium-faq-list">{items.map(([question,answer],index)=>{const open=opened===index,questionId=id+'-q-'+index,answerId=id+'-a-'+index;return <article className={'premium-faq-item'+(open?' is-open':'')} key={question}><h3><button type="button" id={questionId} aria-expanded={open} aria-controls={answerId} onClick={()=>{setOpened(open?-1:index);if(!open)trackEvent('faq_open',{question});}}><span>{question}</span><span className="faq-indicator" aria-hidden="true"/></button></h3><div className="premium-faq-answer" id={answerId} role="region" aria-labelledby={questionId} aria-hidden={!open} inert={!open}><div><p>{answer}</p></div></div></article>;})}</div>;
}
