import React,{useEffect,useRef,useState} from 'react';
import {Link,useLocation} from 'react-router-dom';
import Icon from './ProgramIcon';
import {trackEvent} from './analytics';
import './faq-page.css';

// Page-specific concise answers, checked against the existing program,
// Schools, Parents, Beyond and guest resource information.
const questions=[
  {id:'what-is-skillnxt',question:'What is SkillNxT?',answer:'SkillNxT is a Career Readiness Program that helps school students develop practical, technological and essential life skills alongside academics.',audience:'all',keywords:'program technology communication money business life skills'},
  {id:'grades',question:'Which grades is the program designed for?',answer:'SkillNxT is designed for students in Grades 3 to 9, with learning structured according to their age and grade.',audience:'all',keywords:'age primary middle school 3-9'},
  {id:'skills',question:'What skills will students develop?',answer:'Students explore AI and digital skills, robotics and STEM, communication, leadership, financial literacy, entrepreneurship and emotional intelligence.',audience:'all',keywords:'coding technology money business life skills six areas'},
  {id:'coding',question:'Is SkillNxT only a coding program?',answer:'No. Coding is one part of a broader program focused on technology, business, communication and everyday life skills.',audience:'parents',keywords:'coding class six areas'},
  {id:'learning',question:'How does the program work?',answer:'Students develop practical knowledge and future-ready capabilities through structured, age-appropriate learning. The public resource library also offers guest access without an account.',audience:'all',keywords:'activities projects discussion reflection resources account guest learn'},
  {id:'curriculum',question:'Does SkillNxT replace the school curriculum?',answer:"No. SkillNxT is designed to complement the school's existing academic curriculum.",audience:'schools',keywords:'subjects exams academics replace'},
  {id:'timetable',question:'How does the program fit into the school timetable?',answer:"The program's delivery and schedule are planned in coordination with each school.",audience:'schools',keywords:'schedule implementation delivery'},
  {id:'progress',question:"How can parents understand their child's progress?",answer:'Student development can be discussed through participation, learning evidence, feedback and demonstrated capabilities.',audience:'parents',keywords:'progress observation projects presentations reflection'},
  {id:'beyond-classroom',question:'Are there opportunities beyond the classroom?',answer:'Students may explore showcases, inter-school challenges, industry interactions and educational visits, depending on school arrangements and availability.',audience:'all',keywords:'industry visits guaranteed partnerships showcases challenges'},
  {id:'partnership',question:'How can our school partner with SkillNxT?',answer:'School representatives can contact the SkillNxT team to discuss their requirements and suitable implementation.',audience:'schools',keywords:'contact partnership start goals'}
];
const filters=[['all','All Questions'],['schools','For Schools'],['parents','For Parents']];
const normalise=value=>value.trim().toLowerCase().replace(/\s+/g,' ');

export default function FaqPage(){
  const [query,setQuery]=useState(''),[audience,setAudience]=useState('all'),[opened,setOpened]=useState(null);
  const {hash}=useLocation(),search=useRef(null),buttons=useRef(new Map());
  const words=normalise(query),filtered=Boolean(words)||audience!=='all';
  const shown=questions.filter(item=>(audience==='all'||item.audience==='all'||item.audience===audience)&&(!words||normalise(item.question+' '+item.answer+' '+item.keywords).includes(words)));
  const stacks=shown.length<=2?[shown]:[shown.slice(0,Math.ceil(shown.length/2)),shown.slice(Math.ceil(shown.length/2))];
  useEffect(()=>{if(opened&&!shown.some(item=>item.id===opened))setOpened(null);},[query,audience]);
  useEffect(()=>{
    const id=hash.slice(1).replace(/^faq-/,'');
    if(!questions.some(item=>item.id===id))return;
    setQuery('');setAudience('all');setOpened(id);
    let frame,cancelled=false;
    document.fonts.ready.then(()=>{frame=requestAnimationFrame(()=>{if(!cancelled)document.getElementById('faq-'+id)?.scrollIntoView({block:'start',behavior:'instant'});});});
    return()=>{cancelled=true;cancelAnimationFrame(frame);};
  },[hash]);
  const clear=()=>{setQuery('');setAudience('all');search.current?.focus({preventScroll:true});};
  const toggle=item=>{setOpened(opened===item.id?null:item.id);if(opened!==item.id)trackEvent('faq_open',{question:item.question});};
  const navigate=(event,index)=>{
    let next;if(event.key==='ArrowDown')next=(index+1)%shown.length;if(event.key==='ArrowUp')next=(index+shown.length-1)%shown.length;if(event.key==='Home')next=0;if(event.key==='End')next=shown.length-1;
    if(next!==undefined){event.preventDefault();buttons.current.get(shown[next].id)?.focus();}
  };
  return <div className="faq-refined">
    <div className="shell fq-boundary">
      <section className="fq-intro" aria-labelledby="faq-title">
        <h1 id="faq-title">Frequently Asked Questions<span>.</span></h1>
        <p>Everything schools and parents need to know about SkillNxT.</p>
        <div className="fq-toolbar"><label className="fq-search"><span className="fq-sr-only">Search your questions</span><Icon name="search"/><input ref={search} type="search" value={query} onChange={event=>setQuery(event.target.value)} placeholder="Search your questions..." aria-controls="faq-questions"/></label>
        <div className="fq-tools"><div className="fq-filters" role="group" aria-label="Show questions for">{filters.map(([value,label])=><button type="button" key={value} aria-pressed={audience===value} onClick={()=>setAudience(value)}>{label}</button>)}</div>{filtered&&shown.length>0&&<button type="button" className="fq-clear" onClick={clear}>Clear Search</button>}</div></div>
      </section>

      <section className="fq-questions" id="faq-questions" aria-label="Frequently asked questions">
        {filtered&&<p className="fq-count" role="status">{shown.length} {shown.length===1?'question':'questions'} found</p>}
        <div className={"fq-list"+(shown.length<=2?" fq-few":"")}>{stacks.map((stack,column)=><div className="fq-stack" key={column}>{stack.map(item=>{const index=shown.findIndex(question=>question.id===item.id);const open=opened===item.id;return <article className={'fq-item'+(open?' is-open':'')} id={'faq-'+item.id} key={item.id}>
          <h2><button type="button" ref={node=>{if(node)buttons.current.set(item.id,node);else buttons.current.delete(item.id);}} id={'fq-question-'+item.id} aria-expanded={open} aria-controls={'fq-answer-'+item.id} onClick={()=>toggle(item)} onKeyDown={event=>navigate(event,index)}><span>{item.question}</span><span className="fq-indicator" aria-hidden="true"/></button></h2>
          <div className="fq-answer" id={'fq-answer-'+item.id} role="region" aria-labelledby={'fq-question-'+item.id} aria-hidden={!open} inert={!open}><div><p>{item.answer}</p></div></div>
        </article>;})}</div>)}</div>
        {!shown.length&&<div className="fq-empty"><p>No matching questions found.</p><button type="button" className="fq-clear" onClick={clear}>Clear Search</button></div>}
      </section>

      <section className="fq-closing" aria-labelledby="faq-contact-title"><div><h2 id="faq-contact-title">Still Have Questions?</h2><p>Speak with the SkillNxT team.</p></div><div className="fq-actions"><Link className="button fq-button" to="/contact">Contact SkillNxT <Icon name="arrow"/></Link><Link className="fq-program-link" to="/programs">Explore Programs <Icon name="arrow"/></Link></div></section>
    </div>
  </div>;
}
