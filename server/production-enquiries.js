import { createHmac, timingSafeEqual } from 'node:crypto';
import { validateEnquiry } from './validation.js';
import { supabaseRpc } from './supabase.js';
import { deliverNotifications } from './notifications.js';

export function createEnquiryHandler({ env = process.env, fetchImpl = fetch, rpc: suppliedRpc } = {}) {
  return async (req, res) => {
    const reply = (status, message, extra = {}) => res.status(status).json({ message, ...extra });
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    if (req.method !== 'POST') { res.setHeader('Allow', 'POST'); return reply(405, 'Use POST to submit an enquiry.'); }
    if (env.ENQUIRIES_ENABLED !== 'true') return reply(503, 'Enquiries are not available yet. Please email info@skillnxt.in.');
    if (!env.SUPABASE_URL || !env.SUPABASE_SERVICE_ROLE_KEY || !env.ENQUIRY_RATE_SALT || !env.TURNSTILE_SECRET_KEY || !env.TURNSTILE_HOSTNAMES || !env.SITE_URL) return reply(503, 'The enquiry service is temporarily unavailable. Please try again later.');
    const allowed = (env.ENQUIRY_ALLOWED_ORIGINS || env.SITE_URL).split(',').map(s => s.trim());
    if (!req.headers.origin || !allowed.includes(req.headers.origin)) return reply(403, 'Open the contact form on the SkillNxT website.');
    if (String(req.headers['content-type'] || '').split(';', 1)[0].trim().toLowerCase() !== 'application/json') return reply(415, 'Send JSON enquiry details.');
    try {
      let body;
      try { body = req.body; } catch (error) {
        // Vercel lazily parses JSON and throws this specific parser error.
        // Other getter failures must retain the infrastructure-error response.
        if (error?.statusCode === 400 && error?.message === 'Invalid JSON') return reply(400, 'The request was invalid.');
        throw error;
      }
      if (Buffer.isBuffer(body)) body = body.toString('utf8');
      if (typeof body === 'string') { if (Buffer.byteLength(body) > 12288) return reply(413, 'The enquiry is too large.'); try { body = JSON.parse(body); } catch { return reply(400, 'The request was invalid.'); } }
      if (!body || Array.isArray(body) || typeof body !== 'object') return reply(400, 'The request was invalid.');
      if (Buffer.byteLength(JSON.stringify(body)) > 12288) return reply(413, 'The enquiry is too large.');
      const rpc = suppliedRpc || supabaseRpc(env, fetchImpl);
      // Vercel overwrites x-vercel-forwarded-for. Never trust caller-controlled X-Forwarded-For.
      const ip = String(req.headers['x-vercel-forwarded-for'] || req.socket?.remoteAddress || 'unknown').split(',')[0].trim();
      const rateKey = createHmac('sha256', env.ENQUIRY_RATE_SALT).update(ip).digest('hex');
      if (!await rpc('consume_enquiry_rate', { p_key: rateKey })) { res.setHeader('Retry-After', '60'); return reply(429, 'Too many attempts. Please try again in a minute.'); }
      if (body.website) return reply(422, 'We could not verify this enquiry. Please try again.');
      const { values, errors } = validateEnquiry(body);
      if (Object.keys(errors).length) return reply(422, 'Check the enquiry details.', { errors });
      if (typeof body.turnstileToken !== 'string' || !body.turnstileToken || body.turnstileToken.length > 2048) return reply(422, 'Please complete the security check and try again.');
      const verification = await fetchImpl('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: AbortSignal.timeout(8000),
        body: JSON.stringify({ secret: env.TURNSTILE_SECRET_KEY, response: body.turnstileToken })
      });
      if (!verification.ok) return reply(503, 'The security check is temporarily unavailable. Please try again.');
      const verified = await verification.json();
      if (!verified.success || verified.action !== 'enquiry' || !env.TURNSTILE_HOSTNAMES.split(',').map(s => s.trim()).includes(verified.hostname)) return reply(422, 'Please repeat the security check and try again.');
      const state = await rpc('store_enquiry', { p_details: values });
      if (state === 'conflict') return reply(409, 'This reference already belongs to a different enquiry. Refresh the form before submitting changed details.');
      if (!['created', 'duplicate'].includes(state)) throw new Error('storage_unavailable');
      // Storage is committed before this attempt. Notification failure must never turn a saved enquiry into an error.
      try { await deliverNotifications({ env, rpc, fetchImpl, id: values.id }); } catch { /* durable outbox will be retried */ }
      return reply(state === 'created' ? 201 : 200, 'Your enquiry has been recorded.', { id: values.id });
    } catch { return reply(503, 'We could not record your enquiry. Your details are still here. Please try again.'); }
  };
}

export function authorizedRetry(req, env) {
  const actual = Buffer.from(req.headers.authorization || '');
  const expected = Buffer.from('Bearer ' + (env.CRON_SECRET || ''));
  return !!env.CRON_SECRET && actual.length === expected.length && timingSafeEqual(actual, expected);
}
