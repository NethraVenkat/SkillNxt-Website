# SkillNxT final pre-deployment handover

NOT READY FOR PRODUCTION: local implementation/verification prepared; hosted backend, real challenge/storage/delivery/scheduled retries, monitoring/restore, physical-device/actual screen-reader acceptance and performance acceptance remain open. No deployment or live activation authorised or performed.

53 automated tests passed,80/80local browser checks,80/80current production UI checks with populated POSTs intercepted,470/470URLGETs,684responsive and144native zoom cases. 77/77normal-motion section checks. Actual iPhone/screen-reader results are pending.

Lighthouse83/100; final controlled mobile Home median1.996s. All per-change measurements, limits and traces are reported. No90+claim unless measured.

[Dashboard](http://127.0.0.1:4290/FINAL-AUDIT-REPORT.html) · [URL directory](http://127.0.0.1:4290/WEBSITE-URL-DIRECTORY.html) · [gallery](http://127.0.0.1:4290/VISUAL-QA-GALLERY.html) · [section fitting](http://127.0.0.1:4290/SECTION-BY-SECTION-FIT-REPORT.html) · [performance](http://127.0.0.1:4290/PERFORMANCE-REPORT.html) · [configuration and exact dashboard steps](PROVIDER-CONFIGURATION.md) · [device instructions](DEVICE-ACCEPTANCE.md).

## Exact approval gates

1. **Provider accounts and plans**: Approve team-owned Supabase, Resend, Cloudflare and Vercel access, separate staging/production projects, regions, administrators and any charges. Expected: Approved account/project names, access and budget. Link: https://supabase.com/dashboard

2. **Sender, authorised recipients and DNS**: Approve exact From/To addresses and provider-supplied domain records. DNS owner preserves existing business mailbox records. Expected: Verified sending domain and written recipient approval. Link: https://resend.com/domains

3. **Hosted schema and configuration**: Approve extensions, migrations 001 then 002, private schema/ACL checks, Vault entries and environment configuration. Run once; verify dispatcher and job remain disabled. Expected: Hosted storage permissions verified; inactive scheduler prepared. Link: https://supabase.com/dashboard/project/_/sql/new

4. **Protected Preview deployment**: Approve the identified release commit and protected preview with both activation flags false. Optional project-wide automation bypass requires explicit approval. Expected: Hosted routing/headers/direct pages/API and effective env scopes verified. Link: https://vercel.com/dashboard

5. **Isolated staging writes**: Approve synthetic school/parent/other submissions into the isolated database, with real Turnstile validation and email disabled. Expected: Saved records/outbox, validation, spam, duplicates, outage and retained-input evidence. Link: PROVIDER-CONFIGURATION.html

6. **External test email**: Approve the named internal test recipient and actual messages; enable only staging email after configuration review. Expected: Provider events and actual inbox receipt verified for all categories. Link: https://resend.com/emails

7. **Staging scheduled retry execution**: Approve enabling the named job/private control and a controlled rejection/recovery test; do not resubmit the enquiry. Expected: Successful scheduled POST, durable state transition and one actual notification per enquiry. Link: https://supabase.com/dashboard/project/_/integrations/cron/overview

8. **Data policy, backup and monitoring**: Approve data owner, retention/holds, mailbox/provider log expiry, backup/PITR and restore drill, incident operator and alert recipients/method. Expected: Recorded policy and tested restore/alert response; any actual purge/restore separately authorised. Link: PROVIDER-CONFIGURATION.html

9. **Human and performance acceptance**: Return iPhone and actual screen-reader results, complete remaining coverage, resolve defects and review the measured performance limits. Android is unverified if no device is available. Expected: Documented acceptance with device/reader/browser versions; no unchecked blocker. Link: DEVICE-ACCEPTANCE.html

10. **Production release and activation**: After blocker resolution, explicitly approve production deployment/domain promotion, production database configuration, live writes, email and scheduler activation as identified separate actions. Expected: Approved deployment and production smoke evidence, monitoring and recorded rollback target. Link: https://vercel.com/dashboard

Required server credentials: legacySupabase service_roleJWT, Turnstile secret, Resend sending key, independent rate salt and cron bearer; authorised From/To addresses and exact origins/hostnames. Only the widget site key is public. Enter values directly in provider settings; never chat, frontend, logs or Git. All14names/scopes are in the runbook.

No services/jobs/writes/mail/deployment are active from this work. Before any production action complete approved hosted staging, real challenge/storage/delivery/retry, monitoring/backup and human acceptance. Rollback pauses scheduler/control and disables flags, then selects recorded prior Vercel deployment while retaining database records and jobs. The old public deployment has a known API405; plan that fallback. No destructive down migration.


Migration002 correction: original hosted attempt failed42501 and fully rolled back per user report. Current source uses cron.alter_job on the job ID returned by cron.schedule in the same transaction. No direct cron.job UPDATE or additional privileges. Both controls remain disabled.54 local automated tests passed; corrected hosted execution is pending. No activation/deployment/deletion performed.
