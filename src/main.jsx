import React,{useEffect,useRef,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {BrowserRouter,Link,NavLink,Navigate,Route,Routes,useLocation,useSearchParams} from 'react-router-dom';
import {areas} from './content';
import './style.css';
import KnowledgeEntry from './KnowledgeEntry';
import { FairExperience, ThemeControl } from './FairExperience';
import './future.css';
import './motion.css';
import { AboutPage } from './BrandPages';
import FutureHome from './FutureHome';
import { metadataFor } from './pageMetadata';
import { readSession } from './SessionPlanner';
import { BackToTop, FooterSkills } from './Interactive';
import { shortlistMessage } from './Pages';
import { ProgramsPage, LearningPage, AreaPage, SchoolsPage, ParentsPage, BeyondPage, FaqPage, ContactPage, PrivacyPage, MissingPage } from './InnerPages';
import './site-polish.css';

const nav=[['/','Home'],['/about','About'],['/programs','Programs'],['/learning-areas','Learning Areas'],['/schools','For Schools'],['/parents','For Parents']];
const extra=[['/beyond-the-classroom','Beyond the Classroom'],['/challenge','School Fair Challenge'],['/login','Resource Library'],['/faq','FAQ'],['/contact','Contact'],['/privacy','Privacy']];
const titles={'/challenge':'School Fair Challenge | SkillNxT','/login':'Knowledge Base | SkillNxT','/':'SkillNxT | Career Readiness Program for School Students','/about':'About SkillNxT | Preparing Students for the Future','/programs':'Future Skills Program for Grades 3–9 | SkillNxT','/learning-areas':'AI, Coding, Robotics & Life Skills for Students','/schools':'School Skill Development & Career Readiness Program','/contact':'Partner with SkillNxT | School Enquiries'};
const partner=<Link className="button" to="/contact">Partner with SkillNxT</Link>;

function Brand({footer=false}){
 const [missing,setMissing]=useState(false);
 return <Link to="/" className={footer?'footer-logo':'brand'} aria-label="SkillNxT home">{missing?<strong>SkillNxT</strong>:<img src="/skillnxt-logo.png" width="1600" height="800" alt="SkillNxT" onError={()=>setMissing(true)}/>}</Link>;
}
const homeNav=[['/','Home'],['/about','About'],['/programs','Programs'],['/learning-areas','Learning Areas'],['/schools','For Schools'],['/parents','For Parents'],['/beyond-the-classroom','Beyond'],['/impact','Impact']];
const homeExtra=[['/challenge','School Fair Challenge'],['/login','Knowledge Base'],['/faq','FAQ'],['/contact','Contact'],['/privacy','Privacy']];
function HomeFooter(){return <footer className="home-footer"><div className="shell footer-v3"><div className="footer-top"><div className="footer-brand"><Brand footer/><p className="footer-tagline"><span className="tl-small">Preparing minds for</span><span className="tl-big">What’s Next<span className="tl-dot">.</span></span></p></div><FooterSkills/><div className="footer-actions"><Link className="button footer-cta" to="/contact">Partner with SkillNxT ↗</Link><BackToTop/></div></div><div className="footer-bottom"><div className="footer-links"><nav aria-label="Footer">{homeNav.map(([p,t])=><NavLink key={p} to={p} end={p==='/'}>{t}</NavLink>)}</nav><nav aria-label="More">{homeExtra.map(([p,t])=><NavLink key={p} to={p}>{t}</NavLink>)}</nav></div><p className="footer-copy">© {new Date().getFullYear()} SkillNxT</p></div></div></footer>;}
function Layout(){
 const {pathname,hash}=useLocation();const [menu,setMenu]=useState(false);const main=useRef(null);const more=useRef(null);const previous=useRef(pathname);const [scrolled,setScrolled]=useState(false);
 useEffect(()=>{const onScroll=()=>setScrolled(window.scrollY>8);onScroll();window.addEventListener('scroll',onScroll,{passive:true});return()=>window.removeEventListener('scroll',onScroll);},[]);
 useEffect(()=>{setMenu(false);more.current?.removeAttribute("open");if(previous.current!==pathname){window.scrollTo(0,0);main.current?.focus({preventScroll:true});previous.current=pathname;}const name=[...nav,...extra].find(item=>item[0]===pathname)?.[1]||areas.find(a=>pathname.endsWith('/'+a[0]))?.[1]||'Page not found';const [pageTitle,pageDescription]=metadataFor(pathname);document.title=pageTitle;const meta=document.querySelector('meta[name="description"]');if(meta)meta.setAttribute('content',pageDescription);if(hash)document.getElementById(hash.slice(1))?.scrollIntoView();},[pathname,hash]);
 return <div className={pathname==='/'?'site-home':'site-refined'}><a className="skip" href="#main">Skip to content</a><header className={'site-header'+(scrolled?' is-scrolled':'')}><div className="shell top"><Brand/><button className="menu" aria-expanded={menu} aria-controls="nav" onClick={()=>setMenu(!menu)}>{menu?'Close':'Menu'}</button><nav id="nav" className={menu?'open':''}>{nav.map(([path,label])=><NavLink key={path} to={path} end={path === "/"}>{label}</NavLink>)}<details className="site-more" ref={more}><summary>Explore</summary><div>{extra.filter(([p])=>!["/contact","/privacy"].includes(p)).map(([p,t])=><NavLink key={p} to={p}>{t}</NavLink>)}</div></details></nav><ThemeControl/><div className="top-cta">{partner}</div></div></header> <main id="main" tabIndex={-1} ref={main}>{pathname === "/challenge" && <div className="nx-page nx-challenge"><FairExperience active/></div>}<Routes>
 <Route path="/" element={<FutureHome ContactForm={Contact}/>}/><Route path="/challenge" element={null}/><Route path="/login" element={<div className="nx-page nx-knowledge"><KnowledgeEntry/></div>}/><Route path="/about" element={<AboutPage/>}/><Route path="/programs" element={<ProgramsPage/>}/><Route path="/learning-areas" element={<LearningPage/>}/><Route path="/learning-areas/:slug" element={<AreaPage/>}/><Route path="/schools" element={<SchoolsPage/>}/><Route path="/parents" element={<ParentsPage/>}/><Route path="/beyond-the-classroom" element={<BeyondPage/>}/><Route path="/impact" element={<Navigate to="/programs#achievements" replace/>}/><Route path="/faq" element={<FaqPage/>}/><Route path="/contact" element={<ContactPage Form={Contact}/>}/><Route path="/privacy" element={<PrivacyPage/>}/><Route path="*" element={<MissingPage/>}/>
 </Routes></main><HomeFooter/></div>;
}
function Intro({tag,title,children,kind='',art,artExtra}){
 const img=art&&<img src={'/'+art} alt="" width="900" height="600"/>;
 return <section className={'intro inner-hero '+kind+(art?' themed-intro':'')}><div className="shell"><div><p className="future-pill">{tag}</p><h1>{title}</h1>{children}</div>{artExtra?<div className="intro-art">{img}{artExtra}</div>:img}</div></section>;
}
function Section({children,kind=''}){return <section className={'section '+kind}><div className="shell">{children}</div></section>;}
const formFields=[['name','Name','name',90],['role','Role','organization-title',90],['school','School','organization',150],['email','Work email','email',254],['city','City','address-level2',90]];
function Contact({compact=false}){
 const [params]=useSearchParams();const session=readSession(params);
 const sessionDetails=session?'Classroom trial requested: Grades '+session.band+', '+session.duration+' minutes.':'';
 const [state,setState]=useState({});const id=useRef(null);const [live,setLive]=useState({});const shortMsg=shortlistMessage(params.get('shortlist'));
 const check=el=>{const {name,value}=el;const v=(value||'').trim();const label=(formFields.find(f=>f[0]===name)||[])[1];let m='';if(name==='email')m=!v?'Please add your work email.':/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)?'ok':'That email doesn’t look right yet.';else if(name==='grades')m=v?'ok':'Choose a grade band.';else if(label)m=v?'ok':'Please add your '+label.toLowerCase()+'.';else return;setLive(l=>({...l,[name]:m}));};
 const msg=key=>{const server=state.fields?.[key];const m=server||live[key]||'';return <small className={'field-msg'+(server||(m&&m!=='ok')?' error':m==='ok'?' is-ok':'')} aria-live="polite">{server||(m==='ok'?'✓ Looks good':m)}</small>;};
 async function submit(event){
  event.preventDefault();if(state.pending)return;const form=event.currentTarget;const data=Object.fromEntries(new FormData(form));if(sessionDetails)data.message=[sessionDetails,data.message].filter(Boolean).join("\n");id.current??=crypto.randomUUID();setState({pending:true});
  try{const response=await fetch('/api/enquiries',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...data,id:id.current})});const result=await response.json();if(!response.ok){setState({error:result.message,fields:result.errors});return;}setState({success:true});}catch{setState({error:'We couldn’t reach the enquiry service. Your details are still here. Please try again.'});}
 }
 const enquiryForm=<form onSubmit={submit} aria-busy={!!state.pending} onBlur={e=>check(e.target)} onChange={e=>{if(live[e.target.name]!==undefined)check(e.target);}}>{session && <aside className="session-summary"><strong>Selected classroom trial</strong><p>Grades {session.band} · {session.duration} minutes · School fair challenge</p><Link to="/schools">Change classroom session</Link></aside>}<fieldset disabled={state.pending||state.success}><div className="form-grid">{formFields.map(([key,label,auto,max])=><label key={key}>{label}<input name={key} type={key==='email'?'email':'text'} autoComplete={auto} maxLength={max} required aria-invalid={!!state.fields?.[key]||(!!live[key]&&live[key]!=='ok')}/>{msg(key)}</label>)}<label>Interested grades<select name="grades" defaultValue={session?.grade || ""} required><option value="">Choose a grade band</option><option value="3-5">Grades 3–5</option><option value="6-7">Grades 6–7</option><option value="8-9">Grades 8–9</option><option value="all">All grade bands</option></select>{msg('grades')}</label><label className="wide">Message (optional)<textarea name="message" rows="4" maxLength={sessionDetails ? 499 - sessionDetails.length : 500} defaultValue={shortMsg} placeholder="Share your school’s goals. Please leave out student details."/></label></div><button className="button" type="submit">{state.pending?'Sending…':'Submit school enquiry ↗'}</button></fieldset><p role="status" className={state.error?'status error':state.success?'status is-success':'status'}>{state.success?<><b aria-hidden="true">✓</b><span>Thank you! Your school enquiry has been recorded.</span></>:state.error||''}</p></form>;
 if(compact)return enquiryForm;
 return <><Intro tag="School enquiry" title="Partner with SkillNxT"><p className="lede">Tell us about your school and which grades you would like to support.</p></Intro><Section kind="inner-contact"><div className="contact-layout"><aside><img src="/future-schools.webp" alt="" loading="lazy" width="480" height="320"/><h2>Let’s Build the Future Together.</h2><p>We can discuss your timetable, students and goals.</p><Link to="/privacy">How enquiry data is handled ↗</Link></aside>{enquiryForm}</div></Section></>;
}
createRoot(document.getElementById('root')).render(<BrowserRouter><Layout/></BrowserRouter>);
