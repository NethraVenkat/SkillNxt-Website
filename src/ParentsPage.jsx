import React,{useEffect,useLayoutEffect,useRef} from 'react';
import {Link,useSearchParams} from 'react-router-dom';
import useReveal from './useReveal';
import Icon from './ProgramIcon';
import StationArt from './LearningStationArt';
import './parents-story.css';

const capabilities=[
 ['communication','A confident communicator','Express ideas clearly, listen thoughtfully and participate with growing confidence.','A child explaining her story board to attentive classmates'],
 ['technology','A technology-ready learner','Understand coding, AI and digital tools, and explore how to use them creatively and responsibly.','A learner working thoughtfully with a small programmable robot'],
 ['problem-solving','A creative problem solver','Approach challenges with curiosity, test possibilities and find the confidence to improve an idea.','A child carefully testing a handmade bridge'],
 ['money','A financially aware decision-maker','Understand money, saving and priorities, and practise making thoughtful everyday choices.','A learner considering coins, savings and everyday priorities'],
 ['enterprise','An entrepreneurial thinker',"Notice everyday problems, understand people's needs and develop ideas that could be useful.",'A teenager explaining an idea for a shared book shelf'],
 ['collaboration','A resilient, collaborative individual','Work with others, adapt to change and learn from feedback with empathy and self-awareness.','Students discussing and improving a shared project']
];
const bands=[
 {range:'3–5',title:'Discover & Explore',text:'Build curiosity, communication, creativity and everyday awareness through guided learning.',points:['Confidence to ask questions','Curiosity about how things work','Everyday money awareness','Sharing ideas with others'],image:'communication',alt:'Younger learners sharing a story and listening to one another',note:'A foundation in curiosity and confidence.'},
 {range:'6–7',title:'Build & Experiment',text:'Develop practical understanding, independence and confidence through increasingly meaningful challenges.',points:['Logical and creative thinking','Exploring coding and emerging technologies','Thoughtful budgeting decisions','Effective collaboration'],image:'technology',alt:'A middle-grade learner exploring a programmable robot',note:'More independence. More room to experiment.'},
 {range:'8–9',title:'Apply & Innovate',text:'Connect knowledge with real-world challenges and strengthen the foundation for future choices.',points:['Purposeful technology use','Entrepreneurial thinking','Financial decision-making','Communication and leadership'],image:'collaboration',alt:'Older students exchanging ideas around a shared project',note:'Connecting ideas with the world around them.'}
];
const questions=[

 ['How does SkillNxT complement school education?','SkillNxT builds on what children learn in school. Practical projects, discussion, teamwork and reflection create opportunities to apply knowledge across technology, communication, money and life skills. It supports academic learning rather than replacing the school curriculum.'],
 ['Does my child need previous coding or robotics knowledge?','The learning journey develops progressively. Grades 3–5 introduce simple coding and first ideas about technology, while later grade bands explore more structured projects. Ask your school or the SkillNxT team which starting point suits your child’s experience.'],
 ['Is the program suitable for different age groups?','SkillNxT is designed for Grades 3–9, with three stages: Discover & Explore, Build & Experiment, and Apply & Innovate. The emphasis and complexity develop with the grade band.'],
 ['What skills does SkillNxT focus on?','Six connected areas: AI, Coding & Digital Skills; Robotics, STEM & Innovation; Communication & Leadership; Financial Literacy; Entrepreneurship & Business; and Life Skills & Emotional Intelligence. Together, they offer different ways to think, create and contribute.'],
 ['How can I understand my child’s learning progress?','Projects, presentations, observations and a child’s own reflections can offer useful evidence of learning. Ask your child what they tried, what changed and what they would do next. Confirm with your school how learning is shared with families; reporting arrangements should be discussed with the school or SkillNxT team.'],
 ['How can my child access the program through their school?','SkillNxT is planned with schools around their grade bands, learning goals and implementation arrangements. Ask your school whether the program is available, or contact SkillNxT to discuss the appropriate next step.'],
 ['What makes SkillNxT different from regular extracurricular classes?','SkillNxT connects technology, communication, creativity, financial literacy, entrepreneurship and life skills through a structured learning journey. Children explore how these skills work together and how they can apply them in everyday situations.']
];
function Photo({name,alt,hero=false,className=''}){return <img className={className} src={'/parents/'+name+'-960.webp'} srcSet={'/parents/'+name+'-640.webp 640w, /parents/'+name+'-960.webp 960w'+(hero?', /parents/'+name+'-1440.webp 1440w':'')} sizes={hero?'(max-width:900px) 100vw, 52vw':'(max-width:650px) 100vw, (max-width:1000px) 50vw, 33vw'} width="1536" height="1024" alt={alt} loading={hero?'eager':'lazy'} fetchPriority={hero?'high':undefined} decoding="async"/>;}
function Heading({label,title,text}){return <div className="ps-heading">{label&&<p className="ps-eyebrow">{label}</p>}<h2>{title}</h2>{text&&<p>{text}</p>}</div>;}

