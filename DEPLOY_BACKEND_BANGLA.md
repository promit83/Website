# TravelAI Backend Deploy (Netlify + Render)

## What this fixes
The frontend currently calls `/api/...` on the Netlify domain. Netlify serves static files and does not run `server.js`, so the request receives an HTML page (the `<!DOCTYPE html>` response) instead of JSON. This package adds a Netlify rewrite rule that forwards `/api/*` to the Render Node/Express service. The existing HTML/CSS/JS and Earth globe design are kept.

## Step 1 — Deploy the backend to Render
1. Put the contents of this `travelai_work` folder in the root of a GitHub repository (or set Render's Root Directory to `travelai_work` if the folder is inside the repository).
2. In Render, choose **New → Blueprint** and connect that repository. Render reads `render.yaml`.
3. Before creating/deploying, edit `ADMIN_EMAILS` in `render.yaml` to the email address that should receive the first admin role. Add a second admin email separated by a comma if needed.
4. Edit `FRONTEND_ORIGIN` to the exact Netlify site origin, e.g. `https://your-site.netlify.app` (no trailing slash).
5. Deploy. Wait until the service is Live. Open `https://YOUR-RENDER-SERVICE.onrender.com/api/health`; it should show JSON like `{ "ok": true, "service": "TravelAI API" }`.
6. Copy the Render service hostname, e.g. `https://travelai-api.onrender.com`.

## Step 2 — Connect Netlify to Render
1. Open `_redirects` in this project.
2. Replace `https://YOUR-RENDER-SERVICE.onrender.com` with your actual Render service URL. Keep `/api/*  /api/:splat  200` unchanged.
3. Redeploy the website to Netlify using the updated site folder (the folder containing `index.html`, `style.css`, `script.js`, and `_redirects`).
4. Test `https://YOUR-NETLIFY-SITE.netlify.app/api/health`. It should return the same JSON health response, not an HTML page.
5. Then test registration and login.

## Environment variables
- `JWT_SECRET`: Render generates a strong value automatically through `generateValue`; keep it secret.
- `ADMIN_EMAILS`: set the email(s) that should become admin when registering. Existing accounts do not automatically change role if this value is changed later.
- `FRONTEND_ORIGIN`: exact Netlify origin.
- `OPENAI_API_KEY`: optional; add privately in Render Environment if the AI itinerary endpoint is needed. Never put this key in frontend JavaScript or commit it to GitHub.

## Important database note
This Blueprint uses SQLite on Render's free instance for initial testing. Free instances have an ephemeral filesystem, so user accounts and other SQLite data can be lost when the service restarts or redeploys. Do not use this free setup for real users or important account data. Before production use, move the database to persistent storage (a persistent disk or managed PostgreSQL) and update the database connection accordingly. Render may charge for persistent storage/paid services; check its current pricing before choosing one.

## Notes
- Netlify's rewrite keeps the browser calling `/api/...` on the same site origin, which also avoids relying on cross-site browser cookies.
- The frontend's `API_BASE_URL` and admin `API` remain empty intentionally; do not paste the Render URL into those JavaScript variables when using this proxy.
- Never share `.env`, passwords, JWT secrets, or API keys.

## Node.js version
This project pins Node.js to 22.x in `package.json` because `better-sqlite3` is a native module and the uploaded build log shows it failing to compile under Node.js 26. Keep the Render service on Node.js 22.x.
