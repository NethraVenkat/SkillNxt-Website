// The database owns the outbox and leases. No email state is held in function memory.
export async function deliverNotifications({ env, rpc, fetchImpl = fetch, id = null }) {
  if (env.ENQUIRY_EMAIL_ENABLED !== 'true') return { state: 'disabled', sent: 0 };
  if (!env.RESEND_API_KEY || !env.ENQUIRY_EMAIL_FROM || !env.ENQUIRY_EMAIL_TO) return { state: 'unconfigured', sent: 0 };
  const jobs = await rpc('claim_enquiry_notifications', { p_id: id });
  let sent = 0;
  for (const job of jobs) {
    try {
      const response = await fetchImpl('https://api.resend.com/emails', {
        method: 'POST', signal: AbortSignal.timeout(8000),
        headers: { Authorization: 'Bearer ' + env.RESEND_API_KEY, 'Content-Type': 'application/json', 'Idempotency-Key': 'skillnxt-enquiry/' + job.id },
        body: JSON.stringify({ from: env.ENQUIRY_EMAIL_FROM, to: env.ENQUIRY_EMAIL_TO.split(',').map(s => s.trim()).filter(Boolean),
          reply_to: job.details.email, subject: 'SkillNxT ' + job.details.category + ' enquiry · ' + job.id,
          text: 'Enquiry reference: ' + job.id + '\n\n' + Object.entries(job.details).filter(([key]) => key !== 'id').map(([key, value]) => key + ': ' + value).join('\n') })
      });
      const result = await response.json();
      if (!response.ok || !result.id) throw new Error('email_provider_rejected');
      await rpc('finish_enquiry_notification', { p_id: job.id, p_lease: job.lease, p_provider_id: result.id });
      sent++;
    } catch {
      // A timeout may follow a successful delivery. The same Resend key is reused
      // inside its 24-hour window; older uncertain jobs require human review.
      try { await rpc('finish_enquiry_notification', { p_id: job.id, p_lease: job.lease, p_provider_id: null }); } catch { /* lease expires; durable job remains */ }
    }
  }
  return { state: 'processed', claimed: jobs.length, sent };
}