// The shared Home reveal utility runs on inner surfaces, never on section geometry.
function useParentsViewport(ref){
 useReveal(ref,{items:'.ps-reveal',repeat:true});
 useLayoutEffect(()=>{
  const page=ref.current,header=document.querySelector('.site-header'),html=document.documentElement,media=matchMedia('(prefers-reduced-motion: reduce)');if(!page||!header)return;
  let frame=0;
  const sections=[...page.querySelectorAll('[data-ps-section]')];
  const number=value=>parseFloat(value)||0;
  const verticalBox=element=>{const style=getComputedStyle(element);return number(style.paddingTop)+number(style.paddingBottom)+number(style.borderTopWidth)+number(style.borderBottomWidth);};
  html.classList.add('parents-story-route');
  const measure=()=>{
   frame=0;
   const available=innerHeight-header.getBoundingClientRect().height;
   const desktop=innerWidth>=1100&&available>=620;
   page.style.setProperty('--ps-available',available+'px');
   // Size the three card rows from their real heading, text and box dimensions.
   // Text sets the minimum. Short screens retain natural content flow.
   const capability=page.querySelector('.ps-capabilities');
   const grid=capability.querySelector('.ps-capability-grid');
   const heading=capability.querySelector('.ps-heading');
   const boundary=capability.firstElementChild;
   const cards=[...grid.children];
   const cardBox=verticalBox(cards[0]);
   const minimumRow=Math.max(124+cardBox,...cards.map(card=>card.querySelector('.ps-card-copy').getBoundingClientRect().height+cardBox));
   const fixedSpace=verticalBox(capability)+heading.getBoundingClientRect().height+number(getComputedStyle(boundary).rowGap)+2*number(getComputedStyle(grid).rowGap);
   const rowSpace=(available-fixedSpace)/3;
   const imageHeight=desktop&&rowSpace>=minimumRow?Math.min(248,rowSpace-cardBox):Math.max(124,Math.min(176,available*.17));
   page.style.setProperty('--ps-capability-art-height',imageHeight+'px');
   let snapCount=0;
   sections.forEach(section=>{
    const natural=section.firstElementChild.getBoundingClientRect().height+verticalBox(section);
    const fits=natural<=available+1;
    // Only reserve a screen for a composition that already occupies most of it.
    // Short editorial sections remain content-led instead of gaining large empty tails.
    const balanced=section.classList.contains('ps-hero')||section.classList.contains('ps-why')||section.classList.contains('ps-capabilities')||available-natural<=natural*.2;
    const fit=desktop&&fits&&balanced&&!section.classList.contains('ps-closing');
    section.toggleAttribute('data-ps-fit',fit);
    const snap=fit&&!media.matches;
    section.toggleAttribute('data-ps-snap',snap);
    if(snap)snapCount++;
   });
   html.classList.toggle('parents-story-proximity',snapCount>0);
  };
  const schedule=()=>{if(!frame)frame=requestAnimationFrame(measure);};
  const observer=new ResizeObserver(schedule);
  [header,...sections.map(section=>section.firstElementChild)].forEach(element=>observer.observe(element));
  measure();
  window.addEventListener('resize',schedule,{passive:true});media.addEventListener('change',schedule);
  return()=>{cancelAnimationFrame(frame);observer.disconnect();window.removeEventListener('resize',schedule);media.removeEventListener('change',schedule);html.classList.remove('parents-story-route','parents-story-proximity');};
 },[ref]);
 useEffect(()=>{const main=ref.current?.closest('main'),title=ref.current?.querySelector('h1');if(!main||!title)return;title.tabIndex=-1;const redirect=()=>{if(document.activeElement===main)title.focus({preventScroll:true});};main.addEventListener('focus',redirect);redirect();return()=>main.removeEventListener('focus',redirect);},[ref]);
}

