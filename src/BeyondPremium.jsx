import React,{useEffect,useRef} from 'react';
import {Link,useLocation,useSearchParams} from 'react-router-dom';
import Icon from './ProgramIcon';
import './beyond-premium.css';

const experiences=[
  ['showcases','trophy','Innovation Showcases','Present ideas with confidence.','Students get opportunities to present their innovations, explain their thinking and respond to feedback.','/beyond-showcases.webp','Conceptual illustration of students explaining a sustainability prototype to a school audience.'],
  ['challenges','collaborate','Inter-School Challenges','Compete, collaborate and grow.','Students explore friendly competition, teamwork and creative problem-solving alongside their peers.','/beyond-challenges.webp','Conceptual illustration of student teams building and comparing bridge models.'],
  ['demos','demo','Project Demonstrations','Turn ideas into meaningful conversations.','Students explain their creations and share what they have learned with teachers, families and other audiences.','/project-hero.webp','Conceptual illustration of students demonstrating a cardboard sorting prototype.'],
  ['industry','industry','Industry Interactions','Connect learning with careers.','Students gain exposure to professionals, emerging technologies and different career possibilities.','/beyond-industry.webp','Conceptual illustration of an engineering professional discussing a tabletop model with students.'],
  ['visits','visit','Educational Visits','Experience learning in the real world.','Students explore how knowledge, technology and innovation are applied beyond the classroom.','/beyond-visits.webp','Conceptual illustration of students exploring a mechanical science-centre exhibit.']
];

