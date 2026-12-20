import './site-styles';
import React,{lazy,Suspense,useEffect,useLayoutEffect,useRef,useState} from 'react';
import {enquiryToken} from './enquirySecurity';
import {createRoot} from 'react-dom/client';
import {BrowserRouter,Link,NavLink,Route,Routes,useLocation,useSearchParams} from 'react-router-dom';
import {areas} from './content';
import './style.css';
import KnowledgeEntry from './KnowledgeEntry';
import './future.css';
import './motion.css';
import { AboutPage } from './BrandPages';
import FutureHome from './FutureHome';
import { metadataFor } from './pageMetadata';
import { readSession } from './SessionPlanner';
import { BackToTop } from './Interactive';
import { shortlistMessage } from './Pages';
let innerPagesPromise;
const innerPages=()=>innerPagesPromise??=import('./InnerPages');
// Start evaluation before the first React render on direct inner-page visits.
if(!['/','/about','/impact','/login'].includes(window.location.pathname.replace(/\/+$/,'')||'/'))innerPages().catch(()=>{});
const lazyInner=name=>lazy(()=>innerPages().then(module=>({default:module[name]})));
const ProgramsPage=lazyInner('ProgramsPage'),LearningPage=lazyInner('LearningPage'),AreaPage=lazyInner('AreaPage'),SchoolsPage=lazyInner('SchoolsPage'),ParentsPage=lazyInner('ParentsPage'),BeyondPage=lazyInner('BeyondPage'),FaqPage=lazyInner('FaqPage'),ContactPage=lazyInner('ContactPage'),PrivacyPage=lazyInner('PrivacyPage'),MissingPage=lazyInner('MissingPage');
import './site-polish.css';
import ImpactPage from './ImpactPage';
import { trackEvent } from './analytics';
import './review-refinements.css';
import './inner-experience-polish.css';
import './experiences/activity-workspaces.css';
import GuidedEnquiry from './experiences/GuidedEnquiry';
import './typography.css';
import './home-premium.css';
import './site-layout.css';
import './layout-corrections.css';

const nav=[['/','Home'],['/about','About'],['/programs','Programs'],['/schools','For Schools'],['/parents','For Parents'],['/impact','Impact']];
const programMenu=[['/programs','Program overview'],['/learning-areas','Learning areas'],['/beyond-the-classroom','Beyond the classroom'],];
const extra=[['/beyond-the-classroom','Beyond the Classroom'],['/faq','FAQ'],['/contact','Contact']];
const titles={'/login':'Knowledge Base | SkillNxT','/':'SkillNxT | Career Readiness Program for School Students','/about':'About SkillNxT | Preparing Students for the Future','/programs':'Future Skills Program for Grades 3–9 | SkillNxT','/learning-areas':'AI, Coding, Robotics & Life Skills for Students','/schools':'School Skill Development & Career Readiness Program','/contact':'Partner with SkillNxT | School Enquiries'};
const partner=<Link className="button" to="/contact">Partner with SkillNxT</Link>;

