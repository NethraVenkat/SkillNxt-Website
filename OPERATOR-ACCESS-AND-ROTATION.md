# Secure staging operator and CRON_SECRET rotation (PREPARATION ONLY)

No real replacement secret was generated. No commands in this procedure have been executed against hosted services. No Vault values were retrieved. Existing application/worker implementation remains local and uncommitted. This document supersedes the manual cookie-extraction proposal.

## Files and local tool setup
- scripts/notification-operator.mjs: Playwright driver and transport-injected core.
- scripts/notification-operator.ps1: masked credential launcher, anonymous stdin pipe, no credentials in arguments or files.
- scripts/new-staging-cron-secret.ps1: reviewed generator/clipboard workflow; requires explicit typed approval before generation.
- server/notification-operator.test.js: simulated responses only; no hosted requests or real credentials.

Normal Vercel Authentication happens interactively in a new non-persistent browser context. context.request shares that session's cookies automatically. No cookie extraction, storageState file, persistent browser profile, global bearer header, HAR/video/trace, bypass secret or vercel curl is used. Vercel curl retrieves/generates an automation bypass token and is disallowed for this test. Vercel REST management tokens do not replace worker authentication. Sensitive/Secret CRON_SECRET cannot be recovered by env pull.

References:
https://vercel.com/docs/cli/curl
https://vercel.com/changelog/environment-variables-now-use-config-and-secret-types
https://playwright.dev/docs/api/class-apirequestcontext
https://playwright.dev/docs/api/class-browsercontext

Playwright is NOT installed into application package.json/lockfile. After separate local-tool setup approval, from repository root:
```powershell
npm.cmd install --prefix skillnxt-final-audit/operator-tools --no-save --package-lock=false playwright@1.66.1
```
Use the existing installed Chrome browser only if separately reviewed client launch configuration is changed; current client uses Playwright Chromium. Its browser install is a separate local download (no hosted application access):
```powershell
node skillnxt-final-audit/operator-tools/node_modules/playwright/cli.js install chromium
```
Version 1.66.1 was checked against the official npm registry during review. It is not yet locally installed or browser-verified here. Tool downloads do not require infrastructure or application dependency changes. Do not run tools with DEBUG/PWDEBUG/NODE_OPTIONS/NODE_DEBUG enabled; launcher and client reject those settings. Do not use command tracing, recorders, request loggers or shell transcripts for credential operations.

## Stage A: non-sending access probe before migration/configuration
After separate hosted GET approval:
```powershell
& .\scripts\notification-operator.ps1 -Mode probe
```
Type PROBE. No CRON_SECRET is requested. Sign into Vercel manually in the browser window. After return to the exact staging /contact page and application loading, approve the non-secret browser confirmation dialog. The client makes ONE GET to the pinned /api/enquiry-notifications endpoint, no Authorization header, redirects/retries zero, timeout 15 seconds. Expected 405, Allow POST and message Use POST. Failure or authentication redirect stops; no POST follows. This checks cookie-based access only, NOT worker bearer authentication. Interactive SSO redirects are necessary and allowed only in the visible login browser, never the operator HTTP client.

The origin is hard-coded:
https://skill-nxt-website-git-sta-56c131-nethravenkat510-6457s-projects.vercel.app
Endpoint /api/enquiry-notifications; intended project skill-nxt-website and branch staging/hosted-enquiries must be verified manually in the dashboard. The client does NOT claim to independently verify deployment metadata from an application response.

## Stage B: read-only dependency inventory
Repository dependencies: server/production-enquiries.js authorizedRetry checks CRON_SECRET; api/enquiry-notifications.js uses it. Supabase migration 002 reads vault entry skillnxt_notification_cron_secret and sends it to skillnxt_notification_worker_url. Existing automated tests use isolated-only fixtures. No other runtime consumers were found in this repository. External consumers are not established by source inspection.

Owner may run this metadata-only SQL after separate approval (no decrypted values):
```sql
select name, count(*) as entry_count
from vault.secrets
where name in ('skillnxt_notification_cron_secret',
               'skillnxt_notification_worker_url',
               'skillnxt_notification_protection_bypass')
group by name order by name;
select enabled from skillnxt_private.notification_dispatcher where singleton;
select jobid,active from cron.job where jobname='skillnxt-enquiry-notifications';
```
Hosted entry existence is currently UNKNOWN. Leave Vault and dispatcher untouched for manual tests. If a stored cron secret exists, it may become stale relative to the newly rotated Preview. Record this pending coordination; do not enable scheduling until the owner separately updates/verifies the Vault worker URL and credential. Do not create or use the optional automation bypass entry. Do not rotate any other project's keys or a production Vault secret. Review password-manager/operations records for external consumers without reading secrets into reports.

