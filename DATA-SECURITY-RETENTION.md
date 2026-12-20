# Enquiry data, access and retention

This is the implementation/operations configuration. Provider account controls,
retention period, data owner and backup plan still require owner approval.

## Stored data

Every category stores a UUID, category, submission time, name and email. School
enquiries include role, school, city, grade band, phone where supplied and message.
Parent enquiries include phone, city, child's grade and message. Other enquiries
include organisation/phone where supplied and a required message. Validated legacy
Home school forms remain compatible without a phone. No student name is requested.

All normalized fields are stored in PostgreSQL `details` JSONB, not a public API
table. Outbox rows hold only enquiry ID, state, timestamps, attempts, lease and
provider message ID. Notification text is generated from the saved details.
Turnstile tokens are not stored. Rate buckets store a server-salted IP HMAC and
minute bucket, not a raw IP, and are purged after one day on limiter use.
Dispatcher logs store request IDs/timestamps, not enquiry text, and expire after
seven days on active dispatch. Provider infrastructure can have its own request
logs; confirm and configure Vercel, Cloudflare and Resend retention separately.

## Access configuration

1. Keep `skillnxt_private`, `net`, `cron` and `vault` outside Supabase exposed Data
   API schemas. The API calls four public, explicitly service-role-only RPCs.
2. Tables use RLS; anonymous/authenticated table/schema/function permissions are
   revoked. Function search paths are locked and table names fully qualified.
   The private dispatcher and retention tool are administrator-only.
3. Place the legacy Supabase JWT service role key only in private Vercel runtime
   settings. It is privileged: restrict project members, enable MFA, rotate when
   staff access changes and use separate Preview/Production projects/keys.
4. Assign named team members who may view enquiry records in Supabase and receive
   notifications. This repository does not create a public enquiry viewer or an
   unauthenticated data export route. Do not expose provider dashboards publicly.
5. Limit Resend API key scope to sending from the approved domain where supported.
   Email recipients come only from server configuration; inputs cannot override To.
6. Use provider-managed HTTPS and storage encryption, subject to verification in
   the actual accounts. Confirm database region, backup encryption/access, PITR or
   restore arrangements and authorised export handling before activation.
7. Application errors return generic messages and do not print bodies, secrets or
   provider responses. The worker endpoint authenticates its private bearer. Never
   record credentials or enquiry bodies in a public issue, screenshot or audit file.
8. The rate limiter is shared across Function instances (10 attempts per minute/IP).
   Honeypot, server-side validation, exact Origin checks, body/field limits and
   Turnstile action/hostname verification apply before storing enquiries. Vercel
   supplies the trusted IP header; verify it in the deployed Preview environment.

## Retention configuration, pending owner decision

1. Approve the enquiry retention duration, responsible data owner, deletion/request
   process and treatment of unresolved enquiries/legal holds. No arbitrary period
   has been imposed and no enquiry deletion job is active by default.
2. Review and apply `supabase/retention.sql` as administrator if the supplied purge
   tool is approved. Creating the function does not delete anything. It defaults
   to a dry run and is not callable by the service role or browser roles.
3. Calculate an approved past cutoff from the selected duration. Run the dry-run
   example with that date and inspect only its count. Confirm exemptions/holds
   separately; the supplied tool deletes **all** categories/outbox states older
   than the cutoff when explicitly executed. Do not execute if records need holds.
4. Pause the dispatcher/sending and let in-flight workers finish. After explicit
   deletion approval and any approved export/backup, call the same
   function with `p_execute=true`. It deletes matching outbox and enquiry rows in
   one transaction. Record the count/date/operator without copying personal data.
5. Set an approved recurring review/deletion procedure in the operations calendar
   or an administrator-only scheduled job after the policy is agreed. No such
   automation has been activated by this work.
6. Deleting PostgreSQL rows does not delete existing team emails, Resend delivery
   records, exports or backups. Align mailbox/provider retention and backup expiry
   with the approved policy; document the recovery/expiry window and restore drill.
7. Confirm the approved Privacy Policy and contact handling accurately cover school,
   parent and other enquiries, notification processors and the chosen policy before
   release. The approved website copy has been preserved for owner review.

## Required evidence before public acceptance

Verify hosted anonymous access denial; actual service-role RPC access; all three
category records; an enquiry surviving email failure; scheduled retry without a
visitor request; no secrets in built assets; authorised recipients/inbox delivery;
backup restoration; the selected retention workflow and handling of access/removal
requests. Local SQL/transport tests do not certify the provider accounts.
