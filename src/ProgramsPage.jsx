import React,{useEffect,useRef,useState} from 'react';
import {Link,useSearchParams,useLocation,useNavigate} from 'react-router-dom';
import {grades,approach} from './content';
import LearningPathStudio from './experiences/LearningPathStudio';
import AchievementRail from './AchievementRail';
import Icon from './ProgramIcon';
import {rhythmArt} from './programAssets';
import useReveal from './useReveal';
import './programs-premium.css';

function ProgramViewport({children}){
 const ref=useRef(null),{search}=useLocation();
 useReveal(ref,{items:'.program-hero > .program-reveal-surface, #achievements > .program-reveal-surface, #learning-rhythm > .program-reveal-surface, #partnership > .program-reveal-surface',repeat:true});
 useEffect(()=>{
  const page=ref.current,header=document.querySelector('header');
  if(!page||!header)return;
  const root=document.documentElement,media=matchMedia('(prefers-reduced-motion: reduce)');
  const sections=[...page.querySelectorAll('.program-hero,#grade-studio,#program-decision,#achievements,#learning-rhythm')];
  const cta=page.querySelector('#partnership');
  let frame=0;
  root.classList.add('programs-route');
  const measure=()=>{
   frame=0;
   const height=header.getBoundingClientRect().height,available=innerHeight-height;
   page.style.setProperty('--program-available-height',available+'px');
   const enabled=innerWidth>=1101&&available>=580&&!media.matches;
   root.classList.toggle('programs-proximity',enabled);
   for(const section of sections){
    const clearance=0;
    section.toggleAttribute('data-program-snap',enabled&&section.getBoundingClientRect().height+height+clearance<=innerHeight+1);
   }
   const rhythm=page.querySelector('#learning-rhythm');
   if(rhythm&&cta)rhythm.dataset.finalComposition=String(cta.getBoundingClientRect().bottom-rhythm.getBoundingClientRect().top<=available+1);
  };
  const schedule=()=>{if(!frame)frame=requestAnimationFrame(measure);};
  measure();
  const observer=new ResizeObserver(schedule);observer.observe(header);sections.forEach(section=>observer.observe(section));if(cta)observer.observe(cta);
  window.addEventListener('resize',schedule,{passive:true});media.addEventListener('change',schedule);
  return()=>{cancelAnimationFrame(frame);observer.disconnect();window.removeEventListener('resize',schedule);media.removeEventListener('change',schedule);root.classList.remove('programs-route','programs-proximity');};
 },[search]);
 // Shared route navigation focuses main. Give Programs its semantic page title,
 // rather than retaining a focus frame around the complete document.
 useEffect(()=>{const main=ref.current?.closest('main'),title=ref.current?.querySelector('h1');if(!main||!title)return;title.tabIndex=-1;const focusTitle=()=>{if(document.activeElement===main)title.focus({preventScroll:true});};let frame=requestAnimationFrame(focusTitle);const redirect=()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(focusTitle);};main.addEventListener('focus',redirect);return()=>{cancelAnimationFrame(frame);main.removeEventListener('focus',redirect);};},[]);
 return <div ref={ref} className="nx-page nx-programs programs-premium">{children}</div>;
}
export default function ProgramsExperience(){
 const [params,setParams]=useSearchParams(),grade=Math.min(2,Math.max(0,Math.trunc(Number(params.get('grade')))||0));
 const [step,setStep]=useState(0),route=useLocation(),navigate=useNavigate();
 useEffect(()=>{if(route.pathname==='/programs/')navigate({pathname:'/programs',search:route.search,hash:route.hash},{replace:true,preventScrollReset:true});},[route.pathname,route.search,route.hash,navigate]);

 return <ProgramViewport>
  <section className="nx-studio program-hero" id="program-introduction"><div className="shell nx-studio-grid program-reveal-surface"><div className="program-hero-copy"><p className="nx-label">Career Readiness Program · Grades 3–9</p><h1>Practical skills.<br/><em>Lasting possibilities.</em></h1><p>A structured Career Readiness Program that connects technology, communication and life skills through purposeful, age-appropriate projects.</p><a className="button" href="#grade-studio">Find your starting point <Icon name="arrow"/></a><div className="nx-studio-tags">{[['build','Make things'],['search','Test ideas'],['collaborate','Grow together']].map(([icon,text])=><span key={text}><Icon name={icon}/>{text}</span>)}</div></div><figure className="nx-studio-art program-hero-art"><img src="/programs-project-studio.png" alt="Project notebook with a robotics prototype, paper engineering model and planning tools" width="1536" height="1024" fetchPriority="high"/><figcaption>Explore. Apply. Reflect. Progress.</figcaption></figure></div></section>
  <LearningPathStudio key={grade} grade={grade} intro={<><div className="program-section-heading"><h2>Same curiosity. New possibilities.</h2><p>Explore how practical learning develops across Grades 3 to 9.</p></div><div className="nx-grade-tabs" role="group" aria-label="Choose grade band">{grades.map(([range,title],i)=><button key={range} aria-pressed={grade===i} onClick={()=>setParams(previous=>{const next=new URLSearchParams(previous);next.set('grade',i);return next;},{preventScrollReset:true})}><span className="program-grade-symbol"><Icon name={['search','build','idea'][i]}/></span><span><small>Grades {range}</small><strong>{title}</strong></span><span className="program-grade-check" aria-hidden="true">{grade===i?'✓':''}</span></button>)}</div></>}/>
  <AchievementRail/>
  <section className="nx-method" id="learning-rhythm"><div className="shell program-reveal-surface"><div className="program-section-heading"><p className="nx-label">The learning rhythm</p><h2>From “what if” to “I made this.”</h2></div><div className="nx-method-grid"><div className="nx-method-tabs" role="group" aria-label="Learning approach">{approach.map(([title,tag],i)=><button key={title} aria-pressed={step===i} onClick={()=>setStep(i)}><Icon name={['search','create','collaborate','reflect'][i]}/><span><strong>{title}</strong><small>{tag}</small></span><span className="program-rhythm-indicator" aria-hidden="true">{step===i?'✓':''}</span></button>)}</div><article className="nx-method-note" aria-live="polite">{approach.map((item,i)=><div className={'program-rhythm-content'+(step===i?' is-active':'')} key={i} aria-hidden={step!==i} inert={step!==i?true:undefined}><img className="program-rhythm-art" src={rhythmArt[i].src} alt={rhythmArt[i].alt} width="1536" height="1024" loading="lazy"/><div><h3>{item[1]}</h3><p>{item[2]}</p><blockquote>{item[3]}</blockquote></div></div>)}</article></div></div></section>
  <section className="nx-endcap shell program-endcap" id="partnership"><div className="program-reveal-surface"><h2>Plan the progression with us.</h2><p>Talk through your school’s grade bands, learning goals and timetable.</p></div><Link className="button program-reveal-surface" to="/contact">Start a conversation <Icon name="arrow"/></Link></section>
 </ProgramViewport>;
}
