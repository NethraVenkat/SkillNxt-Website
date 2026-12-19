import React, {useEffect, useId, useRef} from 'react';


export function Arrow(){return <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="M4 12h15m-6-6 6 6-6 6"/></svg>;}

// One vector family with shared materials, lighting and a small physical base.
// These represent capabilities; they are never controls or measured results.
export function OutcomeVisual({kind}) {
  const id=useId();
  const shapes=[
    <g key="ai"><rect x="27" y="19" width="42" height="39" rx="7"/><rect x="37" y="29" width="22" height="19" rx="3" fill="var(--io-icon-deep)"/><path d="M35 13v6m13-6v6m13-6v6M35 58v6m13-6v6m13-6v6M21 27h6m-6 12h6m-6 12h6m42-24h6m-6 12h6m-6 12h6"/><path d="m42 39 4 4 8-9" stroke="#f7f2ff"/></g>,
    <g key="engineering"><path d="m47 15 27 15v28L47 72 21 58V30Z"/><path d="m22 30 25 15 26-15M47 45v27"/><path d="m35 23 26 15v13l-12 7"/><path d="m34 50-6-3m6 10-6-3"/><circle cx="65" cy="24" r="11" fill="var(--io-icon-paper)"/><path d="m60 24 4 4 6-8"/></g>,
    <g key="communication"><path d="M19 18h43a6 6 0 0 1 6 6v22a6 6 0 0 1-6 6H38L25 62V52h-6a6 6 0 0 1-6-6V24a6 6 0 0 1 6-6Z"/><path d="M36 56h21l14 10V56h5a6 6 0 0 0 6-6V34a6 6 0 0 0-6-6h-3"/><path d="M25 31h30M25 40h22"/></g>,
    <g key="finance"><path d="M23 14h42a6 6 0 0 1 6 6v46H29a6 6 0 0 1-6-6Z"/><path d="M30 14v52M38 26h24M38 35h24M38 44h10"/><path d="M23 60a6 6 0 0 1 6-6h42"/><circle cx="68" cy="57" r="14" fill="var(--io-icon-paper)"/><path d="M62 50h12m-12 5h12m-9-5c9 0 9 9-3 9l10 8"/></g>,
    <g key="enterprise"><path d="m22 45 24-13 25 13v22L46 80 22 67Z"/><path d="m22 45 24 13 25-13M46 58v22"/><path d="M35 29c-3-4-4-6-4-10a15 15 0 0 1 30 0c0 4-2 7-5 10l-3 6H39Z"/><path d="M40 39h12M41 43h10M46 32V20m-5-3 5 3 5-3"/><path d="M17 15h5m48 0h5M46 1V0"/></g>,
    <g key="empathy"><circle cx="30" cy="25" r="10"/><circle cx="65" cy="25" r="10"/><path d="M13 62V50c0-10 7-15 17-15m35 0c10 0 17 5 17 15v12"/><path d="M47 64 32 50c-12-13 5-23 15-11 10-12 27-2 15 11Z" fill="var(--io-icon-paper)"/><path d="M15 68h20m25 0h20"/></g>
  ];
  return <svg className="io-outcome-icon" viewBox="0 0 96 96" aria-hidden="true" focusable="false"><defs><linearGradient id={id} x1="0" y1="0" x2="1" y2="1"><stop stopColor="var(--io-icon-light)"/><stop offset="1" stopColor="var(--io-icon-mid)"/></linearGradient></defs><ellipse cx="48" cy="82" rx="38" ry="9" fill="var(--io-icon-shadow)"/><g stroke="var(--io-icon-ink)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" fill={`url(#${id})`}>{shapes[kind]}</g></svg>;
}

export function ConnectedMindset() {
  const id=useId(),stage=useRef(null);
  useEffect(()=>{
    const node=stage.current;
    if(!node||!('IntersectionObserver' in window))return;
    const observer=new IntersectionObserver(([entry])=>{node.dataset.active=String(entry.isIntersecting);},{threshold:.05});
    observer.observe(node);
    return()=>observer.disconnect();
  },[]);
  return <figure className="io-mindset-art"><div className="io-ribbon-stage" ref={stage} data-active="false"><div className="io-ribbon-rotation"><div className="io-ribbon-breath"><svg viewBox="0 0 620 330" role="img" aria-label="Six interwoven ribbons join into a continuous form, representing connected capabilities within one future-ready mindset."><defs><linearGradient id={id} x2="1" y2=".7"><stop stopColor="#9a7ac3"/><stop offset=".5" stopColor="#ded0ef"/><stop offset="1" stopColor="#60447f"/></linearGradient><filter id={id+'-shadow'} x="-40%" y="-40%" width="180%" height="180%"><feDropShadow dx="0" dy="8" stdDeviation="6" floodColor="#302142" floodOpacity=".12"/></filter></defs><g transform="translate(310 165)" fill="none" stroke={`url(#${id})`} strokeWidth="19" strokeLinecap="round" filter={`url(#${id}-shadow)`}>{[0,60,120,180,240,300].map((angle,i)=><path key={angle} transform={`rotate(${angle})`} d="M-24-16C-100-115-167-103-129-28S-22 94 24 16C100-115 167-103 129-28" opacity={.72+i*.045} style={{'--ribbon-phase':`${i*-.65}s`}}/>)}</g></svg></div></div></div><figcaption><strong>One future-ready individual.</strong></figcaption></figure>;
}
