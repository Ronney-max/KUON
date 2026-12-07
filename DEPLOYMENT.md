# KUON: Render backend + Netlify frontend

Deploy the `main` branch of https://github.com/Ronney-max/KUON to both services.

## 1. Render

The root `render.yaml` is the complete backend Blueprint. It defines one Docker web service (`kuon-api`), the smallest paid compute plan (0.5 CPU / 512 MB), a 1 GB persistent disk at `/data`, and `/api/health` as its healthcheck. The root Dockerfile selects Node 24 and runs the API only.

1. In Render, create a new Blueprint from the GitHub repository, using `render.yaml`. Review Render's displayed compute and disk charges before applying.
2. Enter `ADMIN_PASSWORD` privately when Render prompts. Use the password already configured locally. Never put it in Netlify, a `VITE_` variable, the Dockerfile or GitHub.
3. The Blueprint sets `DB_PATH=/data/kuon.sqlite` and attaches the persistent disk. Only files under this mount survive redeployments. Keep one service instance: SQLite and in-memory admin sessions are designed for a single instance.
4. Apply the Blueprint and wait for the web service to become healthy. Its generated public origin is shown in the Render dashboard. `<backend-origin>/api/health` must return `{"status":"ok"}`; the root URL returns API status too.
5. Keep the actual backend origin for Netlify. No custom domain is required to launch.

Existing local guest bookings are not automatically uploaded. New public bookings start in the deployed database. Back up the Render disk regularly. Admin sessions expire after eight hours and reset when the backend restarts. Staff still need to contact guests directly after changing booking status. The free Render web-service plan cannot attach the persistent disk required by this SQLite setup.

## 2. Netlify

The KUON Netlify project has already been created in the authorized account. Reuse its existing project ID from the ignored `.netlify/state.json`; do not create a duplicate.

1. Set `API_ORIGIN` in Netlify's build environment to the actual Render backend origin, without `/api`, a path or credentials. Example structure: `https://your-generated-backend.onrender.com`.
2. The repository's `netlify.toml` sets Node 24, `npm run build:netlify`, and the `dist` publish directory. Build-time validation rejects a missing or invalid backend origin.
3. Deploy. The build writes `dist/_redirects`: API proxy rules first, then the React page fallback. `/our-story`, `/menu`, `/wine-and-dine`, `/merchandise`, `/bookings`, and `/admin` support direct links and refreshes.
4. Use the assigned Netlify HTTPS URL as the public website only after the deployed API and bookings have been checked.

The frontend calls `/api` on its own Netlify origin; Netlify forwards those requests to Render. No browser CORS configuration or frontend admin secret is needed. API responses use `Cache-Control: no-store`.

## Release verification

- Open the Netlify URL and visit each page directly, then refresh it.
- Check `<netlify-origin>/api/health` and `/api/items` return JSON, not the React HTML page.
- Request a table and record the booking reference.
- Sign in at `/admin`, find the booking, change its status, and add/edit/hide a menu item.
- Restart the Render service and confirm menu changes and the booking remain saved; sign in again after the restart.
- Check the menu, biography photo, animation and booking form on a phone.

Local checks:

```sh
npm test
API_ORIGIN=https://your-actual-render-origin.onrender.com npm run build:netlify
```

`API_ORIGIN` is a public service address, not a credential. Build output and local account/session files are ignored by Git. Deployment providers must be connected or signed in before publishing to the user's accounts.
