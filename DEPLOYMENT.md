# KUON: free Render backend + Netlify frontend and PostgreSQL

## Architecture

- Netlify Free hosts the Vite frontend and the persistent PostgreSQL database within its free allowance.
- Render Free runs the Express API from the root Dockerfile. It has no paid disk and stores no application data on its temporary filesystem.
- A private Netlify Function (`kuon-storage`) performs database reads and writes in the supported Netlify runtime. Render calls it with a random server-to-server key; browser requests cannot access storage without that key. The function validates operation and table names and uses parameterized SQL.
- `DATABASE_URL` selects PostgreSQL. Local development without it uses the existing SQLite database in `data/`.
- PostgreSQL schema changes are committed migrations in `netlify/database/migrations/`, applied through Netlify deployment.

## Render

The `render.yaml` Blueprint selects the Free compute plan, one Docker instance in Frankfurt, and `/api/health` as the healthcheck. Supply `STORAGE_API_ORIGIN`, `STORAGE_API_TOKEN`, and `ADMIN_PASSWORD` privately. The deployed service uses a Render secret file named `kuon.env` containing these values; the server loads `/etc/secrets/kuon.env` automatically. Local copies remain in ignored `.render/` files with restricted permissions.

The health endpoint reports application readiness without querying the database on every host probe, allowing the free database to sleep when there are no visitors. Bookings and menu changes remain in PostgreSQL when Render sleeps or restarts. Admin sessions expire after eight hours and reset on backend restarts.

## Netlify

Reuse the existing project linked in the ignored `.netlify/state.json`; do not create a duplicate. Set `API_ORIGIN` to the actual Render HTTPS origin without `/api`. `netlify.toml` builds using `npm run build:netlify` and publishes `dist`. The build writes API proxy rules before the React fallback in `dist/_redirects`, so direct page links and refreshes work.

The `@netlify/database` dependency enables database provisioning and hosted migration processing. The hosted database connection is resolved only inside the Netlify Function. The Netlify management API exposes a read-only database connection, so it is not used for backend writes. Render and the storage function share `STORAGE_API_TOKEN`, set privately in both services. The admin password is present only on Render. No credential is bundled into the frontend.

The frontend calls its own `/api` paths, which Netlify proxies to Render. No browser CORS configuration is required.

## Free-tier limits

Render Free can sleep when idle, so the first menu, booking or admin request can be slow. Netlify Free has monthly credits, database compute and storage limits; exhausting the allowance can pause service. No paid plan, persistent Render disk or automatic upgrade is configured. This is an initial free launch, not a guarantee of unlimited hosting.

## Verification

```sh
npm test
API_ORIGIN=https://your-actual-backend.onrender.com npm run build:netlify
```

Check the live frontend, direct page URLs, `/api/health`, menus, admin login and a booking request before announcing the site. Delete any test booking after verifying it. Local guest records are not automatically copied to the public database. Initial menu items and prices are samples; staff must contact guests directly to confirm bookings. No online payment or automatic email/SMS is configured.