## Stage C: generation and password-manager retention (separate approval)
Do not execute now. After explicit generation approval:
1. Windows Settings > System > Clipboard: turn Clipboard history OFF and Sync across devices OFF before generation. Clear existing clipboard history if appropriate. Use a trusted desktop without clipboard monitors or screen capture of hidden secret fields.
2. Open a trusted PowerShell session. Run:
```powershell
& .\scripts\new-staging-cron-secret.ps1
```
3. Type GENERATE STAGING SECRET only after approval. The script calls .NET RandomNumberGenerator.GetBytes on 32 bytes (256 bits), encodes 64 lowercase hex characters, and copies the value without printing it.
4. Paste ONLY into the hidden password field of a new password-manager entry labelled SkillNxT / skill-nxt-website / Preview / staging/hosted-enquiries / CRON_SECRET. Save it. No value in notes/chat/source/terminal.
5. Return to the generator and press Enter; finally clears clipboard, byte buffer and temporary references. The script performs NO Vercel update. Managed strings can exist transiently in memory and cannot guarantee immediate erasure. Keep clipboard history/sync disabled until the sequence is complete.

## Stage D: one coordinated safe release plus activation release
Two Preview deployments are recommended, each separately approved:
A. Combine the already-reviewed worker code with the secret rotation, while ENQUIRY_NOTIFICATION_TEST_ENABLED=false and ENQUIRY_EMAIL_ENABLED=false. This avoids a standalone secret-only deployment. Migration 003 requires separate approval and verification before any targeted activation.
B. After authenticated bearer verification and approval of the new synthetic UUID, set the two test settings and create the targeted-enabled Preview. This second deployment is deliberate: it verifies the rotated bearer with test mode disabled before enabling send-capable mode. Do not skip that boundary to save one deployment.

Exact manual rotation scope:
1. Open https://vercel.com/nethravenkat510-6457s-projects/skill-nxt-website/settings/environment-variables . Confirm project name skill-nxt-website; do not select skillnxt-website.
2. Find the CRON_SECRET override scoped to Preview AND staging/hosted-enquiries. If only a shared/Production value exists, STOP and review scope; do not overwrite it. A new branch-only override requires separate confirmation of scope.
3. Edit only that entry. Keep type Secret, select Preview only and exact branch staging/hosted-enquiries. Exclude Production/Development/other branches.
4. Copy replacement from password manager into the dashboard's secret value field. Save; do not reveal the value. Immediately clear clipboard with `Set-Clipboard -Value ''`.
5. Do not use the dashboard Redeploy action automatically. Coordinate the one approved code push/Preview release so it includes the new value, test mode false, global email false, unchanged database/Turnstile/origin settings. Inspect exact commit/Preview/project/protection afterward. Setting changes do not modify existing deployments.
6. Verify dispatcher false and cron inactive using read-only SQL; preserve four original records. No Supabase Vault change is needed to run manual tests, but a stale Vault credential remains a documented scheduler blocker.

## Stage E: safe rotated-bearer probe (only AFTER new worker code is verified deployed)
```powershell
& .\scripts\notification-operator.ps1 -Mode bearer-probe
```
Type BEARER-PROBE and paste password-manager value at the MASKED prompt. Never provide a command-line credential. PowerShell forwards it through the child process's anonymous stdin pipe; no env file/global env variable/command argument is used. Sign in normally; review dialog.
The client makes at most TWO operator HTTP requests: GET probe as above, then ONE POST with mode targeted-test, deliberately invalid UUID not-a-uuid, simulateFailure true, bearer auth only on POST. Expected 403 Notification test mode unavailable. This is safe in the reviewed new worker with test mode disabled; NEVER run against the historical worker, which ignored the test body. The expected application 403 establishes passage through existing worker bearer authorization and intake gates but must be combined with dashboard checks for deployment/test settings. A 401, 302, 400 or different response stops the run; no retry.

## Stage F: configure the one approved future UUID and lifecycle calls
No UUID has been configured; execution currently fails closed for all lifecycle modes. After separately approved new enquiry creation with submitted email info@skillnxt.in (never reuse any of the four originals), review read-only database proof and configure ONLY this ignored local file:
skillnxt-final-audit/operator-target.json
```json
{
  "approvedUuid": "REPLACE_WITH_SEPARATELY_APPROVED_NEW_SYNTHETIC_UUID",
  "approvedDeploymentId": "REPLACE_WITH_APPROVED_TARGETED_PREVIEW_DEPLOYMENT_ID"
}
```
The file contains no credentials. Client rejects placeholders/invalid values, missing deployment, and the known protected original UUID. Owner must independently ensure none of the four protected UUIDs are used; the client does not retrieve their complete list or inspect DB. The server's exact configured UUID allowlist provides the other check. Target deployment ID is an operator-reviewed label, not remotely verified by the client. Confirm stable URL alias assignment manually before each invocation.

