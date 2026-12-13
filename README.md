# KUON by Chef Tev

A responsive Vite + React restaurant application with Tailwind CSS 4 and an Express API backed by PostgreSQL online and SQLite locally. Node.js 24+ is required (uses built-in `node:sqlite`).

## Run locally

```sh
npm install
ADMIN_PASSWORD='replace-with-a-long-unique-password' npm run dev
```

Open http://localhost:5173. The API runs on port 3001. Visit `/admin` and sign in with your configured password. Without `ADMIN_PASSWORD`, admin login is disabled. To use an environment file: copy `.env.example` to `.env`, set the password, then run `npm run dev`. Both `dev` and `start` load `.env` automatically.

## Production

```sh
npm run build
ADMIN_PASSWORD='your-unique-password' npm start
```

Express serves both the compiled website and API on port 3001. Use HTTPS through your hosting provider/reverse proxy. Persist the `data/` directory across releases: it contains the SQLite database with menus and personal booking details. Back it up and restrict file access. Set `PORT` and `DB_PATH` if needed. Sessions last eight hours and are invalidated on backend restart. Single administrator access is configured through the environment; no default password is shipped.

## Features

- Page-specific earth-tone themes from the supplied sand, taupe, khaki, olive, terracotta and espresso palette, with the original KUON logo recoloured for cohesive banners. Home uses espresso/sand; Our Story olive/khaki; Menu terracotta/sand; Wine & Dine espresso/taupe; Merchandise khaki/olive; Bookings taupe/espresso. Theme styles live in `src/themes.css`. Phone and tablet overrides live in `src/responsive.css`, covering compact navigation, stacked cards/forms, portrait and landscape layouts, safe areas, and 44px touch targets.
- Independent Home, Our Story (`/our-story`), Menu (`/menu`), Wine & Dine (`/wine-and-dine`), Merchandise (`/merchandise`) and Bookings (`/bookings`) pages. Navigation supports browser history, direct links and page transitions.
- Food categories, chef's specials, wine collection and merchandise column.
- Locally stored African food photographs with slow crossfades and zooms across the public website; continuous playback and automatic reduced-motion support. Photo credits and CC BY-SA 4.0 license details are available at `/heritage/credits.html`.
- Admin creation, editing, hiding and deletion of food, wine and merchandise; custom categories, photo URLs and KSh prices.
- Persisted booking requests with validation and admin confirmation/cancellation. Guests receive a reference. Staff must contact guests directly: no email/SMS service is configured.
- Merchandise bag with quantity controls and booking enquiry handoff; no online payment or order fulfilment is configured.
- Password-protected admin API, random expiring session tokens and login throttling.

The seeded menu, wines, merchandise and prices are **sample content**. Replace them with real offerings before public launch. Food imagery uses remote Unsplash URLs and the fonts load from Google Fonts. Replace these with licensed local assets if offline operation is needed. No address, opening hours or contact information has been invented.

## Typography and food interactions

Locally hosted Bricolage Grotesque headings, Caveat handwritten accents, and Nunito body text are defined in `src/fonts.css`; their OFL licenses are included under `public/fonts/`. The full Our Story biography has quick chapter links and less repetition of the chef's name. Home and Menu offer a mood-based dish finder using actual available menu records; Wine & Dine offers matching suggestions from the current wine list.

Food icons move as small coordinated CSS groups. IntersectionObserver pauses them offscreen, one visibility listener pauses motion in hidden tabs, and reduced-motion preferences disable animation. The widgets reuse the page's menu data and add no polling, animation framework, or per-frame JavaScript. Styles live in `src/playful.css`; matching rules are tested in `server/food-inspiration.test.js`.

## Verify

```sh
npm test
npm run build
```

This project is designed for a Node host with persistent disk. A static-only deployment will not run the booking or admin backend.

## Render + Netlify deployment

See [DEPLOYMENT.md](DEPLOYMENT.md) for the production setup. Render Free uses the root Dockerfile, Node 24, and `/api/health`; Netlify provides persistent PostgreSQL within its free allowance. Netlify uses `netlify.toml` and the `API_ORIGIN` build variable to proxy API calls to Render. Keep the admin password only in Render Variables.

### Guest reviews

Home and Our Story include a collapsed review dropdown with guest experiences, a star rating and written review form. Reviews load on first opening the widget. New reviews are stored as pending; publish, hide or delete them from Admin → Reviews. Only approved reviews are returned by the public API. Reviews use the same durable hosted storage as bookings, with a dedicated database migration. No sample testimonials are shown.

### Custom dining preferences

On The Menu, clients choose a dish and use “Make it my way” to request preparation, spice, portions, sides, dietary needs and kitchen notes. Steak dishes also offer doneness. Choices can be edited or removed, stay in session storage across refreshes, and are submitted as structured `foodPreferences` with the table booking. Admin → Bookings displays each request. The server validates dishes against the current menu and snapshots trusted names and base prices. Customisations and final pricing are subject to kitchen confirmation.

### Fine dining experience

`/fine-dining` combines the dishes, optional wine selections and an inline table booking form. Old `/menu` and `/wine-and-dine` links resolve to this experience. Wine requests persist across refreshes alongside food customisations and are submitted in `winePreferences`; Admin → Bookings displays both. Availability and trusted names/prices are validated on the server. No fixed tasting menu, pairing package or confirmed reservation is implied.
