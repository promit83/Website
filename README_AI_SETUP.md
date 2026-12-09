# TravelAI — AI API setup

This project uses the OpenAI Responses API from a Node.js backend. The browser calls `/api/plan`; the OpenAI API key stays on the server.

## 1) Requirements
- Node.js 20+ (LTS recommended)
- An OpenAI API key and API billing/usage enabled

## 2) Install
Open this project folder in VS Code, open Terminal, and run:

```bash
npm install
```

## 3) Add your secret API key
Copy `.env.example` to a new file named `.env`, then paste your own key:

```env
OPENAI_API_KEY=your_real_api_key_here
OPENAI_MODEL=gpt-5.5
PORT=3000
FRONTEND_ORIGIN=
```

Do not send your API key to anyone, do not put it in `script.js`, and never commit `.env` to GitHub.

Create your API key from the OpenAI platform dashboard: https://platform.openai.com/api-keys

## 4) Run locally

```bash
npm run dev
```

Open http://localhost:3000 in your browser. Do not open `index.html` directly with file:// and do not use Live Server for this API-connected version; the Express server serves the website and API together.

## 5) Deploy
The current Netlify site is static. The Node API must also be deployed to a Node.js host (for example Render or Railway), with these environment variables configured on that host:
- `OPENAI_API_KEY` = your secret key
- `OPENAI_MODEL` = `gpt-5.5`
- `FRONTEND_ORIGIN` = your exact Netlify URL, e.g. `https://promit-ai-travel.netlify.app`

Then, in `script.js`, change:

```js
const API_BASE_URL = "";
```

to your deployed backend URL, e.g.:

```js
const API_BASE_URL = "https://YOUR-BACKEND.onrender.com";
```

Redeploy the frontend to Netlify. Keep the backend URL without a trailing slash.

## Important notes
- OpenAI API usage may cost money. ChatGPT subscription and API billing are separate.
- Budget numbers are AI estimates in USD, not live quotes.
- This demo's login/signup is still browser-local and is NOT secure production authentication. Do not collect real user passwords. Add a proper authentication provider before public launch.
- Add rate limiting, abuse protection, monitoring and appropriate privacy disclosures before public launch.


## New trip-planning features
- Approximate trip total, per-person and per-day cost estimates.
- Optional broad return-flight estimate from your starting city (not live ticket prices).
- Display budgets in USD, BDT, INR, EUR or GBP using approximate built-in exchange rates (not live FX).
- Itemized accommodation, food, local transport, activities and optional flights.
- AI money-saving suggestions, packing checklist and visa/entry reminder.
- Print / Save PDF for your generated plan.

## Important
All prices, flight allowances and currency conversions are rough planning estimates, not live quotes.
Visa and entry rules depend on passport nationality; check official government sources.
The included login is a local demo only, not secure production authentication. Do not use real
passwords or deploy it as a real account system.

## Secure accounts and admin dashboard (updated)

This project now includes server-side registration/login, bcrypt password hashing, HttpOnly session cookies, role checks, rate limiting, and an admin dashboard at `/admin.html`.

1. Install Node.js 20+ and run `npm install`.
2. Copy `.env.example` to `.env`.
3. Set `OPENAI_API_KEY` if you want AI trip generation.
4. Set `JWT_SECRET` to a unique random secret (at least 32 characters; never publish it).
5. Set `ADMIN_EMAILS` to a comma-separated list of email addresses you personally control, for example `owner@example.com,helper@example.com`.
6. Start with `npm start` and open `http://localhost:3000`.
7. Create accounts using the exact email addresses listed in `ADMIN_EMAILS`. Those accounts receive the admin role at registration. Other signups are regular users.
8. Sign in with an admin account and open `http://localhost:3000/admin.html`.

The dashboard currently supports overview counts, viewing users, promoting/demoting existing users, and adding/removing destination catalogue entries. Package and booking counts are placeholders for future modules; this ZIP does not yet implement customer booking checkout or package CRUD. Existing destination cards are still the front-end sample data until connected to the admin-managed catalogue.

Production deployment notes:
- Deploy the Node server to a Node host, not static-only Netlify hosting. Configure all `.env` values as host environment variables.
- Use a persistent disk for `travelai.sqlite` and set `DB_PATH` to that persistent location. Without persistent storage, accounts may be lost on redeploy/restart.
- Set `NODE_ENV=production`, a strong `JWT_SECRET`, and exact `FRONTEND_ORIGIN` values. If frontend and API are on different sites, cookie-based auth requires HTTPS and credentialed CORS.
- Never upload `.env`, database files, API keys, or JWT secrets to GitHub or share them in chat.
- Back up the database and use only trusted admin emails. This is a starter implementation; before a public commercial launch, add email verification, password reset, audit logs, CSRF protection appropriate to your deployment, monitoring, backups, and a privacy policy.


## Interactive World Map (added)
- The public website now includes an interactive world map section.
- Visitors can select a country from the dropdown or click a country shape on the map.
- The selected country is highlighted and the map zooms to it.
- Existing TravelAI destinations in that country are listed; selecting one fills the trip planner destination.
- The map uses Leaflet, OpenStreetMap tiles, and World Atlas country boundary data from public CDNs. Internet access is required for these map layers/data.
- This is a front-end map feature. It does not yet save newly added countries or attractions through the admin database.
