import React, {useEffect, useRef} from 'react';
import {Link, useSearchParams} from 'react-router-dom';
import Icon from '../Icon';
import {readSession} from '../SessionPlanner';
import {pathContext, selectedPriorities} from '../experiences/models';
import './schools.css';

const benefits = [
  ['Beyond Textbooks','Help students apply their knowledge to real-world situations.','idea'],
  ['Future-Ready Education','Introduce the skills needed for a changing world.','digital'],
  ['A Stronger School Offering','Complement academics with structured career readiness.','build'],
  ['Long-Term Skill Development','Build capabilities progressively across Grades 3 to 9.','reflect'],
  ['Greater Value for Families',"Give parents a broader perspective on their child's education.",'collaborate'],
  ['A Forward-Thinking School',"Make future readiness part of your school's educational vision.",'create']
];
const outcomes = [
  ['AI-Ready Innovators','digital'],['Creative Problem Solvers','build'],['Confident Communicators & Leaders','speak'],['Financially Informed Individuals','money'],['Entrepreneurial Thinkers','enterprise'],['Emotionally Intelligent Individuals','heart']
];
const integration = [
  ['Curriculum Integration','Works alongside academic learning.','create'],
  ['Grade-Appropriate Learning','Progressive learning for Grades 3 to 9.','idea'],
  ['Timetable Planning',"Planned around your school's schedule.",'reflect'],
  ['Coordinated Implementation','Delivery arrangements agreed with your school.','collaborate']
];
const grades = [
  ['3 to 5','Discover & Explore','Curiosity, creativity and confidence.'],
  ['6 to 7','Build & Experiment','Practical thinking and collaboration.'],
  ['8 to 9','Apply & Innovate','Innovation and responsible decision-making.']
];
const journey = [
  ['Connect',"Understand your school's goals.",'speak'],
  ['Plan','Agree on grades, schedules and delivery.','reflect'],
  ['Implement','Introduce the Career Readiness Program.','build'],
  ['Review','Discuss student development and progress.','search']
];
const faqs = [
  ['Which grades is SkillNxT designed for?','The Career Readiness Program is designed for Grades 3 to 9, with grade-appropriate learning.'],
  ['Does SkillNxT replace the school curriculum?','No. It complements academic learning and does not replace the school curriculum.'],
  ['How does it fit into the school timetable?',"Schedules and delivery arrangements are planned around your school's requirements."],
  ['What skills does the program cover?','AI, Coding & Digital Skills; Robotics, STEM & Innovation; Communication & Leadership; Financial Literacy; Entrepreneurship & Business; and Life Skills & Emotional Intelligence.'],
  ['How can our school partner with SkillNxT?',"Share your school's requirements to begin a conversation about the program and implementation."]
];

export function schoolEnquiryHref(params) {
  // Keep legacy enquiry contexts without bringing the planner back into the UI.
  const query=new URLSearchParams(),session=readSession(params),path=pathContext(params),priorities=selectedPriorities(params.get('shortlist'));
  if(session){query.set('grade',session.grade);query.set('duration',session.duration);}
  if(priorities.length)query.set('shortlist',priorities.join(','));
  if(path){query.set('path-grade',params.get('path-grade'));query.set('focus',params.get('focus'));}
  return '/contact'+(query.size?'?'+query.toString():'');
}
function Arrow(){return <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="M4 12h15m-6-6 6 6-6 6"/></svg>;}
function Action({to,children,secondary=false}){return <Link className={secondary?'sch-text-link':'button sch-button'} to={to}>{children}<Arrow/></Link>;}
function Heading({title,text,id}){return <div className="sch-heading"><h2 id={id}>{title}</h2>{text&&<p>{text}</p>}</div>;}

