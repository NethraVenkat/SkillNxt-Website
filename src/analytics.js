// No cookies, storage or personal data. Connect an approved provider via this event.
export function trackEvent(name,properties={}) {
 if(typeof window==='undefined')return;
 window.dispatchEvent(new CustomEvent('skillnxt:analytics',{detail:{name,properties}}));
 if(import.meta.env.DEV)console.debug('[SkillNxT analytics]',name,properties);
}
export function trackFaq(event){
 const summary=event.target.closest?.('summary');
 if(summary&&event.currentTarget.contains(summary)&&!event.currentTarget.open)trackEvent('faq_open',{question:summary.textContent||''});
}
