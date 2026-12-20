# SkillNxT deployment and provider setup

For direct dashboard links, expected outcomes for each manual step and the exact
approval sequence, use [PROVIDER-CONFIGURATION.md](PROVIDER-CONFIGURATION.md).

Migration 002 compatibility correction: use the reviewed current source that
captures `cron.schedule()`'s job ID and disables it with `cron.alter_job(id,
active := false)` within the same transaction. Do not UPDATE `cron.job` directly
or grant extra privileges. A failed prior application must be confirmed rolled
back before retry; an already-applied migration needs a reviewed forward change.

Status: implementation prepared locally. No deployment, provider account, DNS change,
live database submission or real email has been activated by this work.

## Architecture and the production 405

The existing Vercel catch-all rewrote `/api/enquiries` to static `index.html`.
`server/index.js` is an Express/SQLite development server and was never a Vercel
Function. Static hosting cannot execute its POST handler or persist SQLite.

`api/enquiries.js` now runs on Vercel's Node.js runtime. It validates the request,
consumes a shared PostgreSQL rate bucket, verifies Turnstile's token/action/hostname,
then calls a restricted Supabase RPC. The RPC atomically stores the enquiry and a
notification job. A UUID identifies retries: identical details return the saved
reference; changed details with that ID return 409. No database failure produces
success. Browser forms retain their inputs after errors.

Resend is attempted only after the database commit. Its failure cannot remove the
enquiry or change a committed submission into a failure. Leased outbox jobs support
retries across Function instances. Resend acceptance is recorded as `sent`; this
means accepted by the provider, **not proof of inbox delivery**. Check Resend delivery
events, bounces and the authorised recipient inbox during approved live testing.

## 1. Create Supabase

1. Create an organisation/project at https://supabase.com/dashboard using a team-owned
   account. Enable MFA and choose a region close to the Vercel Function region.
2. Set a strong database password in the provider. Do not paste it into chat or Git.
3. Run `supabase/migrations/202612200001_enquiries.sql` once in the SQL editor as
   the project database administrator. It uses a private schema, RLS, explicit
   revocations for anonymous/authenticated users and service-role-only RPC execution.
4. From Project Settings → API/Data API, copy the project URL and **legacy service_role
   key** directly into Vercel's private environment settings. This adapter expects
   the JWT service_role key, not the browser anon/publishable key or an `sb_secret_`
   key. Never put it in a `VITE_` variable.
5. Keep the private schema out of exposed Data API schemas. The four public RPCs
   are the API's only access paths. Confirm anonymous and authenticated access is
   denied on the real project before activation; local PostgreSQL tests cannot
   verify an account's dashboard settings or role customisations.
6. Restrict project membership to the authorised team. Select a retention period,
   backup/PITR plan and a restore drill appropriate to enquiry data. No automatic
   deletion of enquiries has been assumed. Rate buckets are purged after one day.

## 2. Create Resend

1. Create a team-owned Resend account at https://resend.com/ and add a sending domain.
2. A DNS administrator must add the exact SPF/DKIM records Resend supplies and verify
   the domain. Keep existing business mail DNS intact. Choose and confirm a sender
   such as an approved enquiries address; this repository does not choose one.
3. Create a sending API key restricted to the approved domain where supported. Add
   it as `RESEND_API_KEY` in Vercel private settings.
4. Confirm the authorised internal recipient addresses and set `ENQUIRY_EMAIL_TO`
   (comma-separated) and the verified `ENQUIRY_EMAIL_FROM`. No visitor address is
   accepted as the notification destination. Visitor email is used as Reply-To.
5. Leave `ENQUIRY_EMAIL_ENABLED=false` until explicit owner approval to send emails.
   The code uses plain text, so form input cannot become email HTML.

## 3. Create Cloudflare Turnstile

1. Create a Managed Turnstile widget in a team-owned Cloudflare account. The site
   does not need to move its DNS/proxy to Cloudflare.
2. Register `www.skillnxt.in`; register each exact approved preview hostname separately
   for staging tests. Do not enable arbitrary hostnames or accept arbitrary Origins.
3. Set the public widget key as `VITE_TURNSTILE_SITE_KEY` at build time. Set the
   matching secret only as `TURNSTILE_SECRET_KEY` on the Function runtime.
4. Set `TURNSTILE_HOSTNAMES` to the exact allowed hostnames without protocol. The
   server additionally requires the action `enquiry`. Tokens are never stored.
5. The script loads only on form submission. Interaction-only appearance preserves
   the existing layout unless Cloudflare requires a challenge. Compact sizing is
   used below 300px form width. CSP permits the required Cloudflare script/frame.
6. Use Cloudflare's documented test keys only in isolated previews and never claim
   dummy-key success as production spam protection. A fresh token is obtained for
   every retry because tokens expire and are single use.

## Environment variables

Copy `.env.example` as a private local environment file if needed. Vercel env changes
require a new deployment. Production and Preview values must be scoped separately.

| Name | Purpose | Exposure |
| --- | --- | --- |
| `VITE_TURNSTILE_SITE_KEY` | Matching widget site key; requires rebuild | Public browser value |
| `ENQUIRIES_ENABLED` | Explicit `true` activates writes; default false | Server only |
| `ENQUIRY_EMAIL_ENABLED` | Explicit `true` activates email; default false | Server only |
| `SUPABASE_URL` | Project HTTPS URL | Server configuration |
| `SUPABASE_SERVICE_ROLE_KEY` | Legacy JWT service role key | Secret, server only |
| `SITE_URL` | Canonical build origin; default https://www.skillnxt.in | Server/build |
| `ENQUIRY_ALLOWED_ORIGINS` | Exact comma-separated browser Origins; defaults SITE_URL | Server only |
| `TURNSTILE_SECRET_KEY` | Widget verification secret | Secret, server only |
| `TURNSTILE_HOSTNAMES` | Exact comma-separated verified widget hostnames | Server only |
| `ENQUIRY_RATE_SALT` | Random private value for IP rate-key HMAC; at least 32 random bytes | Secret, server only |
| `RESEND_API_KEY` | Sending key | Secret, server only |
| `ENQUIRY_EMAIL_FROM` | Verified, authorised sender | Server only |
| `ENQUIRY_EMAIL_TO` | Authorised team recipients, comma-separated | Server only |
| `CRON_SECRET` | Random bearer secret for protected notification retry endpoint | Secret, server only |

Generate salts/secrets in a password manager; enter them directly into the provider
settings. Never prefix secrets with `VITE_`, put them in URLs, print them in logs or
commit `.env` files. `.env.example` contains names and inactive defaults only.

## Vercel environment configuration, step by step

1. After configuration approval, open the intended Vercel project, then **Settings
   → Environment Variables**. Confirm the project and team before entering values.
2. Add every variable in the table above. Choose **Preview** for isolated staging
   values. Use a separate Supabase project and matching Turnstile widget there.
   Choose **Production** separately for approved production values; do not copy
   staging keys into that scope by default.
3. Set `ENQUIRIES_ENABLED=false` and `ENQUIRY_EMAIL_ENABLED=false` in both scopes.
   Enter secrets directly from each provider/password manager into private settings.
   `VITE_TURNSTILE_SITE_KEY` is the only intentionally public credential identifier.
4. Set `SITE_URL` to the approved canonical origin for the build. For staging tests,
   set the exact Preview Origin in `ENQUIRY_ALLOWED_ORIGINS` and its hostname in
   `TURNSTILE_HOSTNAMES`; register that same hostname with Cloudflare. Do not use
   wildcard Origins. Set sender/recipients only to approved team addresses.
5. Save the settings. Environment changes affect a new deployment, so create a new
   protected Preview only after deployment approval. Verify the effective variable
   scopes without printing secret values. A changed public site key needs a rebuild.
6. Keep the matching `CRON_SECRET` in Supabase Vault using the exact entry name in
   NOTIFICATION-OPERATIONS.md. Applying migration 002 leaves the job inactive.
7. Enable staging writes, test email and scheduled execution only under the separate
   approvals described below. Production flags stay false until production release
   and live-activation approval. Redeploy after each approved runtime env change.

## 4. Preview and release, only after owner approval

1. Required access: Vercel project/build/env permissions; Supabase administrator;
   Cloudflare Turnstile administrator; Resend domain/sending access; DNS administrator;
   authority to approve internal notification recipients and retention/backups.
2. Use Node.js **24.x** in the Vercel project. Framework preset Vite; repository root
   is this folder; install `npm ci`; build `npm run build`; output `dist`.
   Keep development dependencies installed for the build. No new runtime dependency
   is needed for the backend; provider APIs use server-side `fetch`.
3. Review the diff and commit an identifiable release. Ensure both activation flags
   are false. After preview-deployment approval, create a protected Preview deployment.
   Do not promote it to production as part of this preparation.
4. Verify all 18 direct URLs/refreshes, initial route-specific HTML metadata, robots,
   sitemap, `/challenge` and random unknown paths returning HTTP 404. Verify `/schools`,
   `/parents`, `/impact` and `/programs` resolve to their `.html` files despite matching
   public asset directories. Vercel clean-URL precedence needs an actual Preview check.
5. Obtain approval to enable writes in an **isolated staging Supabase project** with
   synthetic details only. Test school, parent and other forms, invalid fields,
   wrong Origin, missing/expired/wrong-host tokens, duplicate IDs, conflicts, the
   eleventh rate-limited attempt, database outage and retry after a lost response.
   Keep email disabled. Verify persisted records and exactly one outbox job per ID.
6. Obtain explicit approval for an email test to an authorised test recipient.
   Confirm verified domain, From/To, Reply-To, delivery events and inbox receipt.
   Test provider rejection/timeout and recovery while verifying the enquiry remains.
7. Prepare the supplied Supabase scheduled dispatcher using [NOTIFICATION-OPERATIONS.md](NOTIFICATION-OPERATIONS.md).
   After approval it POSTs to `/api/enquiry-notifications` every five minutes with
   its private bearer secret. No scheduler has been installed or activated in an
   account. The worker claims up to two due jobs per call; monitor backlog and adapt
   approved capacity if traffic exceeds 24 queued jobs/hour. Initial submission
   also attempts its own notification immediately.
8. Jobs retry with the same Resend idempotency key. They stop after six attempts or
   22 hours from the first attempt, before Resend's 24-hour deduplication expiry.
   For `manual_review`, inspect Resend's log and actual recipients before any manual
   resend. Do not reset uncertain jobs blindly. A scheduler outage needs an operator.
9. Only after owner approval, promote the tested deployment and deliberately enable
   production writes/email. Do not assume Preview secrets or data are production.
10. Recheck HTTPS/www redirects in Vercel domain settings, security headers, actual
    POST behavior, all routes and real-device loading. No real customer data or email
    may be used for testing without authorisation.

## Rollback and incident recovery

1. First disable `ENQUIRIES_ENABLED` and `ENQUIRY_EMAIL_ENABLED` and redeploy the
   approved code if intake/delivery must stop. Pause the retry scheduler.
2. Use Vercel Deployments → the previously known-good deployment → Instant Rollback
   / Promote, according to project permissions. Record both deployment IDs in the
   release record. The old deployment has the known API 405; communicate the fallback
   business email while intake is disabled.
3. Do **not** drop the database schema, delete enquiries or undo the additive storage
   deployment during a frontend rollback. Reconcile pending jobs and preserve records.
4. Environment variables are deployment-scoped: verify the effective flags and
   credentials on the selected rollback deployment. Rotate compromised keys at their
   providers and replace Vercel values; do not disclose them in incident reports.
5. Restore a database backup only through a separately approved recovery procedure.

## Local checks and limitations

`npm test` includes the original suite and a real embedded PostgreSQL/PGlite execution
of the migration and permission assertions, plus provider-failure tests using fake
transport. PGlite is a development-only dependency. It does not verify Supabase's
hosted REST gateway, Vercel routing, Cloudflare's real widget or email delivery.
`node scripts/check-enquiry.mjs` tests the isolated Express/SQLite development API.
SQLite is not a production persistence substitute.

References: [Vercel Functions](https://vercel.com/docs/functions/configuring-functions/advanced-configuration),
[clean URLs](https://vercel.com/docs/project-configuration/vercel-json),
[custom 404](https://vercel.com/docs/custom-error-pages),
[Supabase function privileges](https://supabase.com/docs/guides/database/functions),
[Supabase API access](https://supabase.com/docs/guides/api/securing-your-api),
[Turnstile server validation](https://developers.cloudflare.com/turnstile/get-started/server-side-validation/),
[Resend idempotency](https://resend.com/docs/dashboard/emails/idempotency-keys).
