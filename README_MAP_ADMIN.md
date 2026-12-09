# TravelAI: Admin-managed destinations on the interactive map

## What changed
- Admins can add a city/destination with its country, region, description, image URL, tourist spots, and optional latitude/longitude.
- Public endpoint `GET /api/destinations` exposes only destination catalogue fields (no user data).
- The public website fetches admin-managed destinations and merges them into the destination cards, planner dropdown, and country-selection panel.
- When latitude and longitude are supplied, the selected country's map displays markers for those destinations and popups with tourist spots. If coordinates are omitted, the destination still appears in the selected-country panel; existing built-in sample markers remain as fallback.
- Existing SQLite databases are upgraded automatically with `attractions`, `latitude`, and `longitude` columns.

## Add a destination
1. Sign in with an administrator account and open `/admin.html`.
2. Under Destinations, enter a city name and country (required).
3. Add tourist spots separated by commas.
4. For a precise map marker, provide latitude and longitude. Example: Tokyo `35.6762`, `139.6503`.
5. Click Add destination. Refresh the public website and select that country on the map.

## Run locally
- `npm install`
- Copy `.env.example` to `.env`, set `JWT_SECRET` and `ADMIN_EMAILS` (and `OPENAI_API_KEY` for AI planning).
- `npm start`
- Website: `http://localhost:3000`
- Admin: `http://localhost:3000/admin.html`

## Hosting note
This project uses Express and SQLite. Netlify static hosting alone does not run this backend or persist its SQLite database. Deploy the Node server to a Node-compatible host with persistent disk/database storage, and configure the frontend/API on the same origin (or configure CORS and cookies correctly if split across domains).
