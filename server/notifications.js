import {validResendKey,validProviderId,PROVIDER_CODES} from './notification-diagnostics.js';
// No automatic retries. Ambiguous external outcomes remain quarantined in SQL.
export async function deliverNotifications({ env, rpc, fetchImpl = fetch, id = null, simulateFailure = false }) {
  if (env.ENQUIRY_EMAIL_ENABLED !== 'true') return { state: 'disabled', sent: 0 };
  if (!env.RESEND_API_KEY || !env.ENQUIRY_EMAIL_FROM || !env.ENQUIRY_EMAIL_TO) return { state: 'unconfigured', sent: 0 };
  const diagnostic=(code,extra={})=>({code,httpStatus:0,providerCode:'provider_error',providerId:null,providerAccepted:false,completionVerified:false,deliveryUncertain:false,...extra});
  if (!validResendKey(env.RESEND_API_KEY)) return {state:'processed',claimed:0,sent:0,diagnostics:[diagnostic('invalid_provider_configuration')]};
  const jobs = await rpc('claim_enquiry_notifications', { p_id: id });
  let sent = 0; const diagnostics=[];
  for (const job of jobs) {
    const args={p_id:job.id,p_lease:job.lease};
    const requeue=async detail=>{
      try {await rpc('finish_enquiry_notification',{...args,p_provider_id:null});detail.completionVerified=true;}
      catch {detail.code='requeue_failed';detail.deliveryUncertain=true;}
      diagnostics.push(detail);
    };
    if(simulateFailure){await requeue(diagnostic('simulated_provider_failure'));continue;}
    try {
      if(await rpc('begin_enquiry_notification_delivery',args)!==true)throw Error('unverified checkpoint');
    }catch {diagnostics.push(diagnostic('delivery_checkpoint_failed',{deliveryUncertain:true}));continue;}
    // Only a committed manual_review checkpoint permits the external request.
    let response;
    try {
      response = await fetchImpl('https://api.resend.com/emails', {
        method:'POST',signal:AbortSignal.timeout(8000),redirect:'error',
        headers:{Authorization:'Bearer '+env.RESEND_API_KEY,'Content-Type':'application/json','Idempotency-Key':'skillnxt-enquiry/'+job.id},
        body:JSON.stringify({from:env.ENQUIRY_EMAIL_FROM,to:env.ENQUIRY_EMAIL_TO.split(',').map(s=>s.trim()).filter(Boolean),reply_to:job.details.email,
          subject:'SkillNxT '+job.details.category+' enquiry \u00b7 '+job.id,
          text:'Enquiry reference: '+job.id+'\n\n'+Object.entries(job.details).filter(([key])=>key!=='id').map(([key,value])=>key+': '+value).join('\n')})
      });
    } catch(error){diagnostics.push(diagnostic(error?.name==='TimeoutError'||error?.name==='AbortError'?'provider_timeout':'provider_network_error',{deliveryUncertain:true}));continue;}
    const status=Number.isInteger(response.status)?response.status:0;
    let result,parsed=true;try{result=await response.json();}catch{parsed=false;}
    const providerCode=PROVIDER_CODES.includes(result?.name)?result.name:'provider_error';
    if(!response.ok){
      const detail=diagnostic('provider_http_error',{httpStatus:status,providerCode});
      // Explicit client rejection can be requeued. 408/5xx/unknown responses
      // may follow acceptance: leave manual_review and never silently resend.
      if(status>=400&&status<500&&status!==408)await requeue(detail);
      else diagnostics.push({...detail,deliveryUncertain:true});
      continue;
    }
    if(!parsed){diagnostics.push(diagnostic('provider_invalid_json',{httpStatus:status,deliveryUncertain:true}));continue;}
    if(!validProviderId(result?.id)){diagnostics.push(diagnostic('provider_missing_message_id',{httpStatus:status,deliveryUncertain:true}));continue;}
    try {
      await rpc('finish_enquiry_notification',{...args,p_provider_id:result.id});
      sent++;
    }catch {diagnostics.push(diagnostic('completion_failed',{httpStatus:status,providerId:result.id,providerAccepted:true,deliveryUncertain:true}));}
  }
  return {state:'processed',claimed:jobs.length,sent,...(diagnostics.length?{diagnostics}:{})};
}
