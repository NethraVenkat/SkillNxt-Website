import React,{useEffect,useRef,useState} from 'react';
import {Link,useSearchParams} from 'react-router-dom';
import {areas,areaGuides} from './content';
import Icon from './ProgramIcon';
import LearningWorldLabs from './experiences/LearningWorldLabs';
import './learning-world.css';
import './learning-discovery.css';
import LearningScene from './experiences/LearningScene';
import StationArt from './LearningStationArt';
import './learning-refinement.css';
import useLearningViewport from './experiences/useLearningViewport';

export const learningStations=[
 ['Rule desk','A sorting rule','Test a material against a condition. Find out why an unknown input needs a person to check it.'],
 ['Model bench','A working opening','Adjust the opening and compare two objects. Check width before discussing clearance.'],
 ['Welcome point','A visitor announcement','Put directions in a useful order, then tailor the opening to your audience.'],
 ['Materials desk','A materials ledger','Allocate a sample ₹300 budget. Change quantities and see the balance update.'],
 ['Idea wall','A problem worth solving','Build a pitch around a real user, their problem, a practical benefit and the resources needed.'],
 ['Team table','A team conversation','Try two responses to a disagreement. Consider what each choice opens up next.']
];
const shortNames=['AI & Digital Skills','Robotics & STEM','Communication','Financial Literacy','Entrepreneurship','Life Skills'];
const icons=['digital','build','speak','money','enterprise','heart'];




function LabDialog({open,onClose,index}){
 const ref=useRef(null),trigger=useRef(null);
 useEffect(()=>{if(!open)return;const dialog=ref.current;trigger.current=document.activeElement;const overflow=document.body.style.overflow,padding=document.body.style.paddingRight;const gutter=innerWidth-document.documentElement.clientWidth;document.body.style.paddingRight=gutter?`${gutter}px`:padding;document.body.style.overflow='hidden';dialog.showModal();dialog.scrollTop=0;const head=dialog.querySelector('.lw-dialog-head'),measure=()=>dialog.style.setProperty('--lab-dialog-header',head.getBoundingClientRect().height+'px');measure();const observer=new ResizeObserver(measure);observer.observe(head);return()=>{observer.disconnect();dialog.close();document.body.style.overflow=overflow;document.body.style.paddingRight=padding;trigger.current?.focus({preventScroll:true});};},[open]);
 return <dialog ref={ref} className="lw-dialog" onKeyDown={e=>{if(e.key!=='Tab')return;const items=[...e.currentTarget.querySelectorAll('button:not([disabled]),[href],input:not([disabled]),select:not([disabled]),textarea:not([disabled]),summary,[tabindex="0"]')].filter(el=>el.getClientRects().length);const first=items[0],last=items.at(-1);if(e.shiftKey&&document.activeElement===first){e.preventDefault();last?.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first?.focus();}}} aria-labelledby="lw-lab-title" onCancel={onClose} onClose={onClose} onClick={e=>{if(e.target===e.currentTarget)onClose();}}><header className="lw-dialog-head"><div><p>{areas[index][1]}</p><h2 id="lw-lab-title">{learningStations[index][1]}</h2></div><button autoFocus type="button" aria-label="Close lab" onClick={onClose}><Icon name="close"/></button></header><div className="lw-dialog-body">{open&&<LearningWorldLabs key={index} index={index}/>}</div></dialog>;
}

export default function LearningWorld(){
 const [params,setParams]=useSearchParams();const selected=Number(params.get('station')||0),active=Number.isInteger(selected)&&selected>=0&&selected<6?selected:0;
 const [open,setOpen]=useState(false),page=useRef(null);useLearningViewport(page);
 const choose=i=>setParams({station:String(i)},{replace:true,preventScrollReset:true});
 const kinds=['sort','fit','communication','finance','idea','team'];
 return <div className="learning-world learning-discovery" ref={page}>
 <section className="lw-hero lw-boundary" data-ls-section><div className="ls-hero-inner ls-reveal"><div className="lw-hero-copy"><p className="lw-eyebrow">Six connected learning areas · Grades 3–9</p><h1>Every kind of potential<br/><em>belongs here.</em></h1><p className="lw-intro">Every child has different strengths. Our six connected learning areas help students think, create, communicate and solve real-world problems together.</p><nav className="lw-subjects" aria-label="Explore a learning area">{shortNames.map((name,i)=><a key={name} href={'?station='+i+'#learning-collection'} onClick={e=>{e.preventDefault();choose(i);document.querySelector('#learning-collection')?.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});}}><Icon name={icons[i]}/><span>{name}</span><Icon name="arrow"/></a>)}</nav><a className="button" href="#learning-collection">Explore the interactive studio <Icon name="arrow"/></a></div><div className="ls-hero-scene"><LearningScene kind="approved-hero" state={{active}} onSelect={choose} paused={open} label="Six connected learning workstations around a lower-waste school fair pavilion"/></div></div></section>
 <section className="lw-studio lw-boundary" id="learning-collection" data-ls-section><div className="ls-reveal"><div className="lw-section-heading"><h2>Explore six skills. Solve one challenge.</h2><p>Explore how six different skills contribute to a lower-waste school fair.</p></div><div className="lw-workspace"><div className="ls-fair-workspace"><div className="lw-map-caption"><span>The lower-waste fair</span><span>Choose a station</span></div><LearningScene kind="fair" state={{active}} onSelect={choose} paused={open} label="Selectable three-dimensional fair stations connected to one central pavilion"/><div className="ls-station-selectors" role="group" aria-label="Learning stations">{learningStations.map(([name],i)=><button key={name} aria-pressed={active===i} onClick={()=>choose(i)}><StationArt index={i}/><strong>{name}</strong><small>{active===i?'✓ Selected':shortNames[i]}</small></button>)}</div></div><article className="lw-detail" aria-live="polite"><div className="lw-detail-context"><p className="lw-eyebrow">{areas[active][1]}</p><span className="lw-context">Station 0{active+1} / {learningStations[active][0]}</span></div><div className="ls-station-summary"><h3>{learningStations[active][1]}</h3><p>{learningStations[active][2]}</p></div><div className="ls-activity-preview"><LearningScene key={active} kind={kinds[active]} state={{rule:'Paper',item:'Plastic',gap:8,object:'Paper cup',counts:[1,1,0],choice:null,completed:[false,false,false,false]}} paused={open} label={'Preview: '+learningStations[active][1]}/></div><div className="lw-question"><span>Think about this</span><strong>{areaGuides[active].challenge}</strong></div><div className="lw-detail-actions"><button className="button" onClick={()=>setOpen(true)}>Try this lab <Icon name="arrow"/></button><Link to={'/learning-areas/'+areas[active][0]}>Explore learning area <Icon name="external"/></Link></div></article></div><p className="lw-footnote">Choose a station, then try its working activity. No account needed.</p></div></section>
 <section className="lw-endcap lw-boundary" data-ls-section><div className="ls-reveal ls-endcap-inner"><div><h2>Different strengths. Shared possibilities.</h2><p>Discover how six connected learning areas prepare children to think, create and contribute.</p></div><Link className="button" to="/programs">Explore the program <Icon name="arrow"/></Link></div></section><LabDialog open={open} onClose={()=>setOpen(false)} index={active}/>
 </div>;
}
