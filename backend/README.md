# REALITY CHECK API

Node.js + Express + MongoDB API for the product-verification MVP.

## Setup (Windows PowerShell)

1. Install Node.js 20+ and MongoDB Community Server, or create a MongoDB Atlas database.
2. In a terminal: `cd backend`
3. Install packages: `npm install`
4. Copy environment file: `Copy-Item .env.example .env`
5. Set `MONGODB_URI`, a long random `JWT_SECRET`, and optionally `BRAVE_SEARCH_API_KEY` in `.env`.
6. Start MongoDB locally if using the local URI.
7. Run: `npm run dev`

API: http://localhost:5000/api/health. Vite proxies /api requests to this port.

## Integrations and honest states

- Brave Search is used when `BRAVE_SEARCH_API_KEY` is configured. Without it, the investigation still creates a real case and report but clearly states that source discovery is not configured.
- Automated AI assessment is intentionally not enabled in this milestone. The report will not invent findings or treat search snippets as proof.
- Google OAuth, file storage, specialist recall/GS1 connectors, and a durable external worker queue are not configured.
- The initial worker runs in the API process. Use a durable queue (e.g. Redis/BullMQ) before horizontal scaling or production deployment.

## API

- `GET /api/health`
- `POST /api/auth/sign-up`, `POST /api/auth/sign-in`, `POST /api/auth/sign-out`, `GET /api/auth/me`
- `POST /api/investigations`
- `GET /api/investigations`, `GET /api/investigations/:id`
- `GET /api/investigations/:id/status`, `GET /api/investigations/:id/evidence`, `GET /api/investigations/:id/report`
- `POST /api/investigations/:id/analyze`, `POST /api/investigations/:id/feedback`

Guest investigations are accessible through their unguessable case ID. Signed-in investigations are owner-checked. A future release should add guest-case claiming and durable worker jobs.

## Security notes

The URL intake and fetcher reject local/private network targets, credentials in URLs, unusual ports and unsafe redirect destinations. Keep secrets out of Git. Automated extraction is size/time limited and does not execute page scripts. Continue security testing before public deployment.