export default function ParentsStory(){
 const page=useRef(null),tabs=useRef([]);useParentsViewport(page);
 const [params,setParams]=useSearchParams(),raw=Number(params.get('grade')),grade=Number.isInteger(raw)&&raw>=0&&raw<=2?raw:0,band=bands[grade];
 const select=(i,focus=false)=>{setParams(previous=>{const next=new URLSearchParams(previous);next.set('grade',String(i));return next;},{replace:false,preventScrollReset:true});if(focus)tabs.current[i]?.focus({preventScroll:true});};
 return <div className="nx-page nx-parents parents-story" ref={page}>
  <section className="ps-section ps-hero" id="parents-introduction" data-ps-section><div className="ps-boundary ps-hero-grid ps-reveal"><div className="ps-hero-copy"><p className="ps-eyebrow">For the possibilities ahead</p><h1>The future is theirs.<br/><em>Let’s prepare them for it.</em></h1><p className="ps-lead">Beyond marks and textbooks, give your child the confidence, creativity and practical skills to navigate a changing world.</p><p className="ps-program-note">Career readiness program for Grades 3–9</p><a className="button" href="#parent-discover">Explore your child’s learning journey <Icon name="arrow"/></a><Link className="ps-text-link" to="/about">Discover SkillNxT <Icon name="arrow"/></Link></div><figure className="ps-hero-photo"><Photo name="hero-father" hero alt="An Indian father listening with pride as his daughter explains a handmade wooden moving model"/><figcaption>Room to explore. Confidence to share.</figcaption></figure></div></section>
  <section className="ps-section ps-why" id="parents-purpose" data-ps-section><div className="ps-boundary ps-reveal"><div className="ps-purpose-header"><Heading label="Alongside academic learning" title={<>Good grades matter.<br/>So does what comes next.</>} text="Children need more than knowledge alone. They need the confidence to apply it, the curiosity to explore new possibilities and the ability to make thoughtful decisions."/><img className="ps-purpose-photo" src="/parents/support-conversation.webp" width="960" height="640" alt="A parent listening as a child confidently shares an idea" loading="lazy"/></div><div className="ps-benefits">{[['Confidence to express themselves','Help children communicate their ideas, ask questions and participate meaningfully.',2],['Ability to think independently','Encourage curiosity, creativity and practical thinking when facing unfamiliar challenges.',1],['Preparation for everyday life','Develop awareness of money, teamwork, technology and responsible decision-making.',5]].map(([title,text,art],i)=><article key={title}><div className="ps-benefit-art"><StationArt index={art}/></div><div className="ps-benefit-copy"><h3>{title}</h3><p>{text}</p></div></article>)}</div></div></section>
  <section className="ps-section ps-capabilities" id="parents-capabilities" data-ps-section><div className="ps-boundary ps-reveal"><Heading label="Capabilities for a changing world" title="More than a good student. A capable individual." text="Six connected learning areas are designed to help children build capabilities that extend beyond the classroom."/><div className="ps-capability-grid">{capabilities.map(([image,title,text,alt],i)=><article key={image}><div className="ps-card-image"><Photo name={image} alt={alt}/></div><div className="ps-card-copy"><h3>{title}</h3><p>{text}</p></div></article>)}</div></div></section>
  <section className="ps-section ps-progression" id="parent-discover" data-ps-section><div className="ps-boundary ps-reveal"><Heading label="Grades 3–9" title="Growing with every stage." text="A connected learning journey that develops alongside your child’s age, understanding and confidence."/><div className="ps-grade-tabs" role="tablist" aria-label="Choose your child’s grade band">{bands.map((b,i)=><button ref={el=>tabs.current[i]=el} key={b.range} type="button" role="tab" id={'parent-grade-'+i} aria-selected={grade===i} aria-controls="parent-grade-panel" tabIndex={grade===i?0:-1} onClick={()=>select(i)} onKeyDown={e=>{let next;if(e.key==='ArrowRight')next=(i+1)%3;if(e.key==='ArrowLeft')next=(i+2)%3;if(e.key==='Home')next=0;if(e.key==='End')next=2;if(next!==undefined){e.preventDefault();select(next,true);}}}><span>Grades {b.range}</span><strong>{b.title}</strong><Icon name={grade===i?'check':'arrow'}/></button>)}</div><div className="ps-grade-panel" id="parent-grade-panel" role="tabpanel" aria-labelledby={'parent-grade-'+grade}><div className="ps-grade-image"><Photo key={band.image} name={band.image} alt={band.alt}/></div><div className="ps-grade-copy"><p className="ps-eyebrow">{band.note}</p><h3>{band.title}</h3><p>{band.text}</p><ul>{band.points.map(point=><li key={point}><Icon name="check"/>{point}</li>)}</ul><Link className="button" to={'/programs?grade='+grade+'#grade-studio'}>Explore this grade band <Icon name="arrow"/></Link></div></div></div></section>
  <section className="ps-section ps-faq" id="parents-questions" data-ps-section><div className="ps-boundary ps-faq-grid ps-reveal"><div><Heading label="A little clarity for your next step" title="Your questions matter." text="A meaningful choice begins with understanding how the program fits your child and their school."/><aside className="ps-support-card">
    <img src="/parents/parent-support.webp" width="960" height="640" alt="A parent listening as her child explains an idea at home" loading="lazy"/>
    <div className="ps-support-content">
     <h3>Let’s talk about your child’s future.</h3>
     <p>Have questions about the program, grade levels or availability at your school? Our team is here to help.</p>
     <a className="ps-support-email" href="mailto:info@skillnxt.in"><svg className="site-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 6 9 7 9-7"/></svg>info@skillnxt.in</a>
     <a className="button" href="mailto:info@skillnxt.in?subject=Parent%20enquiry">Talk to our team <Icon name="arrow"/></a>
    </div>
   </aside></div><div className="ps-answers">{questions.map(([q,a],i)=><details key={q} name="parent-questions" open={i===0?true:undefined}><summary>{q}<span aria-hidden="true">+</span></summary><p>{a}</p></details>)}</div></div></section>
  <section className="ps-section ps-closing" id="parents-next-step" data-ps-section><div className="ps-boundary ps-closing-surface ps-reveal"><div><h2>Give their potential a head start.</h2><p>Help your child build the confidence, mindset and capabilities for a world full of possibilities.</p><small>Explore the journey, then speak with your school or the SkillNxT team about access.</small></div><div className="ps-closing-actions"><Link className="button" to="/programs">Explore the program <Icon name="arrow"/></Link><a className="ps-closing-link" href="mailto:info@skillnxt.in?subject=Parent%20enquiry">Talk to SkillNxT <Icon name="arrow"/></a></div></div></section>
 </div>;
}
