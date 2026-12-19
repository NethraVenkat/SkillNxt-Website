# SkillNxT

School partnership website for the SkillNxT Career Readiness Program. The public pages use React and Vite. Express handles enquiries and stores them in SQLite on the server.

## Run locally

Use Node.js 24 or newer.

1. Place the original SkillNxT artwork in `public/skillnxt-logo.png` if it is absent.
2. Run `npm install`.
3. Run `npm test` for the enquiry validation tests.
4. Run `npm run build`, then `npm start`.
5. Open `http://localhost:3000` and submit a test school enquiry.

For development, run `npm start` for the enquiry API and `npm run dev` for the frontend.

After building, run `node scripts/check-enquiry.mjs` to verify the served pages and enquiry endpoint against a temporary database.

## Vercel deployment status

The Vercel project uses the Vite build (`npm run build`, output `dist`) and `vercel.json` rewrites so React Router routes load directly and refresh correctly. Set the project Node.js version to 24.x to match `engines.node`.

**The enquiry API is not ready for Vercel production.** It currently runs in `server/index.js` and writes to a local SQLite file. Vercel Functions do not provide persistent local storage, so do not deploy this version as the production enquiry service. Before enabling public submissions, move the endpoint to a Vercel Function and connect it to an approved hosted database, then configure its required environment variables and test the deployed endpoint. The frontend build can deploy, but enquiry submissions will not be stored by the current server implementation.

The current Express server also injects route-specific title, description and social-preview metadata into the initial HTML. The static Vercel rewrite serves the shared `index.html` first, so crawlers that do not run the app will see only the shared metadata. Add Vercel-compatible per-route metadata handling if route-specific search/social previews are required.

## Operations

`PORT` defaults to 3000. `SKILLNXT_DB` defaults to `data/enquiries.sqlite`. Use a persistent volume and a single application instance for this SQLite setup. Keep data and backups private. The form stores enquiries locally. Before launch, confirm who reviews enquiries, how records are accessed, and what retention policy applies. Confirm the delivery model and privacy wording before publication.


## Sharing and analytics

Set `SITE_URL` to the final public HTTPS origin before launch, for example `https://your-domain.example`. Express serves route-specific titles, descriptions, canonical URLs and Open Graph/Twitter image tags in the initial HTML, so preview crawlers do not need to execute React. Without `SITE_URL`, local development uses the request origin. The site includes `/favicon.svg` and `/social-share.png`.

Analytics hooks emit `skillnxt:analytics` browser events with `{name, properties}` and log to the development console. Events currently include `hero_cta_click`, `header_partnership_click`, `enquiry_submitted`, `parent_program_click`, and `faq_open`. No external provider, cookies or personal-data tracking has been installed. Connect the business-approved provider to this event after its privacy and consent arrangements are confirmed. Form events contain only the selected grade band, never names, email addresses or message contents. Parent actions currently lead to program exploration, so they are recorded as program clicks rather than enquiry submissions.

The partner marquee is a development-only layout preview. Production hides its sample marks. Replace it with confirmed names and approved logos before displaying partnership proof. Existing generated project visuals are illustrative; real platform screenshots, real classroom photographs, team biographies, partner evidence and launch dates remain business-supplied content. The public portfolio is clearly labelled as an illustrative example.


## Inner-page learning experiences

The reusable components in `src/experiences` power the inner pages. Home, navigation and footer retain their existing presentation. Programs links pass a validated grade and learning focus to the guided contact form; the school planner passes grade, duration and selected priorities. The contact review shows included context before submission and retains entered values on an API error. The compact Home form remains separate.

Practice choices are in-memory page state. No parent-guide answers or lab inputs are submitted. Prices, project records, classroom scenarios and diagrams are labelled illustrative. The existing sourced achiever stories remain on Programs only. Resource previews use a native modal dialog with Escape support; the worksheet can be printed through the browser. Map motion respects reduced-motion preferences.

Run `npm test` for data calculations, boundary conditions, enquiry validation and persistence. Run `node scripts/check-inner-pages.mjs` for initial route rendering, grade variants, six lab variants, resource roles and enquiry-context checks. This structural check does not exercise browser interactions or replace desktop/mobile visual checks. After building, `node scripts/check-enquiry.mjs` verifies the served site and API with an isolated temporary database.
