# REALITY CHECK backend

## Setup (PowerShell)
1. Install Node.js 20+ and MongoDB Community Server or Atlas.
2. `cd backend`, then `npm install`.
3. `Copy-Item .env.example .env` and set a long random JWT_SECRET and MONGODB_URI.
4. Start MongoDB, then run `npm run dev`.
5. Check http://localhost:5000/api/health.

The Vite frontend already proxies /api to port 5000. Configure BRAVE_SEARCH_API_KEY only when ready to enable search. This foundation persists real investigation records and exposes auth/status/report/evidence endpoints. The evidence discovery and AI assessment worker are not yet implemented; the API must not be described as completing a real verification. Never commit .env.
