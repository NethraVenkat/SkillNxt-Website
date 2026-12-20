# Targeted notification lifecycle testing (LOCAL IMPLEMENTATION; NOT ACTIVATED)

No hosted migration, configuration change, enquiry creation or email send is authorized by this document. Existing hosted baseline: four synthetic enquiries and four pending notifications; attempts/delivery/logs/scheduled runs zero. The standalone provider smoke test was user-verified Delivered; this does not establish application lifecycle delivery.

## Changed implementation
- Additive migration: supabase/migrations/202612200003_scoped_notification_claim.sql. Run only after separate staging migration approval. Migrations 001 and 002 remain unchanged.
- api/enquiry-notifications.js: existing bearer-authorized POST endpoint, with explicitly scoped test mode. No new endpoint or secret.
- server/notification-targeted.test.js: embedded PostgreSQL isolation and worker regression tests.

Migration 003 changes only the preliminary ageing UPDATE predicate: `(p_id is null or n.id=p_id)`. Targeted ageing and claims affect the specified UUID only; null retains unrestricted behaviour. CREATE OR REPLACE preserves function OID, owner and ACL; signature remains claim_enquiry_notifications(uuid default null), SECURITY DEFINER, SET search_path=''. A prerequisite assertion prevents creation of an accidentally public function if migration 001 is missing. No tables, policies, roles, grants, schedules or activation flags are created/changed. Applying the function definition does not run it or modify records. Local tests verify full function metadata equality before/after, role permissions and unchanged unrelated rows, including aged records.

## Proposed configuration (not applied)
Only Preview / staging/hosted-enquiries:
- ENQUIRY_NOTIFICATION_TEST_ENABLED=false by default; literal true only with separate activation approval.
- ENQUIRY_NOTIFICATION_TEST_ID=one separately approved new synthetic UUID. It must NEVER be one of the four protected originals. Non-secret server-only allowlist.
- ENQUIRIES_ENABLED=true (existing staging intake).
- ENQUIRY_EMAIL_ENABLED=false REQUIRED even while targeted mode is active.
- ENQUIRY_EMAIL_FROM=notifications@notify.skillnxt.in EXACTLY.
- ENQUIRY_EMAIL_TO=info@skillnxt.in EXACTLY; comma lists rejected.
- Existing Vercel RESEND_API_KEY and CRON_SECRET remain server-side; no new credential required.

Platform guards: VERCEL_ENV must equal preview; VERCEL_TARGET_ENV, when present, must equal preview; VERCEL_GIT_COMMIT_REF must equal staging/hosted-enquiries; SUPABASE_URL must equal https://ukekgqcfbmjfdsadueth.supabase.co. Missing platform/branch or incorrect database fails closed. These are read from server environment, never caller-supplied headers/body. Do not override platform metadata to make an environment pass. NODE_ENV is deliberately not used: a Preview build also normally runs production-optimized code. Normal Vercel Authentication remains enabled. Production, development and custom-target deployments cannot use this test path under truthful platform metadata.

While targeted mode is active, unrestricted worker requests are rejected. The only accepted body is `{ "mode":"targeted-test", "id":"CONFIGURED-UUID", "simulateFailure":true }`, or the same body with simulateFailure false/omitted. Extra keys, invalid/mismatched IDs or nonboolean failure controls are rejected. Authorization and intake checks occur first. Wrong sender/recipient/global email flag/provider configuration is rejected before RPC access. Claimed job must be the selected ID, at most one record, with matching details ID and email info@skillnxt.in. Unexpected claim results produce only a generic 503; no send. An invalid selected record discovered after claim may retain its lease until expiry; stop and investigate without editing unrelated records.

Only this worker call passes a private copied env object with email=true to the existing delivery function. It does NOT mutate process.env. Ordinary form submissions and identical retries still see global email=false and cannot invoke this mechanism. Failure simulation replaces only the email transport with a function that throws before network access. The Supabase RPC adapter still uses its normal transport. Both claim and completion RPCs are restricted to the configured UUID. Responses expose existing processing counts only, not credentials or payloads. No logging was added.

