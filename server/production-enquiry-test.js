import { timingSafeEqual } from 'node:crypto';
import { createEnquiryHandler } from './production-enquiries.js';
import { supabaseRpc } from './supabase.js';
import { validResendKey } from './notification-diagnostics.js';

const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const shaPattern = /^[0-9a-f]{40}$/i;
const deploymentPattern = /^dpl_[A-Za-z0-9]+$/;
const secretPattern = /^[0-9a-f]{64}$/;
const PRODUCTION_SUPABASE_URL = 'https://wduoohlbguaazyqtntbw.supabase.co';
const PRODUCTION_VERCEL_PROJECT_NAME = 'skill-nxt-website';
const allowedBodyKeys = new Set(['id','category','name','email','phone','message','organisation','turnstileToken','website']);
const TEST_NAME = 'SkillNxT Production QA';
const TEST_EMAIL = 'info@skillnxt.in';
const TEST_ORGANISATION = 'SkillNxT QA';
const TEST_MESSAGE = 'PRODUCTION QA ONLY - synthetic enquiry; no response required.';
const TEST_SENDER = 'notifications@notify.skillnxt.in';

const unavailable = res => res.status(404).json({ message: 'Test endpoint unavailable.' });

function authorized(req, secret) {
  const supplied = Buffer.from(typeof req.headers?.authorization === 'string' ? req.headers.authorization : '');
  const expected = Buffer.from(`Bearer ${secret}`);
  return secretPattern.test(secret || '') && supplied.length === expected.length && timingSafeEqual(supplied, expected);
}

function productionTestEnabled(env) {
  return env.ENQUIRY_PRODUCTION_TEST_ENABLED === 'true' &&
    env.ENQUIRIES_ENABLED === 'false' && env.ENQUIRY_EMAIL_ENABLED === 'false' &&
    env.VERCEL_ENV === 'production' && env.VERCEL_GIT_COMMIT_REF === 'main' &&
    env.VERCEL_PROJECT_NAME === PRODUCTION_VERCEL_PROJECT_NAME &&
    typeof env.VERCEL_PROJECT_ID === 'string' && env.VERCEL_PROJECT_ID.length > 0 &&
    env.VERCEL_PROJECT_ID === env.ENQUIRY_PRODUCTION_TEST_PROJECT_ID &&
    // Deployment IDs are per-deployment; the operator pins the approved ID and URL.
    deploymentPattern.test(env.VERCEL_DEPLOYMENT_ID || '') &&
    shaPattern.test(env.VERCEL_GIT_COMMIT_SHA || '') &&
    shaPattern.test(env.ENQUIRY_PRODUCTION_TEST_COMMIT || '') &&
    env.VERCEL_GIT_COMMIT_SHA.toLowerCase() === env.ENQUIRY_PRODUCTION_TEST_COMMIT.toLowerCase() &&
    env.SUPABASE_URL === PRODUCTION_SUPABASE_URL &&
    uuidPattern.test(env.ENQUIRY_PRODUCTION_TEST_ID || '') &&
    env.ENQUIRY_EMAIL_FROM === TEST_SENDER && env.ENQUIRY_EMAIL_TO === TEST_EMAIL &&
    validResendKey(env.RESEND_API_KEY) && secretPattern.test(env.ENQUIRY_PRODUCTION_TEST_SECRET || '');
}

function isSyntheticDetails(details, id) {
  if (!details || typeof details !== 'object' || Array.isArray(details)) return false;
  const expected = {
    id, category: 'other', name: TEST_NAME, role: '', school: '', email: TEST_EMAIL,
    city: '', grades: '', message: TEST_MESSAGE, phone: '', childGrade: '', organisation: TEST_ORGANISATION
  };
  return Object.keys(expected).every(key => details[key] === expected[key]) &&
    Object.keys(details).every(key => Object.hasOwn(expected, key));
}