After separate test settings/redeployment and send approval, one command per authorized action:
```powershell
& .\scripts\notification-operator.ps1 -Mode simulate
# Pause for SQL: selected pending, attempts1, no provider ID, retry due in ~15min.
# Wait for actual hosted next_attempt_at. Never modify it to accelerate testing.
& .\scripts\notification-operator.ps1 -Mode retry
# Pause for SQL and Resend/mailbox: sent, attempts2, one real message only.
& .\scripts\notification-operator.ps1 -Mode duplicate
# Pause for SQL: no further attempt/send; four originals unchanged.
```
Each process requires typed mode confirmation, masked secret, normal browser authentication and a second non-secret browser confirmation. Each makes at most two operator requests (GET, then one POST), with no polling/retries/redirects. Expected counts: simulate claimed1/sent0; retry claimed1/sent1; duplicate claimed0/sent0. All controls stay manual. No valid Turnstile token or enquiry POST is generated by the operator. The browser must not be used to submit forms during the session. Application global email=false; dispatcher/cron inactive. After each call verify full snapshots for the protected four plus target row. The client never prints secret, bearer header, cookie or payload.

## Cleanup, rollback and old deployments
- Close the dedicated browser/client, clear clipboard, close PowerShell. Secure inputs and unmanaged buffer disposed; managed credential references cleared. No auth-state files are saved. Do not enable Playwright traces/HAR/debug logs. The OS, password manager and trusted local process necessarily handle secrets in memory.
- A failed request may already have changed selected notification state or sent mail. Stop; inspect DB/Resend. Do not rerun automatically or change idempotency key.
- Disable targeted settings and deploy a reviewed disabled Preview under separate approval. Retire ALL exact test-enabled Preview deployment IDs in both linked projects if applicable: project > Deployments > exact Preview > ... > Delete. Review list before deletion; never select a project-wide deletion or Production.
- New configuration or CRON_SECRET does NOT invalidate old deployment snapshots. Old test-enabled URLs must be retired explicitly. Retain a known-safe disabled Preview. Deletion removes that deployment as a rollback candidate.
- The old CRON_SECRET is unavailable; do not attempt to restore an unknown value. Preserve the replacement in the password manager. If a rotation is compromised, approve another staging-only rotation and coordinated redeploy; do not enable scheduling or replace production keys.
- Keep migration 003's scoped correctness fix. Remove temporary worker test capability/config before production after review. Existing records are never deleted/reset by this procedure.

## Current verification limits
Operator unit tests use simulated API responses and fake browser objects; no real Vercel login, deployment, mailbox or HTTP call was exercised. Dependency installation/real browser probe remains pending. PowerShell launcher/generator are syntax-checked; no actual replacement secret was generated. Hosted Vault entries are unknown. Hosted Origin rejection remains NOT TESTED. No credential rotation, hosted changes or sending has occurred.

## Execution policy and verified local results
If Windows blocks local ps1 files, do not change machine/user policy globally. After local execution approval, a process-only RemoteSigned invocation may be used if organizational policy allows it:
```powershell
powershell.exe -NoProfile -ExecutionPolicy RemoteSigned -File .\scripts\notification-operator.ps1 -Mode probe
powershell.exe -NoProfile -ExecutionPolicy RemoteSigned -File .\scripts\new-staging-cron-secret.ps1
```
These are future manual actions, not commands executed here. The generator command MUST wait for explicit actual-secret generation approval. Process-only Windows execution policy is unrelated to Vercel Deployment Protection; no Vercel bypass is configured. If organization policy blocks execution, stop and ask the administrator rather than attempting a policy workaround.

Local results: 104/104 tests passed (all prior tracked tests plus new targeted and operator tests); operator subset 13/13 passed. Both PowerShell scripts parse successfully; JavaScript syntax and diff checks pass; new files pass whitespace and credential-pattern scans. No Playwright dependency or browser was installed here. No actual normal-SSO/shared-cookie request or end-to-end masked PowerShell-to-Node credential exchange was executed. No production build rerun was needed for this operator-only change; the prior targeted-worker production build passed. Existing application dependency metadata remains unchanged.
