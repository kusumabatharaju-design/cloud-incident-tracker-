# Cloud Incident & Status Tracker

A standalone MERN application for monitoring service health and tracking incidents.

## Server setup

Requirements: Node.js 20+ and MongoDB.

```powershell
cd server
npm install
Copy-Item .env.example .env
npm run dev
```

Set `MONGODB_URI` to a reachable MongoDB connection string and optionally set
`PORT` (defaults to `5000`). The API is available at `http://localhost:5000/api`.
Use `npm run seed --prefix server` to replace the database contents with sample
services and an incident.

## REST API

- `GET /api/health` — health check.
- `GET|POST /api/services` — list services or create one with `name`,
  optional `description`, and optional `status`.
- `GET|PATCH|DELETE /api/services/:id` — retrieve, update, or remove a service.
- `GET|POST /api/incidents` — list incidents or create one with `title`,
  `serviceId`, `severity`, and optional `status`.
- `GET|PATCH|DELETE /api/incidents/:id` — retrieve, update, or remove an incident.
- `POST /api/incidents/:id/updates` — add an incident update with `message` and
  `status`; each update records its creation time and sets the incident status.

Service statuses are `Operational`, `Degraded`, and `Outage`; incident severities
are `Low`, `Medium`, `High`, and `Critical`; incident statuses are
`Investigating`, `Monitoring`, and `Resolved`. Validation errors return HTTP 400
with field details, missing resources return HTTP 404, and unexpected failures
are handled by centralized error middleware.

## Client

The React/Vite dashboard lives in `/client`. Start it with `npm run dev --prefix
client`; configure `VITE_API_URL` if the API is not at `http://localhost:5000/api`.

## Tests

Run API integration tests with `npm test --prefix server`.