function Brand({footer=false}){
 const [missing,setMissing]=useState(false);
 return <Link to="/" className={footer?'footer-logo':'brand'} aria-label="SkillNxT home">{missing?<strong>SkillNxT</strong>:<img src="/skillnxt-logo-320.webp" srcSet="/skillnxt-logo-320.webp 320w, /skillnxt-logo-480.webp 480w, /skillnxt-logo-640.webp 640w" sizes={footer?"160px":"(max-width: 640px) 150px, (max-width: 1180px) 180px, 190px"} width="1600" height="533" alt="SkillNxT" onError={()=>setMissing(true)}/>}</Link>;
}
const homeNav=[['/','Home'],['/about','About'],['/programs','Programs'],['/learning-areas','Learning Areas'],['/schools','For Schools'],['/parents','For Parents'],['/beyond-the-classroom','Beyond'],['/impact','Impact']];
const homeExtra=[['/faq','FAQ'],['/contact','Contact']];
function HomeFooter(){
 return <footer className="home-footer premium-footer"><div className="shell premium-footer-inner">
  <div className="footer-brand"><Brand footer/><p className="footer-tagline"><span className="tl-small">Preparing minds for</span><span className="tl-big">What’s Next<span className="tl-dot">.</span></span></p></div>
  <div className="premium-footer-navigation">
   <nav aria-label="Explore SkillNxT"><p className="footer-group-title">Explore SkillNxT</p>{homeNav.slice(0,4).map(([p,t])=><NavLink key={p} to={p} end={p==='/'}>{t}</NavLink>)}</nav>
   <nav aria-label="School and family information"><p className="footer-group-title">Schools &amp; families</p>{homeNav.slice(4).map(([p,t])=><NavLink key={p} to={p}>{t}</NavLink>)}</nav>
   <nav aria-label="Activities and resources"><p className="footer-group-title">Activities &amp; resources</p>{homeExtra.map(([p,t])=><NavLink key={p} to={p}>{t}</NavLink>)}</nav>
  </div>
  <div className="footer-location"><p className="footer-group-title"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Z"/><circle cx="12" cy="10" r="2.5"/></svg>Find us</p><address>No. 2, Park Avenue,<br/>Chettipalayam to Eachanari Road,<br/>Eachanari, Coimbatore 641021</address><Link className="button footer-cta" to="/contact">Partner with SkillNxT <span aria-hidden="true">↗</span></Link></div>
  <div className="premium-footer-bottom"><p className="footer-copy">© {new Date().getFullYear()} SkillNxT</p><nav aria-label="Contact and privacy"><Link to="/privacy">Privacy Policy</Link></nav><BackToTop/></div>
 </div></footer>;
}
function Layout(){
 const {pathname,hash}=useLocation();const [menu,setMenu]=useState(false);const main=useRef(null);const more=useRef(null);const header=useRef(null);const navElement=useRef(null);const previous=useRef(pathname);const [scrolled,setScrolled]=useState(false);
 useLayoutEffect(()=>{
  const element=header.current,root=document.documentElement;if(!element)return;
  const previousHeight=root.style.getPropertyValue('--site-header-height');
  return()=>{if(previousHeight)root.style.setProperty('--site-header-height',previousHeight);else root.style.removeProperty('--site-header-height');};
 },[]);
 useLayoutEffect(()=>{
  const element=navElement.current,heading=header.current,root=document.documentElement;if(!element||!heading)return;
  const write=(style,key,value)=>{if(style.getPropertyValue(key)!==value)style.setProperty(key,value);};
  // Read every measurement before writing any inherited CSS variable. The
  // first synchronous pass keeps the approved hero fit stable before paint;
  // observer passes run after layout and avoid unchanged cascade writes.
  const update=(entries=[])=>{
   const entry=entries.find(item=>item.target===heading);
   const height=entry?(entry.borderBoxSize?.[0]?.blockSize??heading.getBoundingClientRect().height):entries.length?null:heading.getBoundingClientRect().height;
   const bounds=element.getBoundingClientRect();
   const active=element.querySelector(':scope > a[aria-current="page"],:scope > .programs-menu.is-current > summary');
   let text=null;
   if(active&&bounds.width){const range=document.createRange();range.selectNodeContents(active);text=range.getBoundingClientRect();}
   if(height!==null)write(root.style,'--site-header-height',height+'px');
   if(text){write(element.style,'--indicator-left',(text.left-bounds.left)+'px');write(element.style,'--indicator-width',text.width+'px');}
   write(element.style,'--indicator-opacity',text?'1':'0');
  };
  update();const observer=new ResizeObserver(update);observer.observe(heading);observer.observe(element);
  return()=>observer.disconnect();
 },[pathname,menu]);
 useEffect(()=>{
  if(!hash)return;
  let frame=0,done=false;
  const scroll=()=>{const target=document.getElementById(decodeURIComponent(hash.slice(1)));if(!target?.getClientRects().length||done)return;done=true;observer.disconnect();frame=requestAnimationFrame(()=>target.scrollIntoView({block:'start'}));};
  const observer=new MutationObserver(scroll);observer.observe(document.getElementById('main'),{childList:true,subtree:true});scroll();
  return()=>{done=true;observer.disconnect();cancelAnimationFrame(frame);};
 },[pathname,hash]);
 useEffect(()=>{
  const outside=event=>{if(more.current&&!more.current.contains(event.target))more.current.removeAttribute('open');};
  const escape=event=>{if(event.key!=='Escape')return;if(more.current?.open){more.current.removeAttribute('open');more.current.querySelector('summary')?.focus();}else if(navElement.current?.classList.contains('open')){setMenu(false);header.current?.querySelector('button.menu')?.focus();}};
  const clicks=event=>{const link=event.target.closest?.('a');if(!link)return;const destination=(link.getAttribute('href')||'').split('?')[0];if(link.closest('.nx-parents'))trackEvent('parent_program_click',{destination});else if(link.closest('header .top-cta'))trackEvent('header_partnership_click');};
  document.addEventListener('click',outside);document.addEventListener('keydown',escape);document.addEventListener('click',clicks);
  return()=>{document.removeEventListener('click',outside);document.removeEventListener('keydown',escape);document.removeEventListener('click',clicks);};
 },[]);
 useEffect(()=>{const onScroll=()=>setScrolled(window.scrollY>8);onScroll();window.addEventListener('scroll',onScroll,{passive:true});return()=>window.removeEventListener('scroll',onScroll);},[]);
 useEffect(()=>{setMenu(false);more.current?.removeAttribute("open");if(previous.current!==pathname){window.scrollTo(0,0);main.current?.focus({preventScroll:true});previous.current=pathname;}const name=[...nav,...extra].find(item=>item[0]===pathname)?.[1]||areas.find(a=>pathname.endsWith('/'+a[0]))?.[1]||'Page not found';const [pageTitle,pageDescription]=metadataFor(pathname);const canonicalUrl=new URL(pathname==='/'?'/':pathname.replace(/\/+$/,''),document.querySelector('link[rel="canonical"]')?.href||location.origin).href;document.title=pageTitle;const meta=document.querySelector('meta[name="description"]');if(meta)meta.setAttribute('content',pageDescription);for(const [key,value] of [['og:title',pageTitle],['og:description',pageDescription],['og:url',canonicalUrl],['twitter:title',pageTitle],['twitter:description',pageDescription]]){let tag=document.querySelector('meta[property="'+key+'"],meta[name="'+key+'"]');if(!tag){tag=document.createElement('meta');tag.setAttribute(key.startsWith('og:')?'property':'name',key);document.head.append(tag);}tag.setAttribute('content',value);}const canonical=document.querySelector('link[rel="canonical"]');if(canonical)canonical.href=canonicalUrl;},[pathname,hash]);
 return <div className={pathname==='/'?'site-home':'site-refined'}><a className="skip" href="#main">Skip to content</a><header ref={header} className={'site-header'+(scrolled?' is-scrolled':'')}><div className="shell top"><Brand/><button className="menu" aria-expanded={menu} aria-controls="nav" onClick={()=>setMenu(!menu)}>{menu?'Close':'Menu'}</button><nav id="nav" ref={navElement} aria-label="Primary navigation" className={menu?'open':''}>{nav.map(([path,label])=>path==='/programs'?<details className={"site-more programs-menu"+(programMenu.some(([p])=>pathname===p||pathname.startsWith(p+"/"))?" is-current":"")} ref={more} key={path}><summary>Programs</summary><div>{programMenu.map(([p,t])=><NavLink key={p} to={p} end={p==='/programs'}>{t}</NavLink>)}</div></details>:<NavLink key={path} to={path} end={path==='/'}>{label}</NavLink>)}<span className="nav-indicator" aria-hidden="true"/></nav><div className="nav-actions"><div className="top-cta">{partner}</div></div></div></header> <main id="main" tabIndex={-1} ref={main}><Suspense fallback={<div aria-busy="true" style={{minHeight:"calc(100svh - var(--site-header-height,77px))"}}/>}><Routes>
 <Route path="/" element={<FutureHome ContactForm={Contact}/>}/><Route path="/login" element={<div className="nx-page nx-knowledge"><KnowledgeEntry/></div>}/><Route path="/about" element={<AboutPage/>}/><Route path="/programs" element={<ProgramsPage/>}/><Route path="/learning-areas" element={<LearningPage/>}/><Route path="/learning-areas/:slug" element={<AreaPage/>}/><Route path="/schools" element={<SchoolsPage/>}/><Route path="/parents" element={<ParentsPage/>}/><Route path="/beyond-the-classroom" element={<BeyondPage/>}/><Route path="/impact" element={<ImpactPage/>}/><Route path="/faq" element={<FaqPage/>}/><Route path="/contact" element={<ContactPage Form={Contact}/>}/><Route path="/privacy" element={<PrivacyPage/>}/><Route path="*" element={<MissingPage/>}/>
 </Routes></Suspense></main><HomeFooter/></div>;
}
function Intro({tag,title,children,kind='',art,artExtra}){
 const img=art&&<img src={'/'+art} alt="" width="900" height="600"/>;
 return <section className={'intro inner-hero '+kind+(art?' themed-intro':'')}><div className="shell"><div><p className="future-pill">{tag}</p><h1>{title}</h1>{children}</div>{artExtra?<div className="intro-art">{img}{artExtra}</div>:img}</div></section>;
}
function Section({children,kind=''}){return <section className={'section '+kind}><div className="shell">{children}</div></section>;}
const formFields=[['name','Name','name',90],['role','Role','organization-title',90],['school','School','organization',150],['email','Work email','email',254],['city','City','address-level2',90]];
function Contact(props){return props.guided?<GuidedEnquiry/>:<OriginalContact {...props}/>;}
function OriginalContact({compact=false}){
 const [params]=useSearchParams();const session=readSession(params);
 const sessionDetails=session?'Classroom trial requested: Grades '+session.band+', '+session.duration+' minutes.':'';
 const [state,setState]=useState({});const id=useRef(null),security=useRef(null),sending=useRef(false);const [live,setLive]=useState({});const shortMsg=shortlistMessage(params.get('shortlist'));
 const check=el=>{const {name,value}=el;const v=(value||'').trim();const label=(formFields.find(f=>f[0]===name)||[])[1];let m='';if(name==='email')m=!v?'Please add your work email.':/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)?'ok':'That email doesn’t look right yet.';else if(name==='grades')m=v?'ok':'Choose a grade band.';else if(label)m=v?'ok':'Please add your '+label.toLowerCase()+'.';else return;setLive(l=>({...l,[name]:m}));};
 const msg=key=>{const server=state.fields?.[key];const m=server||live[key]||'';return <small className={'field-msg'+(server||(m&&m!=='ok')?' error':m==='ok'?' is-ok':'')} aria-live="polite">{server||(m==='ok'?'✓ Looks good':m)}</small>;};
 async function submit(event){
  event.preventDefault();if(sending.current||state.success)return;const form=event.currentTarget;const data=Object.fromEntries(new FormData(form));if(sessionDetails)data.message=[sessionDetails,data.message].filter(Boolean).join("\n");id.current??=crypto.randomUUID();sending.current=true;setState({pending:true});
  try{data.turnstileToken=await enquiryToken(security.current);const response=await fetch('/api/enquiries',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...data,id:id.current})});const result=await response.json();if(!response.ok){setState({error:result.message,fields:result.errors});return;}if(result.id!==id.current)throw Error('Invalid response');setState({success:true});trackEvent('enquiry_submitted',{grade_band:data.grades});}catch{setState({error:'We couldn’t reach the enquiry service. Your details are still here. Please try again.'});}finally{sending.current=false;}
 }
 const enquiryForm=<form onSubmit={submit} aria-busy={!!state.pending} onBlur={e=>check(e.target)} onChange={e=>{id.current=null;if(live[e.target.name]!==undefined)check(e.target);}}>{session && <aside className="session-summary"><strong>Selected classroom trial</strong><p>Grades {session.band} · {session.duration} minutes · School fair challenge</p><Link to="/schools">Change classroom session</Link></aside>}<label className="enquiry-honeypot" aria-hidden="true">Leave this empty<input name="website" tabIndex={-1} autoComplete="off"/></label><fieldset disabled={state.pending||state.success}><div className="form-grid">{formFields.map(([key,label,auto,max])=><label key={key}>{label}<input name={key} type={key==='email'?'email':'text'} autoComplete={auto} maxLength={max} required aria-invalid={!!state.fields?.[key]||(!!live[key]&&live[key]!=='ok')}/>{msg(key)}</label>)}<label>Interested grades<select name="grades" defaultValue={session?.grade || ""} required><option value="">Choose a grade band</option><option value="3-5">Grades 3–5</option><option value="6-7">Grades 6–7</option><option value="8-9">Grades 8–9</option><option value="all">All grade bands</option></select>{msg('grades')}</label><label className="wide">Message (optional)<textarea name="message" rows="4" maxLength={sessionDetails ? 499 - sessionDetails.length : 500} defaultValue={shortMsg} placeholder="Share your school’s goals. Please leave out student details."/></label></div><div ref={security} className="enquiry-security"/><button className="button" type="submit">{state.pending?'Sending…':'Submit school enquiry ↗'}</button></fieldset><p role="status" className={state.error?'status error':state.success?'status is-success':'status'}>{state.success?<><b aria-hidden="true">✓</b><span>Thank you! Your school enquiry has been recorded.</span></>:state.error||''}</p></form>;
 if(compact)return enquiryForm;
 return <><Intro tag="School enquiry" title="Partner with SkillNxT"><p className="lede">Tell us about your school and which grades you would like to support.</p></Intro><Section kind="inner-contact"><div className="contact-layout"><aside><img src="/future-schools.webp" alt="" loading="lazy" width="480" height="320"/><h2>Let’s Build the Future Together.</h2><p>We can discuss your timetable, students and goals.</p></aside>{enquiryForm}</div></Section></>;
}
createRoot(document.getElementById('root')).render(<BrowserRouter><Layout/></BrowserRouter>);
