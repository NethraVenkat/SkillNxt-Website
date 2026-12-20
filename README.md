# SkillNxT

School partnership website for the SkillNxT Career Readiness Program. The public pages use React and Vite. Production enquiries use Vercel Functions, Supabase PostgreSQL, Cloudflare Turnstile and a durable Resend notification outbox. Express/SQLite remains an isolated local development option.

## Run locally

Use Node.js 24 or newer.

1. Use the included approved artwork and responsive delivery variants in `public`.
2. Run `npm ci`.
3. Run `npm test` for the enquiry validation tests.
4. Run `npm run build`, then `npm start`.
5. Open `http://localhost:3000` and submit a test school enquiry.

For development, run `npm start` for the enquiry API and `npm run dev` for the frontend.

After building, run `node scripts/check-enquiry.mjs` to verify the served pages and enquiry endpoint against a temporary database.

## Vercel deployment status

Before any GitHub push, review [PREPUSH-AUDIT.md](PREPUSH-AUDIT.md) and the
[staging environment checklist](STAGING-ENVIRONMENT.md). Pushes may automatically
deploy through Vercel; use an approved staging branch/workflow and preserve the
separate production approval gate. Do not put provider credentials in Git.

The Vercel project uses the Vite build (`npm run build`, output `dist`), per-route HTML and clean URLs. Set the project Node.js version to 24.x. The static catch-all rewrite has been removed so API Functions and genuine unknown-route 404 responses can work.

**Live submissions and emails are disabled by default.** Follow [DEPLOYMENT.md](DEPLOYMENT.md) for provider account creation, migration, exact environment variables, authorisation gates, preview verification, notification retries and rollback. No production deployment or real email has been performed. Owner approval and hosted provider verification remain required.

The build emits route-specific titles, descriptions, canonical URLs and social-preview metadata in HTML for all 18 routes, plus robots, sitemap and a custom 404 document. React renders page content. Resource Library remains reachable at `/login` and unlisted in navigation/sitemap; Privacy stays in footer navigation.

## Operations

`PORT` defaults to 3000. `SKILLNXT_DB` defaults to `data/enquiries.sqlite`. Use a persistent volume and a single application instance for this SQLite setup. Keep data and backups private. The form stores enquiries locally. Before launch, confirm who reviews enquiries, how records are accessed, and what retention policy applies. Confirm the delivery model and privacy wording before publication.


## Sharing and analytics

Set `SITE_URL` to the final public HTTPS origin before launch, for example `https://your-domain.example`. Express serves route-specific titles, descriptions, canonical URLs and Open Graph/Twitter image tags in the initial HTML, so preview crawlers do not need to execute React. Without `SITE_URL`, local development uses the request origin. The site includes `/favicon.svg` and `/social-share.png`.

Analytics hooks emit `skillnxt:analytics` browser events with `{name, properties}` and log to the development console. Events currently include `hero_cta_click`, `header_partnership_click`, `enquiry_submitted`, `parent_program_click`, and `faq_open`. No external provider, cookies or personal-data tracking has been installed. Connect the business-approved provider to this event after its privacy and consent arrangements are confirmed. Form events contain only the selected grade band, never names, email addresses or message contents. Parent actions currently lead to program exploration, so they are recorded as program clicks rather than enquiry submissions.

The partner marquee is a development-only layout preview. Production hides its sample marks. Replace it with confirmed names and approved logos before displaying partnership proof. Existing generated project visuals are illustrative; real platform screenshots, real classroom photographs, team biographies, partner evidence and launch dates remain business-supplied content. The public portfolio is clearly labelled as an illustrative example.


## Inner-page learning experiences

The reusable components in `src/experiences` power the inner pages. Home, navigation and footer retain their existing presentation. Programs links pass a validated grade and learning focus to Contact. School CTA links preserve legacy grade, duration and priority parameters. Contact has School, Parent and Other enquiry tabs, shows included context and retains entered values on API errors. The compact Home school form remains separate. Both use the same production endpoint and a fresh Turnstile check for each retry.

Practice choices are in-memory page state. No parent-guide answers or lab inputs are submitted. Prices, project records, classroom scenarios and diagrams are labelled illustrative. The existing sourced achiever stories remain on Programs only. Resource previews use a native modal dialog with Escape support; the worksheet can be printed through the browser. Map motion respects reduced-motion preferences.

Run `npm test` for data calculations, boundary conditions, enquiry validation and persistence. Run `node scripts/check-inner-pages.mjs` for initial route rendering, grade variants, six lab variants, resource roles and enquiry-context checks. This structural check does not exercise browser interactions or replace desktop/mobile visual checks. After building, `node scripts/check-enquiry.mjs` verifies the served site and API with an isolated temporary database.
