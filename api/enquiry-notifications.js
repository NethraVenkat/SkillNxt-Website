import { authorizedRetry } from '../server/production-enquiries.js';
import { supabaseRpc } from '../server/supabase.js';
import { deliverNotifications } from '../server/notifications.js';
export function createNotificationHandler({ env = process.env, rpc, fetchImpl = fetch } = {}) {
 return async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') { res.setHeader('Allow', 'POST'); return res.status(405).json({ message: 'Use POST.' }); }
  if (!authorizedRetry(req, env)) return res.status(401).json({ message: 'Unauthorized.' });
  if (env.ENQUIRIES_ENABLED !== 'true') return res.status(503).json({ message: 'Submissions are disabled.' });
  try { return res.status(200).json(await deliverNotifications({ env, rpc: rpc || supabaseRpc(env, fetchImpl), fetchImpl })); }
  catch { return res.status(503).json({ message: 'Notification processing unavailable.' }); }
 };
}
export default createNotificationHandler();
