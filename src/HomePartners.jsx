import React from 'react';
import './home-partners.css';

// Layout samples only. Replace with confirmed names and approved logos later.
const samples=Array.from({length:13},(_,index)=>({kind:['school','learning','community'][index%3],name:'Sample '+(index+1)}));

function PartnerMark({kind}){
 return <svg viewBox="0 0 48 48" fill="none" aria-hidden="true">
  {kind==='school'?<><path d="M7 13c7-3 12-1 17 3 5-4 10-6 17-3v24c-7-3-12-1-17 3-5-4-10-6-17-3V13Z" stroke="currentColor" strokeWidth="2.2"/><path d="M24 16v24M13 21l6 2m-6 5 6 2m10-7 6-2m-6 9 6-2" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></>:kind==='learning'?<><path d="m24 5 17 10v19L24 44 7 34V15L24 5Z" stroke="currentColor" strokeWidth="2.2"/><path d="m15 25 7 7 12-16" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/><path d="M24 5v8m17 21-7-4M7 34l7-4" stroke="currentColor" strokeWidth="2"/></>:<><circle cx="24" cy="13" r="6" stroke="currentColor" strokeWidth="2.2"/><circle cx="11" cy="32" r="6" stroke="currentColor" strokeWidth="2.2"/><circle cx="37" cy="32" r="6" stroke="currentColor" strokeWidth="2.2"/><path d="m19 18-5 8m15-8 5 8M17 32h14m-11 9h8" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"/></>}
 </svg>;
}

export default function HomePartners(){
 if(!import.meta.env.DEV)return null;
 return <section className="home-partners" aria-labelledby="home-partners-title"><div className="home-partners-board"><div className="home-partners-heading"><h2 id="home-partners-title">Partner showcase preview</h2></div><div className="home-partners-marquee" tabIndex={0} role="region" aria-label="Sample partner logos; moving showcase"><div className="home-partners-track">{[0,1].map(copy=><ul className="home-partners-logos" key={copy} aria-label={copy===0?'Demonstration partner marks':undefined} aria-hidden={copy===1?true:undefined}>{samples.map(sample=><li key={sample.name} className="home-partner"><PartnerMark kind={sample.kind}/><span>{sample.name}</span></li>)}</ul>)}</div></div></div></section>;
}
