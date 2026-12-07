import React, { useId } from 'react';
import { Link } from 'react-router-dom';
import { areas, areaCopy } from './content';
import './learning-hero.css';

const names = ['Digital thinking','Inventive minds','Confident voices','Thoughtful choices','Ideas into action','Stronger together'];
const directions=['Make a clear decision.','Test a useful design.','Reach your audience.','Understand the trade-off.','Consider someone’s need.','Value another perspective.'];
const shortNames = ['Digital','STEM','Voice','Money','Enterprise','Life skills'];

function SkillSculpture({ index }) {
 const id=useId().replace(/:/g,'');
 return <svg className={'nx-leaf-sculpture sculpture-'+index} viewBox="0 0 240 220" aria-hidden="true">
  <defs><linearGradient id={id} x1="0" y1="0" x2="1" y2="1"><stop stopColor="currentColor" stopOpacity=".85"/><stop offset="1" stopColor="currentColor" stopOpacity=".2"/></linearGradient></defs>
  <ellipse cx="120" cy="196" rx="78" ry="9" fill="currentColor" opacity=".08"/>
  {index===0&&<g fill="none" stroke="currentColor" strokeWidth="3"><rect x="42" y="45" width="95" height="95" rx="20" opacity=".2"/><rect x="69" y="69" width="95" height="95" rx="20" opacity=".5"/><rect x="96" y="93" width="95" height="95" rx="20" fill={'url(#'+id+')'} stroke="none"/><path d="m126 118-15 16 15 16m36-32 15 16-15 16m-14-39-10 46" stroke="var(--leaf-cutout)" strokeLinecap="round" strokeLinejoin="round"/></g>}
  {index===1&&<g fill={'url(#'+id+')'} stroke="currentColor" strokeWidth="1.5"><path d="m42 159 78-37 78 37-78 38Z" opacity=".3"/><path d="m42 123 78-37 78 37-78 38Z" opacity=".55"/><path d="m42 87 78-37 78 37-78 38Z"/><path d="M120 24v14m-75 4 11 9m139-9-11 9" fill="none" strokeWidth="3" strokeLinecap="round"/></g>}
  {index===2&&<g><path d="M53 66h104q22 0 22 22v37q0 22-22 22h-45l-31 29v-29H53q-22 0-22-22V88q0-22 22-22Z" fill={'url(#'+id+')'} opacity=".35"/><path d="M102 91h79q20 0 20 20v31q0 20-20 20h-21v22l-26-22h-32q-20 0-20-20v-31q0-20 20-20Z" fill={'url(#'+id+')'}/><g stroke="var(--leaf-cutout)" strokeWidth="4" strokeLinecap="round"><path d="M108 116h65m-65 16h42m-42 16h53"/></g></g>}
  {index===3&&<g><g fill={'url(#'+id+')'}><rect x="45" y="127" width="35" height="61" rx="8" opacity=".35"/><rect x="103" y="88" width="35" height="100" rx="8" opacity=".6"/><rect x="161" y="43" width="35" height="145" rx="8"/></g><path d="m53 103 61-46 29 6 47-40m-19 0h19v19" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/></g>}
  {index===4&&<g><path d="m120 31 72 43v84l-72 43-72-43V74Z" fill={'url(#'+id+')'} opacity=".3"/><path d="m120 62 48 29v56l-48 29-48-29V91Z" fill={'url(#'+id+')'}/><path d="m72 91 48 28 48-28m-48 28v57" fill="none" stroke="var(--leaf-cutout)" strokeOpacity=".5" strokeWidth="2"/><path d="m120 4 5 12 13 5-13 5-5 12-5-12-13-5 13-5Z" fill="currentColor"/></g>}
  {index===5&&<g fill="none" stroke="currentColor" strokeWidth="17">{[0,60,120].map((angle,i)=><ellipse key={angle} cx="120" cy="115" rx="78" ry="35" transform={'rotate('+angle+' 120 115)'} opacity={.35+i*.25}/>)}<circle cx="120" cy="115" r="13" fill="currentColor" stroke="none"/></g>}
 </svg>;
}

export default function LearningHero({ active, onSelect, heroRef }) {
 return <section className="shell nx-possibility-hero" ref={heroRef} aria-label="Explore six learning possibilities">
  <div className="nx-possibility-heading"><div><p className="nx-label">Learning areas / Grades 3–9</p><h1>Potential has<br/><em>more than one direction.</em></h1></div><div className="nx-possibility-intro"><p>Some minds build. Some voices lead. Every child has more to discover.</p><span>Six connected disciplines. A world to explore.</span></div></div>
  <div className="nx-possibility-gallery" role="group" aria-label="Choose a learning possibility">{areas.map(([slug,title],i)=><button type="button" key={slug} className={'nx-gallery-leaf'+(active===i?' is-active':'')} aria-label={title} aria-pressed={active===i} aria-controls="possibility-detail" onClick={()=>onSelect(i)}><span className="nx-leaf-heading">{shortNames[i]}</span><SkillSculpture index={i}/><span className="nx-leaf-copy"><strong>{names[i]}</strong><span>{active===i?directions[i]:'Discover this direction'}</span></span><span className="nx-leaf-selection" aria-hidden="true">{active===i?'Selected':'+'}</span></button>)}</div>
  <div className="nx-possibility-detail" id="possibility-detail"><div aria-live="polite"><span>Your next possibility</span><strong>{areas[active][1]}</strong></div><p>{directions[active]}</p><div className="nx-possibility-actions"><Link to={'/learning-areas/'+areas[active][0]} className="button">Explore this area</Link><a href="#learning-collection">Enter the skill studio</a></div></div>
 </section>;
}
