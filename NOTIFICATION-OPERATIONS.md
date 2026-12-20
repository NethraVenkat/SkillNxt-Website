# Scheduled notification retries

The retry mechanism is implemented as a Supabase `pg_cron` dispatcher calling the
authenticated Vercel worker through `pg_net`. It does not depend on a visitor
submitting the form again, or on a Function process staying alive. No Vercel paid
cron plan is assumed. Database availability and scheduler monitoring are required.

1. After account/configuration approval, enable **Cron / pg_cron**, **pg_net**, and
   **Vault** in the Supabase dashboard. Apply migration `202612200001_enquiries.sql`
   first, then `202612200002_notification_dispatcher.sql`, as administrator.
2. Migration 002 creates the named job `skillnxt-enquiry-notifications` on
   `*/5 * * * *` and immediately sets it **inactive in the same transaction**.
   Its private dispatcher control also defaults to `enabled=false`.
   It captures the bigint returned by `cron.schedule()` and calls
   `cron.alter_job(job_id, active := false)` before commit. Hosted `postgres`
   need not have direct UPDATE access to `cron.job`; do not grant it. The named
   `active` parameter is part of the supported six-argument extension function.
   Pause/activation examples in `supabase/operations.sql` use the same API.
3. Create these two Vault entries directly through the Supabase Vault UI:
   `skillnxt_notification_worker_url` = the approved HTTPS deployment URL ending
   `/api/enquiry-notifications`; `skillnxt_notification_cron_secret` = exactly the
   private value configured as Vercel `CRON_SECRET`. Never place either secret in
   browser code, job SQL, a URL query, a commit or a chat message.
4. A protected Vercel Preview will also require an approved protection bypass for
   the scheduler. Do not disable deployment protection casually. Production can
   use the normal public endpoint; the worker still requires bearer authorisation.
   The prepared dispatcher supports an optional Vault entry named
   `skillnxt_notification_protection_bypass`. If explicitly approved, store the
   dedicated Vercel automation bypass secret there; it is sent only in the
   `x-vercel-protection-bypass` HTTP header, never a URL. Keep Preview protection
   enabled. This additional secret grants project-wide deployment access and
   requires restricted operator membership. The worker still requires its bearer.
5. Review the effective Supabase database login memberships. Supabase documents
   that the decrypted bearer is briefly present in `net.http_request_queue` while
   awaiting dispatch. Grant database login/admin access only to trusted operators.
   Do not expose `net`, `vault`, `cron` or `skillnxt_private` via the public Data API.
6. Obtain approval to run the isolated staging retry test. With synthetic enquiries
   stored, simulate a Resend rejection in approved staging, verify the enquiry and
   pending outbox row survive, restore the approved provider configuration, then
   enable the private dispatcher control and named cron job using the commented
   activation statements in `supabase/operations.sql`. Enable sending only with
   separate explicit email-test approval. Inspect scheduled runs and actual HTTP
   responses, and confirm one provider message/inbox receipt, without resubmitting.
7. `supabase/operations.sql` provides non-PII monitoring queries. A successful cron
   SQL run only means the HTTP request was enqueued. Check `net._http_response`
   for a 200 from the worker, outbox `sent` state, and Resend delivery events.
8. Assign an operator to investigate failed/absent runs, HTTP errors, oldest-due
   pending jobs older than 20 minutes and **any** `manual_review` jobs. Configure
   your approved monitoring alerts against these conditions before production
   acceptance. No third-party monitoring account or alert recipient is assumed.
9. Every five minutes, up to two due jobs are claimed with independent leases.
   Failures become due 15 minutes later; abandoned leases recover after five
   minutes. Six attempts or 22 hours after the first attempt cause manual review.
   The same Resend idempotency key is reused within its 24-hour window. Do not
   change notification sender/recipients while uncertain jobs are pending without
   reconciliation; a changed payload under an existing key can be rejected.
10. If Supabase, Vercel or Resend is unavailable, enquiries remain in PostgreSQL.
    Recovery after the automatic retry window requires an operator to reconcile
    Resend logs before resending; never reset an uncertain job blindly.
11. Pause both the cron job and dispatcher control before rollback. Disable the
    Vercel submission/email flags if appropriate. Do not delete enquiry records.

Hosted cron/network/Vault execution and actual email receipt remain **unverified**
until an approved account-based staging test is run. Local tests exercise the SQL
dispatcher with isolated substitutes for the provider extensions and the worker
with fake transports; those are not claims of hosted execution.

References: [Supabase scheduling with Vault and pg_net](https://supabase.com/docs/guides/functions/schedule-functions),
[Cron installation](https://supabase.com/docs/guides/cron/install),
[pg_net request/response handling](https://supabase.com/docs/guides/database/extensions/pg_net).

Dashboard links, every manual step, environment names and approval gates are in
[PROVIDER-CONFIGURATION.md](PROVIDER-CONFIGURATION.md). Migration 002 is still
unapplied by this work; do not re-run it on a project with an older applied version.