export default function SchoolsPage() {
  const root=useRef(null),[params]=useSearchParams(),enquiry=schoolEnquiryHref(params);

  // Adapt the shared repeat reveal to actual visible section edges. A short
  // neighbouring section must not remain faint at a settled reading position.
  useEffect(()=>{
    const element=root.current,media=matchMedia('(prefers-reduced-motion: reduce)');
    const targets=[...element.querySelectorAll('.sch-reveal')];
    let observer;
    const reset=()=>{observer?.disconnect();element.classList.remove('reveal-ready');targets.forEach(node=>node.classList.remove('reveal','is-in'));};
    const start=()=>{
      reset();if(media.matches||!('IntersectionObserver' in window))return;
      const surfaces=new Map(targets.map(node=>[node.parentElement,node]));
      observer=new IntersectionObserver(entries=>entries.forEach(entry=>{
        const node=surfaces.get(entry.target);
        node.style.setProperty('--reveal-offset',entry.boundingClientRect.top<0?'-12px':'12px');
        node.classList.toggle('is-in',entry.isIntersecting);
      }),{threshold:0});
      targets.forEach(node=>node.classList.add('reveal'));
      surfaces.forEach((_,boundary)=>observer.observe(boundary));
      element.classList.add('reveal-ready');
    };
    start();media.addEventListener('change',start);
    return()=>{media.removeEventListener('change',start);reset();};
  },[]);
  useEffect(()=>{
    const groups=[...root.current.querySelectorAll('[data-school-composition]')];
    const sections=groups.flatMap(group=>[...group.children]);
    const header=document.querySelector('.site-header');
    const measure=()=>{
      const available=innerHeight-(header?.getBoundingClientRect().height||77);
      const fitting=new Set();
      for(const group of groups){
        // Expanded answers stay in native flow, without a moving snap target.
        if(group.querySelector('details[open]'))continue;
        if(group.getBoundingClientRect().height<=available+1)fitting.add(group);
        else for(const section of group.children){
          if(!section.classList.contains('sch-closing')&&section.getBoundingClientRect().height<=available+1)fitting.add(section);
        }
      }
      [...groups,...sections].forEach(node=>node.classList.toggle('sch-fits',fitting.has(node)));
    };
    const observer=new ResizeObserver(measure);
    [...groups,...sections,...(header?[header]:[])].forEach(node=>observer.observe(node));
    root.current.addEventListener('toggle',measure,true);
    window.addEventListener('resize',measure);measure();
    const element=root.current;
    return()=>{observer.disconnect();element.removeEventListener('toggle',measure,true);window.removeEventListener('resize',measure);};
  },[]);
  useEffect(()=>{
    const frame=requestAnimationFrame(()=>{const title='School Partnerships & Career Readiness | SkillNxT',description='Bring structured career readiness to your school for Grades 3 to 9. Explore the educational value, six connected learning areas and a partnership planned alongside your curriculum.';document.title=title;for(const selector of ['meta[name="description"]','meta[property="og:description"]','meta[name="twitter:description"]'])document.querySelector(selector)?.setAttribute('content',description);for(const selector of ['meta[property="og:title"]','meta[name="twitter:title"]'])document.querySelector(selector)?.setAttribute('content',title);});
    return()=>cancelAnimationFrame(frame);
  },[params]);
  return <div className="schools-premium" ref={root}>
    <div className="sch-composition" data-school-composition="1">
      <section className="sch-hero" aria-labelledby="schools-title">
        <div className="shell sch-hero-inner">
          <div className="sch-hero-top">
            <div className="sch-hero-copy">
              <p className="sch-eyebrow">For Schools</p>
              <h1 id="schools-title">Build Future-Ready Students. <em>Build a Future-Ready School.</em></h1>
              <p className="sch-lede">Bring technology, entrepreneurship, financial literacy, leadership and essential life skills into your school with SkillNxT's Career Readiness Program.</p>
              <div className="sch-actions"><Action to={enquiry}>Partner with SkillNxT</Action><Action to="/programs" secondary>Explore the Program</Action></div>
            </div>
            <figure className="sch-hero-art"><img src="/schools/learning-partnership.webp" width="1440" height="1080" alt="Conceptual brand illustration of Indian students and an educator sharing ideas in a naturally lit contemporary learning environment." fetchPriority="high"/></figure>
          </div>
          <ul className="sch-program-facts" aria-label="Program at a glance"><li><Icon name="idea"/><span>Grades 3 to 9</span></li><li><Icon name="create"/><span>Six Connected Learning Areas</span></li><li><Icon name="collaborate"/><span>Alongside Your School Curriculum</span></li></ul>
        </div>
      </section>
    </div>
    <div className="sch-composition" data-school-composition="2">
      <section className="sch-benefits" id="why-skillnxt" aria-labelledby="benefits-title"><div className="shell sch-reveal">
        <Heading title={<>Academic Excellence. <span className="sch-title-line">Future Readiness.</span></>} id="benefits-title" text="Prepare students for life beyond textbooks, while strengthening your school's educational offering."/>
        <div className="sch-benefit-grid">{benefits.map(([title,text,icon])=><article key={title}><span className="sch-icon"><Icon name={icon}/></span><h3>{title}</h3><p>{text}</p></article>)}</div>
        <div className="sch-benefit-action"><Action to={enquiry}>Discuss Your School's Goals</Action></div>
      </div></section>
    </div>
    <div className="sch-composition" data-school-composition="3">
      <section className="sch-student-outcomes" aria-labelledby="student-title"><div className="shell sch-reveal">
        <Heading title={<>Beyond Exams. <span className="sch-title-line">Ready for Life.</span></>} id="student-title" text="SkillNxT is designed to help students develop the confidence and capabilities they need for the future."/>
        <ul className="sch-outcome-grid">{outcomes.map(([title,icon])=><li key={title}><Icon name={icon}/><span>{title}</span></li>)}</ul>
        <div className="sch-outcome-bottom"><Action to="/impact" secondary>Explore Student Impact</Action></div>
      </div></section>
    </div>
    <div className="sch-composition" data-school-composition="4">
      <section className="sch-integration" id="school-integration" aria-labelledby="integration-title"><div className="shell sch-reveal">
        <Heading title="Built Around Your School." id="integration-title" text="SkillNxT complements your existing curriculum and can be planned around your school's grades and timetable."/>
        <div className="sch-integration-grid">{integration.map(([title,text,icon])=><article key={title}><Icon name={icon}/><h3>{title}</h3><p>{text}</p></article>)}</div>
        <div className="sch-grade-progression" aria-label="Program progression across grade bands">{grades.map(([grade,title,text],i)=><article key={grade}><div className="sch-grade-track"><span aria-hidden="true"/>{i<2&&<Arrow/>}</div><span className="sch-grade">Grades {grade}</span><h3>{title}</h3><p>{text}</p></article>)}</div>
      </div></section>
    </div>
    <div className="sch-composition" data-school-composition="5">
      <section className="sch-journey" id="partnership" aria-labelledby="journey-title"><div className="shell sch-reveal">
        <Heading title="Your School Partnership Journey" id="journey-title"/>
        <ol className="sch-journey-grid">{journey.map(([title,text,icon],i)=><li key={title}><div className="sch-journey-track"><span><Icon name={icon}/></span>{i<3&&<Arrow/>}</div><h3>{title}</h3><p>{text}</p></li>)}</ol>
      </div></section>
    </div>
    <div className="sch-composition" data-school-composition="6">
      <section className="sch-faq" id="school-questions" aria-labelledby="faq-title"><div className="shell sch-reveal">
        <Heading title="Frequently Asked Questions" id="faq-title"/>
        <div className="sch-faq-list">{faqs.map(([question,answer])=><details key={question}><summary>{question}<span aria-hidden="true"/></summary><p>{answer}</p></details>)}</div>
      </div></section>
      <section className="sch-closing" aria-labelledby="closing-title"><div className="shell sch-closing-inner sch-reveal">
        <div className="sch-partnership-copy"><h2 id="closing-title">Give Your Students <em>a Head Start on the Future.</em></h2><p>Bring meaningful career readiness and essential future skills into your school.</p>
          <div className="sch-closing-actions"><Action to={enquiry}>Start Your School Partnership</Action><Action to="/impact" secondary>Explore Student Outcomes</Action></div>
        </div>
        <div className="sch-partnership-art"><img src="/education-pathway-partnership.png" width="1536" height="1024" alt="An open book forming a rising pathway toward a graduation cap" loading="lazy" decoding="async"/></div>
      </div></section>
    </div>
  </div>;
}
