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

## Operations

`PORT` defaults to 3000. `SKILLNXT_DB` defaults to `data/enquiries.sqlite`. Use a persistent volume and a single application instance for this SQLite setup. Keep data and backups private. The form stores enquiries locally. Before launch, confirm who reviews enquiries, how records are accessed, and what retention policy applies. Confirm the delivery model and privacy wording before publication.
