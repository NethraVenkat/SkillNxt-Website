# SkillNxT pre-push and protected staging deployment audit

Status: **local checks passed; prepared for review, no commit/push/deployment authorised or performed**. Production release remains blocked. User-approved website design/implementation/local QA is preserved. This pass changes audit tooling, documentation and upload/template safety only; no application, CSS, illustration, animation, content or interaction file changed.

## Git identity and working tree

- Branch: `main`; HEAD: `e97c8348bf5f86addee97cb0088de34a9667e855`.
- Remote: [NethraVenkat/SkillNxt-Website](https://github.com/NethraVenkat/SkillNxt-Website), named origin; configured remote URL contains no embedded credentials.
- Upstream: `origin/main`; ahead/behind0/0 relative to **locally cached** origin/main. No fetch or remote mutation was performed; remote freshness is not established.
- Snapshot before this report's own creation: 16 tracked modified files,36 untracked files,0 staged entries. Final exact status and candidate inventory are saved beside this report; no git add/commit/checkout was performed.
- Corrected migration002 exists in the working tree, presently untracked with supabase/. It must be explicitly included in the approved commit. It captures the schedule ID and uses cron.alter_job(id,active:=false) before commit: **verified**. Source SHA-256: `e8a23ded10f3bf0575f26ac0c2da5fe0e1d102e8533424f71c305241f5721b33`.
- 42 older source-backup files are already tracked under backups/. These are historical source copies with no detected credential findings, not confirmed database dumps. Existing .gitignore cannot untrack them. They were not deleted or removed from the index. New .vercelignore excludes them, local audit output, data and env files from deployment uploads. Optional later repository cleanup needs a reviewed change; history rewriting is not proposed.
- No .github/workflows CI/lint configuration or local .vercel/project.json link exists. Existing Vercel team/project, Production Branch, deployment triggers, protection, environment settings and GitHub branch rules have not been independently inspected in an authenticated account.

## Secret and sensitive-file review

Custom redacted pattern scan covered324 Git candidate files,1227 objects reachable from all local refs (13 commits; non-shallow repository), and39 built text assets. **Zero detected credential patterns**; zero tracked sensitive env/database/key files and zero historical sensitive filenames in that scope. Scans include provider-key prefixes, JWTs, private-key markers, password connection URLs and literal secret assignments. Findings report locations/rule names only, never values. A fresh final scan is retained in git-security-audit.json.

.env, .env.local, .env.production, .env.production.local, .env.preview, .env.staging and nested.env.local paths are ignored; .env.example is intentionally eligible for commit. .vercel/,data/,backups/,audit output and SQLite are ignored for new files. There is no tracked secret env file. .env.example now has blanks and .invalid placeholders only, with both gates false. Only VITE_TURNSTILE_SITE_KEY is intended to reach browser code. Build scan found no credential patterns. No secret was printed into this report.

Limits: pattern scanning cannot prove absence of every credential format. Only local reachable history was scanned, including local internal refs; no remote-only branches, unreachable objects, reflogs, provider validity, GitHub secret-scanning alerts or external caches were audited. Global Git ignore access warnings occurred; repository .gitignore checks succeeded. No history rewrite, remote fetch or credential rotation was performed.

## Tests and build

| Check | Result |
| --- | --- |
| Automated unit/database/provider-substitute tests |54 passed,0 failed |
| Structural route/lab/grade/resource/context rendering |Passed |
| Isolated development HTTP enquiry persistence/validation/idempotence/routes |Passed |
| Content check |Passed |
| node --check for57 JavaScript/module files |Passed; JSX parsed by Vite build |
| Vite production build and18 metadata documents/custom404 |Passed; both commands exit0 |
| git diff --check |Passed; line-ending notices are informational |
| Installed dependency tree |No reported dependency problems |
| npm audit runtime |0 advisories |
| npm audit including development dependencies |0 advisories |
| ESLint/Prettier |Not configured; no lint script/config exists, so no lint pass is claimed |

Vite emitted existing React Router use-client directive notices but completed successfully. No dependencies upgraded or installed. Local PostgreSQL uses PGlite and simulated cron/Vault/pg_net/provider transports; it does not establish real hosted REST, email or scheduler execution. Browser screenshots/performance from the approved preceding audit were not rerun because this pass changes no approved application behavior. Historical performance83/100 and mobile Home1.996s median remain prior measurements, not a new deployment score.

## Application/backend and configuration review

Reviewed route/form delivery, metadata/build config, backend handlers/adapter/validation, worker, both SQL migrations, operational/retention scripts and application source patterns. Enquiries fail closed unless enabled; methods, JSON/body/field limits, exact Origin, shared rate buckets, honeypot and server Turnstile action/hostname checks precede writes. Validated enquiry+outbox commit atomically; notification failure does not undo storage. Duplicate UUIDs are idempotent and conflicting payloads return409. Worker requires its bearer and intake gate; email requires its own gate. Claim leases, bounded retries and stable Resend key persist in PostgreSQL. No secrets are embedded in frontend code; production server errors are generic and no request bodies/provider credentials are logged. Browser tracking emits category/grade context without personal enquiry contents. No new public enquiry-read/export API exists.

RLS/revocations and locked search paths remain. Corrected002 and operational pause/activation examples use supported cron.alter_job. Automatic enquiry retention is not installed; retention.sql is an optional unexecuted administrator tool. Future email acceptance must distinguish Resend acceptance from actual inbox delivery; uncertain retries require reconciliation, not blind resend beyond the idempotency window.

Current vercel.json: Vite build/output dist, cleanURLs, no API-breaking catch-all, two Node API Functions max60s, CSP/security headers, hashed assets immutable and APIs no-store. Hosted cleanURL precedence for same-named public asset directories and real function bundling require an approved Preview. No Vercel cron is defined. Express/SQLite is local development only. First protected Preview must keep all intake/email/scheduling controls disabled.

## Hosted progress (user verified, not independently queried here)

- Supabase staging ukekgqcfbmjfdsadueth:001 and corrected002 executed/verified; five private tables with RLS, permission checks passed; dispatcher disabled, cron inactive; no enquiry-retention automation installed. No further migration is needed for this push.
- Resend notify.skillnxt.in verified; SkillNxT Staging key created with Sending access; **domain restriction remains to be confirmed separately**.
- Sender notifications@notify.skillnxt.in; internal notification recipient info@skillnxt.in for all three categories. Existing GoDaddy info mailbox tested normally by user. No mailbox DNS/password changes made here.
- Important behavior distinction: internal notifications set Reply-To to the saved **visitor** email. No automatic customer acknowledgement exists, and there is no customer Reply-To env variable. If the desired customer acknowledgement must use info@skillnxt.in, that is additional reviewed work; no silent change was made.
- Turnstile staging widget, exact protected Preview origin/hostname, private env scopes, real REST/token/inbox tests, duplicate/failure recovery and independent scheduled execution remain pending. No external test email sent in this audit.

## Exact staging variables

See [STAGING-ENVIRONMENT.md](STAGING-ENVIRONMENT.md): all14 names, purposes, sources, exposure and **Preview / approved staging branch only** scope. Includes actual authorised non-secret sender/recipient and staging URL, but no secret values. Do not select Production. No additional VITE-prefixed secrets. Runtime-only local PORT/SKILLNXT_DB/PREVIEW_HOST values are not part of the fourteen Vercel variables.

## Proposed commit and safest workflow

Proposed branch: `staging/hosted-enquiries` (not created). Proposed commit:

`Prepare protected staging enquiries and verified Supabase retry setup`

1. Review this report/diff/candidate manifest and confirm the notification Reply-To semantics and Resend key domain restriction.
2. Before push, inspect the existing Vercel project's Settings > Git, repository, Production Branch, automatic deployment rules and protection. Safest isolation is a separate protected Vercel staging project with staging-only credentials and no production domain. Creating/importing that project may deploy immediately and needs explicit approval. Existing-project Preview is an alternative only after confirming per-branch isolation and no Production changes.
3. Approve creation of the proposed local branch and a commit of the reviewed explicit file list. Include untracked API/server/security files, corrected migrations, docs/template and approved artwork delivery variants. Do not stage private env, ignored audit/data/dist or unrelated files. Commit/push nothing on main. No force or mirror push.
4. Approve a push of the new branch to origin only after verifying remote freshness and automatic deployment behavior. A push can itself trigger Vercel. Either confirm the branch's automatic deployment is disabled for a push-only approval, or explicitly approve push plus protected Preview together. A PR, if desired, stays unmerged; never promote to production.
5. Configure the14Preview variables directly in Vercel with intake=false,email=false, staging Supabase only, exact Turnstile hostname and stable HTTPS preview. Preserve dispatcher=false/cron=false. Do not reapply hosted migrations.
6. After explicit Preview deployment approval, build the identified commit and verify hosted pages/headers/routing and disabled API behavior. Later obtain separate approval for synthetic staging writes, real Turnstile, external test email and scheduled failure/recovery. Then complete actual phones/VoiceOver/TalkBack, monitoring/backup/retention and production approval.

No production deployment, live submission activation, scheduled job activation, DNS edit, hosted migration, Git commit or push was executed. Production readiness remains **NOT READY**. Local audit readiness is **passed with the documented scope and manual gates**.

## Current Git status (before report creation; final raw snapshot also retained)

```text
 M README.md
 M package-lock.json
 M package.json
 M scripts/check-enquiry.mjs
 M scripts/check-inner-pages.mjs
 M server/index.js
 M server/page-html.js
 M src/ContactPage.jsx
 M src/FutureHome.jsx
 M src/experiences/GuidedEnquiry.jsx
 M src/layout-corrections.css
 M src/main.jsx
 M src/pageMetadata.js
 M src/pageMetadata.test.js
 M vercel.json
 M vite.config.js
?? .env.example
?? .vercelignore
?? DATA-SECURITY-RETENTION.md
?? DEPLOYMENT.md
?? DEVICE-ACCEPTANCE.md
?? NOTIFICATION-OPERATIONS.md
?? PROVIDER-CONFIGURATION.md
?? RELEASE-HANDOVER.md
?? STAGING-ENVIRONMENT.md
?? api/enquiries.js
?? api/enquiry-notifications.js
?? public/future-hero-420.webp
?? public/future-hero-600.webp
?? public/future-hero-720.webp
?? public/future-hero-900.webp
?? public/robots.txt
?? public/sitemap.xml
?? public/skillnxt-logo-320.webp
?? public/skillnxt-logo-480.webp
?? public/skillnxt-logo-640.webp
?? scripts/audit-prepush.mjs
?? scripts/build-pages.mjs
?? scripts/preview-readonly.mjs
?? server/enquiry-integration.test.js
?? server/notifications.js
?? server/postgres.test.js
?? server/production-enquiries.js
?? server/production-enquiries.test.js
?? server/supabase.js
?? src/enquirySecurity.js
?? src/enquirySecurity.test.js
?? src/site-styles.js
?? supabase/migrations/202612200001_enquiries.sql
?? supabase/migrations/202612200002_notification_dispatcher.sql
?? supabase/operations.sql
?? supabase/retention.sql
```

Evidence: local audit folder skillnxt-final-audit/prepush contains tests, build, syntax results, redacted secret/history scan and exact candidate inventory. It is Git-ignored. This versioned report and environment checklist provide reviewable handover without uploading local evidence or secrets.
