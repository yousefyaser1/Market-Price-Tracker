# Market Price Tracker

**Market Price Tracker** is a full-stack web application designed to give
farmers visibility into crop prices across local markets. Users can log in,
add and manage their own price records, and explore the data through
filterable tables, per-crop analytics, 30-day trend visualizations, and a
7-day forecast with a 95% confidence band powered by linear regression.
A threshold-based alerts system notifies users when prices cross
configurable bounds.

The stack is **React + Vite + Tailwind + Chart.js** on the frontend,
**Node.js + Express + Mongoose** on the backend, and **MongoDB** for
persistence. Authentication uses JWT with bcrypt-hashed passwords, and the
entire system spins up with a single `docker compose up --build`. Built as
the CSE5531 — Web Design Concepts course project at MSA University,
Spring 2026.

---

## Features

- Add, edit, delete crop price records (per crop, per market)
- Filter by crop, market, and date range
- Average / min / max analytics per crop
- 30-day price trend chart
- 7-day forecast with 95% confidence band (linear regression)
- Threshold-based alerts (notify when price ≥ X or ≤ X)
- JWT authentication, bcrypt-hashed passwords
- Mobile-friendly Tailwind UI

---

## Project layout

```
market-price-tracker/
├── apps/
│   ├── api/          Node.js + Express + Mongoose
│   └── web/          React + Vite + Tailwind + Chart.js
├── docker-compose.yml
└── README.md
```

---

## Run with Docker (one command)

Requires Docker Desktop.

```bash
docker compose up --build
```

When all three containers are up, seed the database in another terminal:

```bash
docker compose exec api npm run seed
```

Then open:

- Web app: http://localhost:5173
- API:     http://localhost:4000/health

Demo login: `demo@farmer.local` / `demo1234`

To stop: `docker compose down` (add `-v` to also delete the database volume).

---

## Run manually (without Docker)

You need:

- Node.js ≥ 20
- A running MongoDB instance on `mongodb://127.0.0.1:27017`
  (install MongoDB Community, or run `docker run -d -p 27017:27017 mongo:7`)

### 1. Backend

```bash
cd apps/api
cp .env.example .env       # PowerShell: copy .env.example .env
npm install
npm run seed               # one-time: load demo crops/markets/prices
npm run dev                # http://localhost:4000
```

### 2. Frontend (new terminal)

```bash
cd apps/web
cp .env.example .env       # PowerShell: copy .env.example .env
npm install
npm run dev                # http://localhost:5173
```

Open http://localhost:5173 and log in with `demo@farmer.local` / `demo1234`,
or click **Create an account** to register your own.

---

## REST API

All endpoints are under `/api/v1`.

| Method | Endpoint | Auth | Purpose |
|---|---|---|---|
| POST | `/auth/register`         | – | Create account |
| POST | `/auth/login`            | – | Get JWT |
| GET  | `/auth/me`               | ✅ | Current user |
| GET  | `/crops`                 | – | List crops |
| GET  | `/markets`               | – | List markets |
| GET  | `/prices`                | – | List with `?crop=&market=&from=&to=` |
| POST | `/prices`                | ✅ | Add a price |
| PATCH| `/prices/:id`            | ✅ | Update an owned price |
| DELETE | `/prices/:id`          | ✅ | Delete an owned price |
| GET  | `/analytics/summary`     | – | Mean / min / max for a crop |
| GET  | `/analytics/trend`       | – | Daily averages over `?days=N` |
| GET  | `/analytics/forecast`    | – | Series + 7-day forecast |
| GET  | `/alerts`                | ✅ | List own alerts |
| POST | `/alerts`                | ✅ | Create alert |
| PATCH| `/alerts/:id/toggle`     | ✅ | Pause / resume |
| DELETE | `/alerts/:id`          | ✅ | Delete |

Authenticated requests must send `Authorization: Bearer <jwt>`.

---

## Quick smoke test (after seeding)

```bash
curl http://localhost:4000/health
curl http://localhost:4000/api/v1/crops
curl -X POST http://localhost:4000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"demo@farmer.local","password":"demo1234"}'
```

---

## Environment variables

### `apps/api/.env`

| Variable | Default | Notes |
|---|---|---|
| `PORT`         | `4000` | API port |
| `MONGO_URI`    | `mongodb://127.0.0.1:27017/mpt` | Mongo connection string |
| `JWT_SECRET`   | `dev-secret-change-me` | **change in production** |
| `WEB_ORIGIN`   | `http://localhost:5173` | CORS allow-list |
| `NODE_ENV`     | `development` | |

### `apps/web/.env`

| Variable | Default |
|---|---|
| `VITE_API_URL` | `http://localhost:4000/api/v1` |

---

## Troubleshooting

- **CORS errors in the browser** — make sure `WEB_ORIGIN` in the API matches the
  URL the browser is on (default `http://localhost:5173`).
- **`MongoServerError: ECONNREFUSED`** — MongoDB is not running. Start it with
  Docker (`docker run -d -p 27017:27017 mongo:7`) or your local install.
- **Empty dashboard** — you forgot to seed. Run `npm run seed` (or
  `docker compose exec api npm run seed`).
- **`401 Invalid or expired token`** — the JWT expired (12 h). Log out and back in.

---

## License

MIT, for educational use.