export default function BeyondPremium(){
  const root=useRef(null),target=useRef(null);
  const [params,setParams]=useSearchParams(),{hash}=useLocation();
  const initialHash=useRef(hash);
  const index=Math.max(0,experiences.findIndex(item=>item[0]===params.get('experience')));
  const select=id=>setParams(previous=>{const next=new URLSearchParams(previous);next.set('experience',id);return next;},{replace:true,preventScrollReset:true});

  // Home uses native proximity alignment and the shared measured header height.
  // Register fitting reading compositions and the compact closing/footer view.
  useEffect(()=>{
    const element=root.current,header=document.querySelector('.site-header');
    const sections=[...element.querySelectorAll('[data-bx-screen]')];
    const measure=()=>{
      const available=innerHeight-(header?.getBoundingClientRect().height||0);
      element.style.setProperty('--bx-available',available+'px');
      sections.forEach(section=>{
        const style=getComputedStyle(section);
        const natural=section.firstElementChild.getBoundingClientRect().height+parseFloat(style.paddingTop)+parseFloat(style.paddingBottom);
        const tail=section.classList.contains('bx-closing')?(document.querySelector('footer')?.getBoundingClientRect().height||0):0;
        section.classList.toggle('bx-fits',natural+tail<=available+1);
      });
    };
    const observer=new ResizeObserver(measure);
    [...sections,...sections.map(section=>section.firstElementChild),...(header?[header]:[])].forEach(node=>observer.observe(node));
    window.addEventListener('resize',measure);measure();
    return()=>{observer.disconnect();window.removeEventListener('resize',measure);};
  },[]);

  // Adapt Home's repeat reveal to visible section boundaries. Inner surfaces
  // animate; the outer geometry and native scrolling remain stable.
  useEffect(()=>{
    const element=root.current,media=matchMedia('(prefers-reduced-motion: reduce)');
    const surfaces=[...element.querySelectorAll('.bx-reveal')];
    let observer;
    const reset=()=>{observer?.disconnect();element.classList.remove('bx-ready');surfaces.forEach(node=>node.classList.remove('bx-in'));};
    const start=()=>{
      reset();if(media.matches||!('IntersectionObserver' in window))return;
      const boundaries=new Map(surfaces.map(node=>[node.parentElement,node]));
      observer=new IntersectionObserver(entries=>entries.forEach(entry=>{
        const node=boundaries.get(entry.target);
        node.style.setProperty('--bx-offset',entry.boundingClientRect.top<0?'-12px':'12px');
        node.classList.toggle('bx-in',entry.isIntersecting);
      }),{threshold:0});
      boundaries.forEach((_,boundary)=>observer.observe(boundary));
      element.classList.add('bx-ready');
    };
    start();media.addEventListener('change',start);
    return()=>{media.removeEventListener('change',start);reset();};
  },[]);

  // Preserve Home's existing deep links. Later category changes do not scroll.
  useEffect(()=>{
    if(initialHash.current!=='#opportunities')return;
    let frame,cancelled=false;
    document.fonts.ready.then(()=>{frame=requestAnimationFrame(()=>{if(!cancelled)target.current?.scrollIntoView({block:'start',behavior:'instant'});});});
    return()=>{cancelled=true;cancelAnimationFrame(frame);};
  },[]);

  return <div className="beyond-refined" ref={root}>
    <section className="bx-hero" data-bx-screen="hero" aria-labelledby="beyond-title">
      <div className="shell bx-hero-inner bx-reveal">
        <div className="bx-hero-copy">
          <h1 id="beyond-title">Beyond the Classroom. <em>Into the Real World.</em></h1>
          <p>Give students the opportunity to explore industries, present their innovations, connect with professionals and experience learning beyond textbooks.</p>
          <ul className="bx-hero-benefits" aria-label="Beyond the classroom benefits">
            <li><Icon name="industry"/><span>Real-World Exposure</span></li>
            <li><Icon name="collaborate"/><span>Confidence &amp; Collaboration</span></li>
            <li><Icon name="visit"/><span>Career Exploration</span></li>
          </ul>
          <a className="button bx-button" href="#opportunities">Explore Experiences <Icon name="arrow"/></a>
        </div>
        <figure className="bx-hero-image"><img src="/project-hero.webp" alt="Conceptual illustration of students developing a cardboard waste-sorting prototype together." width="1536" height="1024" fetchPriority="high"/></figure>
      </div>
    </section>

    <section className="bx-experiences" id="opportunities" ref={target} data-bx-screen="experiences" aria-labelledby="experiences-title">
      <div className="shell bx-reveal">
        <div className="bx-heading"><h2 id="experiences-title">Experiences Beyond Textbooks</h2><p>Opportunities to discover the real world, share ideas and develop confidence.</p></div>
        <div className="bx-explorer">
          <div className="bx-selector" role="group" aria-label="Experience categories">
            {experiences.map(([id,icon,title,line],i)=><button type="button" key={id} aria-pressed={index===i} aria-controls="beyond-panel" onClick={()=>select(id)}><Icon name={icon}/><span><strong>{title}</strong><small>{line}</small></span><Icon name={index===i?'check':'next'}/></button>)}
          </div>
          <article className="bx-panel" id="beyond-panel" aria-live="polite" aria-atomic="true">
            <div className="bx-image-stack">
              {experiences.map(([id,,,,,src,alt],i)=><figure className={index===i?'bx-image bx-active':'bx-image'} key={id} aria-hidden={index!==i}><img src={src} alt={index===i?alt:''} width="1536" height="1024" loading="lazy" decoding="async"/></figure>)}
            </div>
            <div className="bx-copy-stack">
              {experiences.map(([id,,title,,description],i)=><div className={index===i?'bx-detail bx-active':'bx-detail'} key={id} aria-hidden={index!==i} inert={index!==i}><h3>{title}</h3><p>{description}</p></div>)}
            </div>
          </article>
        </div>
        <p className="bx-availability">Experiences are planned with each school, subject to suitability and availability.</p>
      </div>
    </section>

    <section className="bx-closing" data-bx-screen="closing" aria-labelledby="beyond-closing-title">
      <div className="shell bx-endcap bx-reveal"><div><h2 id="beyond-closing-title">Bring Learning Beyond the Classroom.</h2><p>Explore meaningful real-world learning opportunities for your school.</p></div><Link className="button bx-button" to="/contact">Partner with SkillNxT <Icon name="arrow"/></Link></div>
    </section>
  </div>;
}
