# PULSE — Phases 1 & 2

Premium wellness and fitness platform with a complete Phase 1 homepage and a Phase 2 full-stack
authentication layer.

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

## Setup

```bash
npm install
cp .env.example .env
```

Fill in `.env` with your MySQL credentials and a long `JWT_SECRET`.

Create the database and table:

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

```bash
npm run build
npm run preview
```

The root `vercel.json` routes `/api/*` to the serverless Express handler in `api/index.js`.

Before deploying, set these environment variables in the Vercel project:

```text
DB_HOST
DB_PORT
DB_USER
DB_PASSWORD
DB_NAME
DB_SSL
JWT_SECRET
JWT_EXPIRES_IN
CLIENT_URL
COOKIE_SECURE=true
```

For a hosted MySQL/TiDB database, set `DB_SSL=true`. For a different API domain, set
`VITE_API_BASE_URL` on the frontend build.

## Colors

| Token | Value |
| --- | --- |
| Deep Forest | `#101D19` |
| Emerald Green | `#36C98F` |
| Lime | `#B5F36B` |
| Soft White | `#F4F7F2` |
| Sage Grey | `#66766C` |

## Project structure

```text
pulse/
├── api/
│   └── index.js              # Vercel serverless handler
├── server/
│   ├── app.js                # Express app
│   ├── index.js              # Local API server
│   ├── setup-db.js           # Creates pulse_db and users table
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
│   ├── lib/api.js
│   ├── pages/
│   ├── styles/
│   ├── App.jsx
│   └── main.jsx
├── .env.example
├── vercel.json
└── vite.config.js
```

## Roadmap status

Phases 1 and 2 are implemented. The personal dashboard, workout tools, nutrition tracking, habit
tools, analytics and AI coaching remain planned for later phases. Phase 3 is next.

Photography is bundled locally from Unsplash. Dashboard data and testimonials on the marketing
homepage are illustrative samples, not real user information.
