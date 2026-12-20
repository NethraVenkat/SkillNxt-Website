# SkillNxT Vercel staging environment checklist

Prepared for review only. No environment values were entered into Vercel. Use
**Preview scope, restricted to the proposed `staging/hosted-enquiries` branch**,
for all fourteen variables. Do not select Production or overwrite existing values.
The first approved protected preview must keep both activation flags `false`.
Environment changes require a new deployment; they do not update an existing one.

| Exact variable | Purpose | Source / staging configuration | Confidentiality |
| --- | --- | --- | --- |
| `VITE_TURNSTILE_SITE_KEY` | Browser widget identifier, bundled at build time | Site key from the staging Managed Turnstile widget; its hostname must match the stable preview | Public; only credential identifier allowed in browser code |
| `ENQUIRIES_ENABLED` | Master intake and worker gate | Literal `false` for initial preview. `true` only after separate synthetic staging-write approval | Server flag |
| `ENQUIRY_EMAIL_ENABLED` | Sending gate | Literal `false` initially. `true` only after explicit external test-email approval | Server flag |
| `SUPABASE_URL` | Server REST endpoint | `https://ukekgqcfbmjfdsadueth.supabase.co` from the confirmed staging project | Non-secret server configuration |
| `SUPABASE_SERVICE_ROLE_KEY` | Restricted server RPC authentication | Legacy JWT `service_role` key from staging Supabase API Keys; enter directly into Vercel | Secret; never VITE, chat, screenshot or Git |
| `SITE_URL` | Build canonical/social/sitemap origin and fallback allowed origin | `https://www.skillnxt.in` is the approved public canonical. Keep this for staging parity; configure the preview allowlists separately below. Protected preview must remain non-public/non-indexable | Non-secret build/server configuration |
| `ENQUIRY_ALLOWED_ORIGINS` | Exact permitted browser Origin | Stable approved preview HTTPS origin, no trailing slash/path; comma-separated only if multiple exact approved origins | Non-secret server configuration |
| `TURNSTILE_SECRET_KEY` | Server token verification | Matching staging widget secret from Cloudflare, entered directly into Vercel | Secret |
| `TURNSTILE_HOSTNAMES` | Siteverify hostname allowlist | Same exact stable preview hostname registered in Turnstile, no scheme/path; no wildcard | Non-secret server configuration |
| `ENQUIRY_RATE_SALT` | Private salted rate-limit IP digest | Independently generate at least32 random bytes in a password manager; use staging-only value | Secret |
| `RESEND_API_KEY` | Server notification sending | Existing `SkillNxT Staging` Sending key; separately verify restriction to `notify.skillnxt.in` in Resend | Secret |
| `ENQUIRY_EMAIL_FROM` | Verified automated sender | `notifications@notify.skillnxt.in` | Non-secret server configuration |
| `ENQUIRY_EMAIL_TO` | Authorised internal notification destination | `info@skillnxt.in`, for school, parent and other categories. Actual test messages still need approval | Internal server configuration |
| `CRON_SECRET` | Bearer authentication for notification worker | Independently generate a staging-only random token, at least32 random bytes; later match the approved staging Vault entry | Secret |

Blank fields in `.env.example` are placeholders. Its `.invalid` origins are also
placeholders, not working deployment values. Never paste real credentials here or
into `.env.example`. Keep any local `.env` file ignored. There is no SMTP mailbox
password requirement and no customer-email Reply-To environment variable.

The actual code sends internal notifications only. `reply_to` is the saved visitor
email, so the team can reply to that visitor. It does not send a customer receipt
with Reply-To `info@skillnxt.in`. Confirm that distinction before email testing;
changing it would be a separately reviewed behavior change.

## Vercel project settings to verify before any push

Open [Vercel dashboard](https://vercel.com/dashboard), select the existing SkillNxT
project and inspect Settings > Git: connected repository, Production Branch and
automatic deployment rules. The repository has no local `.vercel/project.json`,
so account settings/team/project identity have not been independently verified.

Recommended isolation: use a separate Vercel staging project connected to the same
GitHub repository, without production domains or production credentials. Its
initial import can itself deploy, so creating/importing it needs explicit preview
deployment approval. Otherwise, use the existing project's non-production branch
Preview only after confirming branch rules and per-branch environment isolation.

Set Vite, Node24.x, repository root `.`, install `npm ci`, build `npm run build`,
output `dist`. Existing `vercel.json` prepares two Node Functions with60-second
limits, clean URLs, security headers, immutable hashed assets and no-store APIs.
Do not use the Express/SQLite development server as the Vercel production backend.

Keep Deployment Protection enabled. Confirm team/tester access on an actual phone;
do not assume a localhost/private-LAN URL is reachable. Stable Preview hostname is
required before adding Turnstile hostnames/Origins. The dispatcher and cron job
remain disabled throughout initial preview testing. No Vercel cron is defined.

Potential automatic deployment is part of push approval: either confirm automated
deployments are disabled for the branch before a push-only approval, or explicitly
approve that branch push **and** its protected Preview deployment together. Never
push `main`, merge or promote as part of the staging step.

## Later gated stages

1. Protected preview with intake/email false: inspect Functions, headers,18 direct
   routes, clean URL collisions,404, crawler metadata and no public indexing.
2. Separately approve synthetic staging writes and real Turnstile tests, with
   email still false. Use only the staging database. No schema reapplication.
3. Separately approve external test email to the authorised recipient. Verify all
   three categories, actual inbox delivery and Reply-To semantics.
4. Separately approve staging failure/recovery retry testing and any required
   preview automation bypass/Vault values. Current dispatcher=false, cron=false
   must remain until that approval. Never activate production jobs implicitly.
5. Complete protected HTTPS iPhone/Android/VoiceOver/TalkBack acceptance; then
   review monitoring, backups/restore, retention and production release separately.

Sources: [Vercel environments](https://vercel.com/docs/deployments/environments),
[GitHub deployment integration](https://vercel.com/docs/git/vercel-for-github),
[environment settings](https://vercel.com/docs/environment-variables),
[Resend key permissions and domain restrictions](https://resend.com/docs/dashboard/api-keys/introduction).
