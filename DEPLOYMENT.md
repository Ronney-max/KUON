# KUON: Railway backend + Netlify frontend

Deploy the `main` branch of https://github.com/Ronney-max/KUON to both services.

## 1. Railway

1. Create a project from the GitHub repository. The root `Dockerfile` selects Node 24 and runs the API only. No frontend build is required on Railway.
2. Attach one persistent volume to the API service, mounted at `/data`. The app uses Railway's `RAILWAY_VOLUME_MOUNT_PATH` automatically and stores `kuon.sqlite` there. A Railway deployment without a volume deliberately fails rather than saving guest data to temporary disk.
3. Set `ADMIN_PASSWORD` privately in Railway Variables. Use the password already configured locally. Never put it in Netlify, a `VITE_` variable, the Dockerfile or GitHub. `NODE_ENV=production` is already set by the Dockerfile. Leave Railway's `PORT` intact.
4. Use one service replica: SQLite and in-memory admin sessions are designed for a single instance.
5. Set the healthcheck path to `/api/health`, and generate a public Railway domain under Networking. Its health URL must return `{"status":"ok"}`. The root URL also returns API status.
6. Keep the public origin (for example, your generated `https://…up.railway.app` origin) for Netlify. No custom domain is required to launch.

Existing local guest bookings are not automatically uploaded. New public bookings start in the deployed database; back up the Railway volume regularly. Admin sessions expire after eight hours and reset when Railway restarts. Admin booking status updates still require staff to contact the guest directly.

## 2. Netlify

1. Import the same GitHub repository as a new Netlify project.
2. Set `API_ORIGIN` in Netlify's **build environment** to the actual Railway origin, without `/api`, a path or credentials. Example structure: `https://your-generated-backend.up.railway.app`.
3. The repository's `netlify.toml` sets Node 24, `npm run build:netlify`, and the `dist` publish directory. Build-time validation rejects a missing or invalid backend origin.
4. Deploy the main branch. The build writes `dist/_redirects`: API proxy rules first, then the React page fallback. `/our-story`, `/menu`, `/wine-and-dine`, `/merchandise`, `/bookings`, and `/admin` support direct links and refreshes.
5. Use the assigned `https://…netlify.app` URL as the public website.

The frontend calls `/api` on its own Netlify origin; Netlify forwards those requests to Railway. No browser CORS configuration or frontend admin secret is needed. API responses use `Cache-Control: no-store`.

## Release verification

- Open the Netlify URL and visit each page directly, then refresh it.
- Check `<netlify-origin>/api/health` and `/api/items` return JSON, not the React HTML page.
- Request a table and record the booking reference.
- Sign in at `/admin`, find the booking, change its status, and add/edit/hide a menu item.
- Restart Railway and confirm menu changes and the booking remain saved; sign in again after the restart.
- Check the menu, biography photo, animation and booking form on a phone.

Local checks:

```sh
npm test
API_ORIGIN=https://your-actual-railway-origin.up.railway.app npm run build:netlify
```

`API_ORIGIN` is a public service address, not a credential. Build output and local account/session files are ignored by Git. Deployment providers must be connected or signed in before publishing to the user's accounts.
