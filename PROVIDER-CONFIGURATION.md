# SkillNxT: manual configuration and approval runbook

Prepared 20 December 2026. Nothing in this runbook has been performed in a provider
account. Account creation, billing, DNS, migrations, deployments, sending, scheduled
execution and deletion require the owner's explicit approval. Reading this guide
or ticking a local checklist does not grant that approval.

Each step below gives its entry link, action and expected evidence. Dashboard links
require login. Supabase's `_` project chooser selects an existing project; confirm
its name and reference before making changes. No project/account identity is assumed.
Vercel project pages are reached from the dashboard because its team/project slugs
have not been confirmed. The audit dashboard also provides a link builder using
non-secret slugs. Never enter credentials in that link builder.

## 1. Decisions and account access

1. [Supabase dashboard](https://supabase.com/dashboard), [Resend dashboard](https://resend.com/overview),
   [Cloudflare dashboard](https://dash.cloudflare.com/), [Vercel dashboard](https://vercel.com/dashboard):
   confirm team-owned accounts, named administrators, MFA, billing limits, selected
   regions and separate staging/production projects. **Expected:** approved account
   names, roles and budget, without copied credentials. **Approval:** provider setup.
2. [Vercel domains](https://vercel.com/dashboard): select the existing SkillNxT
   project, Settings > Domains; identify the actual DNS operator for skillnxt.in.
   Record the production and stable preview origins, authorised notification
   recipients, sender, data owner, retention period, backups and incident owner.
   **Expected:** a written configuration decision; no domain changes yet.

## 2. Supabase and database migrations

1. [New project](https://supabase.com/dashboard/new): after approval, choose the
   approved organisation, name, region, database password and plan. Create separate
   isolated staging and production projects. Store passwords in the team password
   manager. **Expected:** healthy projects and recorded non-secret project references.
2. [SQL editor](https://supabase.com/dashboard/project/_/sql/new): select staging,
   review `supabase/migrations/202612200001_enquiries.sql` and run it once as the
   database administrator. Record release commit, file SHA-256, project reference,
   operator, time and success in the release record. Apply the identical reviewed
   file to production only under separate approval. **Expected:** three private
   tables and four public service-role-only RPCs. SQL transaction failure rolls
   back that migration; investigate instead of removing `begin`/`commit`.
3. [API keys](https://supabase.com/dashboard/project/_/settings/api-keys): open
   **Legacy anon, service_role API keys** and copy the legacy `service_role` JWT
   directly into Vercel's secret `SUPABASE_SERVICE_ROLE_KEY`. Obtain the project
   HTTPS URL from the project's Connect dialog / Data API settings as
   `SUPABASE_URL`. This implementation expects the legacy JWT; do not substitute
   an `sb_secret_`, publishable or anon key. If legacy keys are unavailable, stop
   for an adapter compatibility change and test; never use a browser key to bypass it.
4. [Project settings](https://supabase.com/dashboard/project/_/settings/general):
   open Data API configuration and inspect exposed schemas. Keep
   `skillnxt_private`, `vault`, `net` and `cron` unexposed. Use the SQL editor to
   verify the assertions below. **Expected:** RLS true on every private table,
   anonymous/authenticated privileges false, service-role store RPC true.

```sql
select c.relname, c.relrowsecurity
from pg_class c join pg_namespace n on n.oid=c.relnamespace
where n.nspname='skillnxt_private' and c.relkind='r';
select r,
 has_schema_privilege(r,'skillnxt_private','usage') as private_schema,
 has_function_privilege(r,'public.store_enquiry(jsonb)','execute') as store_rpc
from unnest(array['anon','authenticated','service_role']) r;
select has_table_privilege('anon','skillnxt_private.enquiries','select,insert,update,delete') as anon_table_access;
```

5. [Cron integration](https://supabase.com/dashboard/project/_/integrations/cron/overview):
   enable pg_cron after approval. In the project's Database > Extensions, enable
   pg_net and Vault if not already present. Verify `pg_extension` contains
   `pg_cron`, `pg_net`, `supabase_vault`; installing extensions is distinct from
   activating the delivery job. **Expected:** extension prerequisites available.
6. [SQL editor](https://supabase.com/dashboard/project/_/sql/new): apply
   `supabase/migrations/202612200002_notification_dispatcher.sql` once, then inspect
   the named cron job and private control using `supabase/operations.sql`.
   **Expected:** `skillnxt-enquiry-notifications`, schedule `*/5 * * * *`,
   `active=false`, control `enabled=false`; no outgoing dispatch.
   The corrected file captures the job ID from `cron.schedule()` and uses
   `cron.alter_job(job_id, active := false)` inside the transaction. Direct
   UPDATE on `cron.job` is not required. Verify the hosted function signature
   has `active boolean` and the migration role can execute it; grant no extra
   privileges. The previous staging attempt failed with42501 and was confirmed
   rolled back by the user. Corrected execution remains pending, not a hosted pass.
7. Do not re-run either creation migration on an already migrated project. These
   are run-once SQL migrations, not idempotent installers. The local tests use a
   fresh database. No hosted migration ledger is created automatically; use the
   release record above, or import reviewed versions into the team's established
   Supabase migration process. The prepared 002 includes optional protected-preview
   header support; if an older 002 was already applied elsewhere, stop and prepare
   a reviewed forward migration rather than editing deployed history.

Schema: `enquiries` stores UUID/category/validated JSONB/time; `enquiry_notifications`
stores one job per enquiry with state, attempt times, lease, provider ID;
`enquiry_rate` stores salted IP digest/minute/count. Migration 002 adds private
dispatcher control and request-ID/time log. Enquiry and outbox insert together.
No personal-data query is needed for the privilege checks above.

## 3. Resend

1. [Domains](https://resend.com/domains): after account/DNS approval, Add domain,
   select the approved sending domain or subdomain and region. Copy the exact
   supplied records to the domain's actual DNS provider. Preserve existing business
   mailbox records; receiving mail is not required for these outgoing notifications.
   **Expected:** Resend domain status Verified. Do not guess SPF/DKIM values.
2. [API keys](https://resend.com/api-keys): create a key for this environment with
   Sending access and the approved domain restriction. Save it directly as the
   Vercel secret `RESEND_API_KEY`. **Expected:** separate staging/production keys;
   the key value appears nowhere in source, audit reports or logs.
3. [Domains](https://resend.com/domains): confirm the approved From address belongs
   to the verified domain. Owner confirms exact authorised To addresses. Set
   `ENQUIRY_EMAIL_FROM` and comma-separated `ENQUIRY_EMAIL_TO` in Vercel.
   **Expected:** owner-approved sender/recipient list. Visitor email is Reply-To only.
4. [Email logs](https://resend.com/emails): after **separate external-email-test
   approval**, enable staging email and submit synthetic school/parent/other
   enquiries to the approved internal test recipient. Check acceptance, delivery,
   bounce status, actual inbox and Reply-To. **Expected:** one notification per
   stored enquiry; provider acceptance alone is not inbox delivery. Leave email
   disabled until that approval; local simulated tests do not send mail.

Reference: [domain verification](https://resend.com/docs/dashboard/domains/introduction),
[key management](https://resend.com/docs/dashboard/api-keys/introduction),
[24-hour idempotency](https://resend.com/docs/dashboard/emails/idempotency-keys).

## 4. Cloudflare Turnstile

1. [Turnstile account chooser](https://dash.cloudflare.com/?to=/:account/turnstile):
   after provider approval, Add widget; choose a descriptive environment name,
   approved visitor region, exact hostnames and **Managed** mode. Do not change
   website DNS/proxy. **Expected:** distinct production and staging widgets.
2. [Turnstile](https://dash.cloudflare.com/?to=/:account/turnstile): production
   hostname `www.skillnxt.in`; staging must use its exact stable preview hostname.
   Register the same hostname in the widget and `TURNSTILE_HOSTNAMES`, without
   scheme or path. **Expected:** no arbitrary-hostname configuration. Apex is
   included only if actually serving an approved form, rather than redirecting.
3. Copy site key into `VITE_TURNSTILE_SITE_KEY` and secret into
   `TURNSTILE_SECRET_KEY` directly in Vercel. Rebuild after changing the public
   site key. The code sets action `enquiry`; Siteverify must report that action
   and the allowed hostname. **Expected:** real staging token verification after
   approved preview/writes testing, not just a rendered widget.
4. [Testing documentation](https://developers.cloudflare.com/turnstile/troubleshooting/testing/):
   dummy keys are for isolated tests only. During approved hosted acceptance,
   test missing, expired/reused, wrong-host and wrong-action tokens plus a real
   challenge on iPhone/VoiceOver. **Expected:** rejected tokens create no enquiry;
   a fresh successful check permits one valid submission.

Reference: [widget dashboard steps](https://developers.cloudflare.com/turnstile/get-started/widget-management/dashboard/),
[server validation](https://developers.cloudflare.com/turnstile/get-started/server-side-validation/).

## 5. Vercel settings and exact environment names

1. [Vercel dashboard](https://vercel.com/dashboard): select the confirmed project,
   Settings > Build and Deployment: Vite, correct repository root, Node **24.x**,
   install `npm ci`, build `npm run build`, output `dist`. Keep build-time dev
   dependencies. **Expected:** reviewed build settings, no automatic deployment
   triggered by this preparation. Check Git deployment triggers before any push.
2. Project Settings > Environment Variables: add the following, scope **Preview**
   and **Production separately**, with separate database/provider values. Mark
   secrets Sensitive where supported. Generate private random salts/tokens in
   the password manager, at least 32 random bytes. Do not paste values into chat.

| Exact name | Value source / required setting | Secret? |
| --- | --- | --- |
| `VITE_TURNSTILE_SITE_KEY` | Matching environment widget site key, build-time | Public |
| `ENQUIRIES_ENABLED` | `false` until explicit write activation | No; server only |
| `ENQUIRY_EMAIL_ENABLED` | `false` until explicit sending approval | No; server only |
| `SUPABASE_URL` | Environment's project HTTPS URL | Server config |
| `SUPABASE_SERVICE_ROLE_KEY` | Legacy service_role JWT | Yes |
| `SITE_URL` | Production `https://www.skillnxt.in`; staging approved canonical policy | No |
| `ENQUIRY_ALLOWED_ORIGINS` | Exact permitted HTTPS browser origins, comma-separated | No |
| `TURNSTILE_SECRET_KEY` | Matching widget secret | Yes |
| `TURNSTILE_HOSTNAMES` | Exact widget hostnames, comma-separated, no scheme | No |
| `ENQUIRY_RATE_SALT` | Independently generated private random value | Yes |
| `RESEND_API_KEY` | Environment's restricted sending key | Yes |
| `ENQUIRY_EMAIL_FROM` | Approved sender on verified domain | Server config |
| `ENQUIRY_EMAIL_TO` | Approved internal recipients, comma-separated | Server config |
| `CRON_SECRET` | Independently generated worker bearer token | Yes |

3. [Environment documentation](https://vercel.com/docs/environment-variables):
   saved changes apply to a new deployment; existing deployments retain their
   configuration. Only `VITE_TURNSTILE_SITE_KEY` may reach browser code. Keep both
   activation flags false for the first **separately approved** protected preview.
   **Expected:** correct variable names/scopes without printing values.
4. [Deployment protection](https://vercel.com/docs/deployment-protection/methods-to-bypass-deployment-protection/protection-bypass-automation):
   project Settings > Deployment Protection > Protection Bypass for Automation.
   If approved for the scheduler, create a dedicated automation secret and save
   it only into the Supabase Vault entry described below. It authorises access
   across this project's deployments; restrict operators and revoke after staging
   when appropriate. Keep deployment protection on. The worker still separately
   requires `CRON_SECRET`. No bypass token is put in a URL or frontend.

## 6. Notification retry execution, controlled acceptance

1. [Supabase dashboard](https://supabase.com/dashboard): select the isolated
   project, open Vault (search Vault if moved in the sidebar), Add secret. Create
   exact names `skillnxt_notification_worker_url` with the approved HTTPS origin
   plus `/api/enquiry-notifications`, and `skillnxt_notification_cron_secret` with
   the same private value as Vercel `CRON_SECRET`. If approved protected-preview
   automation is needed, also create `skillnxt_notification_protection_bypass`
   with the dedicated Vercel bypass secret. Production public worker normally
   needs no bypass entry. **Expected:** names present, no values copied to SQL
   editor history, job text, screenshots or reports.
2. [Cron job](https://supabase.com/dashboard/project/_/integrations/cron/overview):
   confirm the named job remains inactive. Review `supabase/operations.sql`.
   **After explicit staging scheduler and email-test approval**, enable the
   control and named job using the commented activation statements. Do not
   enable unrelated jobs. **Expected:** a five-minute recurring executor that
   POSTs to the authenticated worker independently of visitor requests.
3. [SQL editor](https://supabase.com/dashboard/project/_/sql/new) and
   [Resend emails](https://resend.com/emails): in isolated staging only, arrange an
   approved provider failure; submit synthetic enquiries once. Confirm stored
   rows and pending jobs, restore the authorised sending configuration, then
   wait for due time and a scheduled invocation without resubmitting.
   **Expected:** Cron run, pg_net response HTTP 200, outbox `sent`, one provider
   message/inbox receipt per enquiry, stable idempotency key. Cron success alone
   proves only HTTP enqueue. The local suite separately executes SQL dispatch
   with extension substitutes and the real worker with simulated transports.
4. Review attempts, oldest due job and `manual_review` using count-only operations
   queries. Claims are limited to two per call, lease five minutes, retry 15
   minutes, at most six attempts / 22 hours before human reconciliation. Nominal
   queued capacity is 24 jobs/hour; approve a larger capacity design if measured
   demand needs it. Immediate post-storage attempts also process their own ID.
5. Pause both control and job before rollback or recipient/payload changes. For
   uncertain delivery inspect Resend and the recipient inbox before any resend;
   never reset jobs blindly after the provider's 24-hour deduplication window.

Reference: [Cron installation](https://supabase.com/docs/guides/cron/install),
[Vault](https://supabase.com/docs/guides/database/vault),
[pg_net queue/response operations](https://supabase.com/docs/guides/database/extensions/pg_net).

## 7. Security, retention and monitoring

1. [Supabase project settings](https://supabase.com/dashboard/project/_/settings/general):
   approve named data operators, MFA, least membership, backup/PITR plan and restore
   drill; [Resend settings](https://resend.com/settings) and team mailbox settings:
   approve message/log retention. **Expected:** documented enquiry duration, owner,
   access/removal procedure, mailbox/backup expiry and legal-hold handling.
2. [SQL editor](https://supabase.com/dashboard/project/_/sql/new): review
   `supabase/retention.sql`; applying its admin-only function deletes nothing.
   Use an approved past cutoff for a dry-run count. All categories/states older
   than the cutoff are eligible; the tool has no per-record hold exemption.
   Do not execute where holds exist. Pause dispatch, wait for workers, review
   the count and obtain **separate deletion approval** before `p_execute=true`.
   **Expected:** approved count-only record and aligned provider/mailbox expiry;
   no automatic deletion schedule is assumed. Full procedure:
   [DATA-SECURITY-RETENTION.md](DATA-SECURITY-RETENTION.md).
3. [Vercel dashboard](https://vercel.com/dashboard): project Logs and Observability;
   [Supabase Cron](https://supabase.com/dashboard/project/_/integrations/cron/overview);
   [Resend emails](https://resend.com/emails): assign the incident owner, alert
   recipient and approved monitoring method before release. Alert on 5xx/storage
   failure, repeated Turnstile failure, worker 401/503/timeouts, no dispatch while
   jobs are due, due backlog older than 20 minutes, and any manual-review job.
   **Expected:** an actual approved alert test with an operator response record.
   This repository contains monitoring queries, not an activated alert service.
   Log event/reference/status only; never credentials, tokens or enquiry bodies.

## 8. Deployment sequence, domain checks and rollback

1. [Deployments](https://vercel.com/dashboard): after preview-deployment approval,
   record reviewed commit/file hashes and previous deployment ID; create protected
   preview with intake/email false. Check routing/API methods, 18 direct pages,
   refreshes, aliases, robots/sitemap and real 404; confirm Vercel clean URLs when
   public directories share route names. Check headers and that API isn't rewritten
   to HTML. **Expected:** documented hosted parity, no submitted data yet.
2. Obtain staging-writes approval and redeploy the isolated preview with intake
   enabled, email still false. Test all categories, validation/spam, duplicate and
   changed-ID conflict, DB outage, lost response retry and retained form input.
   Then separately approve/test email and scheduling as above. Use synthetic data.
   **Expected:** complete hosted evidence without customer data.
3. Complete iPhone Safari, VoiceOver or the user's identified screen reader,
   keyboard, touch, orientation, reduced-motion, 200% text and real Turnstile checks.
   Android remains unverified unless an actual device becomes available. Resolve
   defects before acceptance; emulation is not physical-device acceptance.
4. Project Settings > Domains: verify `www.skillnxt.in` is the canonical HTTPS
   domain; apex and HTTP redirect correctly, TLS valid, no redirect loop. Copy
   DNS instructions from that exact project and compare with the actual DNS
   provider. Change records only with explicit DNS approval. Preserve mailbox DNS.
5. Only after blocker resolution and **production-deployment approval**, promote
   the tested release with production flags initially false. Confirm exact
   deployment/environment scope. Obtain **live-write activation approval** and
   separately **production email/scheduler approval**, redeploy with approved
   flags, enable only the reviewed dispatcher, run authorised contact smoke tests.
   **Expected:** one saved record/outbox/notification for each category, no duplicate
   messages, approved inbox receipt and active monitoring. Recheck all direct URLs,
   SEO, headers, HTTPS, anchor scrolling and performance. Record rollback target.
6. Rollback: pause cron and dispatcher, disable intake/email and redeploy the
   approved safe configuration. Use Deployments > known-good deployment > Instant
   Rollback/Promote, checking its **own** environment flags. The existing public
   version has a known enquiry 405; communicate the approved fallback contact
   method while intake is disabled. Preserve PostgreSQL data and pending jobs.
   No destructive down migration is supplied; database restore/deletion requires
   separate approval. Reconcile uncertain notifications before resuming delivery.

## Exact approval gates

1. Provider accounts/plans/regions, administrators and configuration.
2. DNS records/domain changes and Resend sender/authorised recipients.
3. Staging and production database migrations/extensions/Vault configuration.
4. Protected preview deployment and its optional automation bypass.
5. Isolated staging submissions (database writes).
6. External test emails and named test recipients.
7. Staging scheduled execution and retry acceptance test.
8. Data owner, retention/backups/restore policy and monitoring/alert recipients;
   each destructive purge/restore or future deletion schedule separately.
9. Physical-device/assistive-technology acceptance and resolution or explicit
   owner acceptance of any documented performance/coverage limitations.
10. Production deployment/domain promotion; production writes, email and scheduler
    activation explicitly identified and approved. None is implied by design approval.

The release remains blocked until hosted backend, security, delivery, retries,
monitoring and human acceptance evidence is complete. Local tests cannot establish
those account-level outcomes.