## Approval and execution order
1. Review local implementation/tests, then separately approve commit/push/Preview release and migration 003. Record all four original details AND complete notification rows before any hosted changes.
2. Apply migration 003 only to the approved staging database; verify function definition, OID/owner/ACL/security-definer/search_path and unchanged record snapshots. Verify migration 002 dispatcher/cron still disabled.
3. Deploy reviewed code with test mode false/absent and global email false. Do not configure test ID or activate mode before migration verification.
4. With separate enquiry-creation approval, create ONE synthetic Other enquiry through the existing authenticated form and normal Turnstile, submitted email info@skillnxt.in, message clearly synthetic/no response. Normal API generates its new ID. Totals become five enquiries/five pending notifications. Capture the new UUID and confirm it is not any protected original.
5. With separate configuration/activation approval, set the two Preview branch-scoped test variables and redeploy; keep global email false, dispatcher false, cron inactive. Verify exact project/commit/origin and deployed flags.
6. Establish the secure operator client described below. Send one targeted request with simulateFailure=true. Expected HTTP 200 counts processed/claimed1/sent0. Selected row pending, attempts1, first_attempt_at populated, provider_id/sent_at null, lease/lock cleared, next_attempt_at about 15 minutes later. Resend receives zero requests from this simulation. Four originals unchanged.
7. Invoke immediately only if the extra zero-send check is approved: expected claimed0/sent0 while not due. Otherwise wait naturally for next_attempt_at. Do not manually change hosted deadlines.
8. With separate authorization for ONE external application email, invoke same ID with simulateFailure=false after due. Expected processed/claimed1/sent1. Selected row sent, attempts2, provider_id and sent_at populated, lease/lock null. Resend Delivered and GoDaddy receipt required. Verify From notifications@notify.skillnxt.in, single To info@skillnxt.in, Reply-To info@skillnxt.in from stored synthetic details, category/reference subject and full plain-text body. Application formats subject as `SkillNxT other enquiry` followed by a middle dot and UUID. Record matching provider ID in DB and Resend. No customer acknowledgement is sent.
9. Repeat targeted invocation once with separate duplicate-check approval: claimed0/sent0, unchanged attempt count and no additional email. Compare full snapshots for all four originals after EACH state-changing step; they must remain pending/attempts0 with no lease/provider/timestamps. Expect five total records, four pending/one sent after success. Dispatch logs and scheduled runs remain zero.
10. Disable test mode, remove test ID and redeploy under separate rollback/cleanup approval. Inspect old enabled deployment URLs too: environment changes do not retroactively disable old deployments. Preserve protection and retire any old test-enabled Preview under explicit approval. Do not delete evidence records.

## Secure operator invocation plan (supersedes cookie transfer)

Use the local Playwright client and masked PowerShell launcher documented in [OPERATOR-ACCESS-AND-ROTATION.md](OPERATOR-ACCESS-AND-ROTATION.md). Normal interactive Vercel Authentication is shared automatically through context.request. No manual cookie extraction, bypass secret or browser-console worker credential is used. The original CRON_SECRET is unavailable: a separately approved staging-only generation, password-manager retention, rotation and coordinated Preview deployment are prerequisites. No actual secret has been generated or rotated.

## Regression coverage and limits
Embedded PGlite tests execute real 001/003 SQL with disposable roles/data. Extension-backed hosted scheduling is not activated or exercised. Targeted tests cover ACL/owner/security/search_path preservation, unrelated aged/pending/sent snapshots, selected ageing, unrestricted claims, safety guards, simulated failure with zero email calls, retry delay, attempts, lease clearing, idempotency key, formatting, no resend after success, ordinary submission isolation. Existing tests retain general lease recovery, wrong lease rejection, simulated delivery retry and all enquiry categories. Provider transports in local tests are simulated; actual Vercel-key delivery, hosted SQL permissions, dashboard/system-variable availability, authenticated operator transport and mailbox contents remain unverified. Hosted missing/disallowed Origin rejection remains NOT TESTED. No physical-device/screen-reader acceptance is established here.

## Stop / rollback
Stop on any original-row change, unexpected claim, extra recipient/send, wrong database/platform, enabled scheduler, uncertain delivery or secret exposure. Disable/remove test controls and redeploy only with approval; no automatic rollback writes. Keep global email=false and dispatcher/cron disabled. Review and retire old active Preview URLs separately. A sent email cannot be recalled. Do not reset attempts, rewrite sent states, delete records or blindly resend on timeout. The existing provider idempotency key is skillnxt-enquiry/UUID; its provider protection window is finite. Uncertain older jobs must retain manual-review safeguards.

Retain migration 003 as the general scoped-claim correctness fix. Remove temporary targeted-worker override/failure injection and the two test settings before production launch in a separately reviewed change, even though production guard blocks execution. Keep useful isolation regression tests. This avoids carrying an administrative test capability into the final production release.

## Verified local results (20 December 2026)
- Complete tracked suite plus the new proposed tracked test file: 91 passed, zero failed/skipped.
- Focused targeted suite: 30 passed, zero failed/skipped.
- Production build: passed under Node.js 24.21.0, Vite 6.4.6. Existing React Router use-client directive warnings only.
- JavaScript syntax, git diff checks, whitespace scans (including untracked files) and credential-pattern scan: passed.
- Migration 001/002 contents match HEAD; HEAD remains aa882e354026a75f7ca63888cbe3458a39673c7f.
- No hosted tests, migration execution, sends, environment modifications, commits, pushes or deployments performed. Files remain local and uncommitted.