export function createProductionEnquiryTestHandler({ env = process.env, fetchImpl = fetch, rpc: suppliedRpc } = {}) {
  return async function handler(req, res) {
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    if (req.method !== 'POST') {
      res.setHeader('Allow', 'POST');
      return res.status(405).json({ message: 'Use POST.' });
    }
    if (!productionTestEnabled(env)) return unavailable(res);
    if (!authorized(req, env.ENQUIRY_PRODUCTION_TEST_SECRET)) return res.status(401).json({ message: 'Unauthorized.' });

    let body;
    try { body = req.body; } catch { return res.status(400).json({ message: 'The request was invalid.' }); }
    if (!body || typeof body !== 'object' || Array.isArray(body) ||
        Object.keys(body).some(key => !allowedBodyKeys.has(key)) ||
        body.id !== env.ENQUIRY_PRODUCTION_TEST_ID) {
      return res.status(400).json({ message: 'The request was invalid.' });
    }

    const database = suppliedRpc || supabaseRpc(env, fetchImpl);
    let created = false;
    let storeCalled = false;
    let claimCalled = false;
    let claimedId = null;
    let claimedLease = null;
    let beginCalled = false;
    let finishCalled = false;
    const scopedRpc = async (name, args = {}) => {
      if (name === 'consume_enquiry_rate') {
        // This authenticated one-off path does not create a rate bucket.
        if (Object.keys(args).join('|') !== 'p_key' || !/^[a-f0-9]{64}$/.test(args.p_key || '')) throw Error('invalid test scope');
        return true;
      }
      if (name === 'store_enquiry') {
        if (storeCalled || !isSyntheticDetails(args.p_details, env.ENQUIRY_PRODUCTION_TEST_ID)) return 'conflict';
        storeCalled = true;
        const result = await database(name, args);
        if (result !== 'created') return 'conflict';
        created = true;
        return 'created';
      }
      if (name === 'claim_enquiry_notifications') {
        if (!created || claimCalled || args.p_id !== env.ENQUIRY_PRODUCTION_TEST_ID) throw Error('invalid test scope');
        claimCalled = true;
        const jobs = await database(name, args);
        if (!Array.isArray(jobs) || jobs.length > 1 || jobs.some(job =>
          job?.id !== env.ENQUIRY_PRODUCTION_TEST_ID || job.details?.id !== env.ENQUIRY_PRODUCTION_TEST_ID ||
          !uuidPattern.test(job.lease || '') || !isSyntheticDetails(job.details, env.ENQUIRY_PRODUCTION_TEST_ID))) throw Error('invalid test claim');
        if (jobs.length === 1) {
          claimedId = jobs[0].id;
          claimedLease = jobs[0].lease;
        }
        return jobs;
      }
      if (name === 'begin_enquiry_notification_delivery') {
        if (claimedId !== env.ENQUIRY_PRODUCTION_TEST_ID || beginCalled || args.p_id !== env.ENQUIRY_PRODUCTION_TEST_ID || args.p_lease !== claimedLease) throw Error('invalid test scope');
        beginCalled = true;
        return database(name, args);
      }
      if (name === 'finish_enquiry_notification') {
        if (claimedId !== env.ENQUIRY_PRODUCTION_TEST_ID || !beginCalled || finishCalled || args.p_id !== env.ENQUIRY_PRODUCTION_TEST_ID || args.p_lease !== claimedLease) throw Error('invalid test scope');
        finishCalled = true;
        return database(name, args);
      }
      throw Error('invalid test scope');
    };

    // Reuse the production parser, Origin/Turnstile checks, validation, storage,
    // and notification pipeline. Overrides are private to this authenticated request.
    // Its HTTP 201 confirms storage only; it does not confirm notification delivery.
    const testHandler = createEnquiryHandler({
      env: { ...env, ENQUIRIES_ENABLED: 'true', ENQUIRY_EMAIL_ENABLED: 'true' },
      fetchImpl,
      rpc: scopedRpc
    });
    return testHandler(req, res);
  };
}
