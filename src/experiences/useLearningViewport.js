import {useLayoutEffect} from 'react';
import useReveal from '../useReveal';

// Home's native proximity alignment and shared reveal utility, scoped to this route.
export default function useLearningViewport(ref){
 useReveal(ref,{items:'.ls-reveal',repeat:true});
 useLayoutEffect(()=>{
  const page=ref.current,html=document.documentElement,header=document.querySelector('.site-header'),media=matchMedia('(prefers-reduced-motion: reduce)');
  if(!page||!header)return;
  html.classList.add('learning-discovery-route');let frame=0;
  const sections=[...page.querySelectorAll('[data-ls-section]')];
  function measure(){frame=0;const h=header.getBoundingClientRect().height,available=innerHeight-h;html.style.setProperty('--ls-header',h+'px');page.style.setProperty('--ls-available',available+'px');const enabled=innerWidth>=1100&&available>=620&&!media.matches;html.classList.toggle('ls-proximity',enabled);sections.forEach(s=>s.toggleAttribute('data-ls-snap',enabled&&s.getBoundingClientRect().height<=available+1));}
  const schedule=()=>{if(!frame)frame=requestAnimationFrame(measure);};const observer=new ResizeObserver(schedule);[header,...sections].forEach(e=>observer.observe(e));measure();window.addEventListener('resize',schedule);media.addEventListener('change',schedule);
  return()=>{cancelAnimationFrame(frame);observer.disconnect();window.removeEventListener('resize',schedule);media.removeEventListener('change',schedule);html.classList.remove('learning-discovery-route','ls-proximity');html.style.removeProperty('--ls-header');};
 },[ref]);
}
