import { authorizedRetry } from '../server/production-enquiries.js';
import { supabaseRpc } from '../server/supabase.js';
import { deliverNotifications } from '../server/notifications.js';
const testUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
export function createNotificationHandler({ env = process.env, rpc, fetchImpl = fetch } = {}) {
 return async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') { res.setHeader('Allow', 'POST'); return res.status(405).json({ message: 'Use POST.' }); }
  if (!authorizedRetry(req, env)) return res.status(401).json({ message: 'Unauthorized.' });
  if (env.ENQUIRIES_ENABLED !== 'true') return res.status(503).json({ message: 'Submissions are disabled.' });
  try {
    const body = req.body;
    const testRequested = body?.mode === 'targeted-test';
    if (env.ENQUIRY_NOTIFICATION_TEST_ENABLED === 'true' || testRequested) {
      // Platform-owned environment and Git metadata, never request headers.
      // Test mode is intentionally unavailable in local/dev/custom/Production environments.
      if (env.ENQUIRY_NOTIFICATION_TEST_ENABLED !== 'true' || env.VERCEL_ENV !== 'preview' ||
          (env.VERCEL_TARGET_ENV && env.VERCEL_TARGET_ENV !== 'preview') ||
          env.VERCEL_GIT_COMMIT_REF !== 'staging/hosted-enquiries' ||
          env.SUPABASE_URL !== 'https://ukekgqcfbmjfdsadueth.supabase.co') {
        return res.status(403).json({ message: 'Notification test mode unavailable.' });
      }
      const id = env.ENQUIRY_NOTIFICATION_TEST_ID;
      if (!testRequested || !testUuid.test(id || '') || typeof body.id !== 'string' ||
          !testUuid.test(body.id) || body.id !== id ||
          (body.simulateFailure !== undefined && typeof body.simulateFailure !== 'boolean') ||
          Object.keys(body).some(key => !['mode','id','simulateFailure'].includes(key))) {
        return res.status(400).json({ message: 'Invalid targeted notification request.' });
      }
      if (env.ENQUIRY_EMAIL_ENABLED !== 'false' ||
          env.ENQUIRY_EMAIL_FROM !== 'notifications@notify.skillnxt.in' ||
          env.ENQUIRY_EMAIL_TO !== 'info@skillnxt.in' || !env.RESEND_API_KEY) {
        return res.status(503).json({ message: 'Notification test configuration unavailable.' });
      }
      const database = rpc || supabaseRpc(env, fetchImpl);
      const scopedRpc = async (name, args) => {
        if (!['claim_enquiry_notifications','finish_enquiry_notification'].includes(name) || args.p_id !== id) throw Error('invalid_test_scope');
        const result = await database(name, args);
        if (name === 'claim_enquiry_notifications' && (!Array.isArray(result) || result.length > 1 ||
            result.some(job => job.id !== id || job.details?.id !== id || job.details?.email !== 'info@skillnxt.in'))) throw Error('invalid_test_claim');
        return result;
      };
      // Only this authenticated worker path gets a private copy of the sending flag.
      // Failure injection throws before invoking any external email transport.
      const transport = body.simulateFailure === true ? async () => { throw Error('controlled_provider_failure'); } : fetchImpl;
      return res.status(200).json(await deliverNotifications({ env: {...env, ENQUIRY_EMAIL_ENABLED:'true'}, rpc: scopedRpc, fetchImpl: transport, id }));
    }
    return res.status(200).json(await deliverNotifications({ env, rpc: rpc || supabaseRpc(env, fetchImpl), fetchImpl }));
  }
  catch { return res.status(503).json({ message: 'Notification processing unavailable.' }); }
 };
}
export default createNotificationHandler();
