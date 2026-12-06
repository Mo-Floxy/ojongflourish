# PULSE — Phases 1–5

Premium wellness and fitness platform with a complete Phase 1 homepage, a Phase 2 full-stack
authentication layer, a Phase 3 personal dashboard, a Phase 4 real tracking API, and a Phase 5
tracking studio for logging real progress.

**Tagline:** Move Better. Live Stronger.

## Phase 2 included

- Express API with MySQL connection pooling
- Registration and login with bcrypt password hashing
- JWT authentication stored in an httpOnly cookie
- MySQL schema with a `users` table
- Protected `/account` and `/dashboard` routes
- Editable user profile and starting focus
- Change-password flow
- Rate limiting, Helmet security headers, CORS configuration and validation
- React Auth context, login form, registration form and account page
- Vercel serverless API route at `/api`

## Phase 3 included

- Protected `/dashboard` page with time-based greeting and week/month toggle
- Five sample metric cards with period-specific data
- Accessible CSS activity chart with a goal line and trend summary
- Daily goal progress bars with `role="progressbar"`
- Sample movement feed with a local-only quick-add form
- Habit streak grid with seven-day sample check-ins
- Quick links to all feature previews and account settings
- Clearly labeled sample data, with no false claim of saved progress

## Phase 4 included

- MySQL tables for goals, workouts, meals, hydration, habits, check-ins, sleep and weight
- Protected `/api/tracking/*` routes with per-user ownership checks
- Aggregated `/api/tracking/summary` endpoint for week and month dashboard views
- Validation helpers for text, numbers, dates, date-times and fixed choices
- Dashboard automatically switches from sample data to saved data once anything is logged
- Quick activity logging saves to MySQL through an authenticated request
- Clear empty and unavailable states when MySQL is not configured
- All existing endpoints remain backwards compatible; no new environment variables required

## Phase 5 included

- Protected `/track` tracking studio with tabs for workouts, meals, water, habits, sleep, weight and targets
- Real forms wired to the Phase 4 APIs, with validation feedback and success states
- Recent-entry lists with delete actions for saved records
- Daily habit check-ins with a simple streak-friendly flow
- Goal/target editor that updates dashboard progress calculations
- Dashboard quick actions now open the relevant tracker tab directly
- Updated palette: Midnight Energy — base `#07110F`, card `#142F27`, accent `#A3FF12`, text `#F5F8F4`

## Setup

```bash
npm install
cp .env.example .env
```

Fill in `.env` with your MySQL credentials and a long `JWT_SECRET`.

Create the database and all tables:

```bash
npm run db:setup
```

Run the full stack locally:

```bash
npm run dev:full
```

- Frontend: http://localhost:5173
- API: http://localhost:5000/api/health

You can also run them separately with `npm run dev` and `npm run dev:api`.

## Production

PULSE runs as a single service: Express serves the built React site and the API from the same
origin, so login cookies stay first-party.

```bash
npm run build
npm start
```

`server/app.js` serves `dist/` with an SPA fallback, exposes `GET /healthz` for health checks, and
keeps `/api/*` on the API router.

### Render (primary)

- Service type: web service, runtime Node, root directory `pulse`
- Build command: `npm install --include=dev && npm run build`
- Start command: `npm start`
- Health check path: `/healthz`
- Plan: Free, region Frankfurt

`--include=dev` matters: `NODE_ENV=production` is set at runtime, and npm otherwise skips the dev
dependencies that provide Vite.

Environment variables:

```text
NODE_ENV=production
DB_HOST
DB_PORT
DB_USER
DB_PASSWORD
DB_NAME
DB_SSL=true
JWT_SECRET
JWT_EXPIRES_IN=7d
CLIENT_URL=https://<your-service>.onrender.com
COOKIE_SECURE=true
```

Run `npm run db:setup` against the hosted database first, then set `DB_*`. Until the database is
connected the API returns an honest 503 and the site renders with clearly labelled sample data.

### Vercel (alternative)

The root `vercel.json` routes `/api/*` to the serverless Express handler in `api/index.js`. Set the
same environment variables above in the Vercel project. For a different API domain, set
`VITE_API_BASE_URL` on the frontend build.

## Colors

| Token | Value |
| --- | --- |
| Base | `#07110F` |
| Base 2 | `#0B1C18` |
| Section | `#102720` |
| Card | `#142F27` |
| Accent | `#A3FF12` |
| Accent 2 | `#65D83C` |
| Text | `#F5F8F4` |
| Muted | `#A8B7AE` |

## Project structure

```text
pulse/
├── api/
│   └── index.js              # Vercel serverless handler
├── server/
│   ├── app.js                # Express app
│   ├── index.js              # Local API server
│   ├── setup-db.js           # Creates pulse_db and all tracking tables
│   ├── schema.sql
│   ├── routes/
│   ├── middleware/
│   └── utils/
├── public/
│   └── images/
├── src/
│   ├── components/
│   ├── context/AuthContext.jsx
│   ├── data/
│   ├── lib/api.js, tracking.js
│   ├── pages/
│   ├── styles/
│   ├── App.jsx
│   └── main.jsx
├── .env.example
├── vercel.json
└── vite.config.js
```

## Roadmap status

Phases 1 through 5 are implemented: homepage, accounts, dashboard and the full tracking studio for
workouts, meals, water, habits, sleep, weight and targets. The dashboard shows clearly labeled sample
data until MySQL is configured and the first entry is logged, then automatically switches to saved
per-user data. Progress analytics, AI coaching and challenges remain planned.

Photography is bundled locally from Unsplash. Forest-toned feature sections, page heroes and auth
screens use photo backdrops with dark gradient overlays; the footer stays a flat forest panel.
Marketing testimonials and any unauthenticated preview data are illustrative samples, not real user
information.
