# Reality Check API

## Local setup
1. Install Node.js 20+, MongoDB Community Server, and Ollama.
2. From `backend/`, run `npm install`.
3. Copy `.env.example` to `.env`; set a random JWT secret (32+ characters) and your MongoDB URI.
4. Start MongoDB and Ollama. In another terminal run `ollama pull llama3.2:3b`.
5. Run `npm run dev` and check `http://localhost:5000/api/health`.
6. Start the frontend with `cd ../frontend && npm install && npm run dev`.

## Investigation pipeline
- Discovers candidate pages using DuckDuckGo's public HTML results page (no paid search API key).
- Fetches readable public HTML/text pages, records unavailable sources, and blocks obvious private/local destinations and unsafe redirects.
- Extracts review text from JSON-LD and supported platform-specific HTML containers (Amazon, Flipkart, Reddit, Trustpilot, MouthShut and YouTube) when those pages expose the content.
- Can optionally use a Chromium browser fallback for pages that return almost no readable server-rendered content. The fallback is disabled by default; set `ENABLE_BROWSER_RENDERING=true` and configure `BROWSER_EXECUTABLE_PATH`. The included Dockerfile installs Chromium at `/usr/bin/chromium`.
- Sends retrieved page excerpts to the configured Ollama model. Ollama is required; there is no fake or paid-API fallback.
- Persists source records, findings, unknowns, limitations, job state and report versions in MongoDB.

Search engines and websites may rate-limit automated requests, block bots, render content with JavaScript, or change markup. Some pages will not be retrievable. A source record marked unavailable is not evidence for or against a product. This tool cannot physically authenticate products, inspect images, verify a seller's identity, or guarantee product safety.

## Live smoke test
With MongoDB, Ollama and the API running, use an existing test account and run this from `backend/`:

```powershell
$env:SMOKE_EMAIL="your-test-account@example.com"
$env:SMOKE_PASSWORD="your-test-account-password"
# Optional: test a real listing URL instead of the default product details input
$env:SMOKE_PRODUCT_URL="https://example.com/product-page"
npm run smoke
```

The script signs in, submits one investigation, waits up to 12 minutes, and verifies that a report and evidence response are available. It creates a persistent investigation in that account's history; use a dedicated test account. It does not delete user data.

## Configuration
See `.env.example`. `OLLAMA_URL` must be reachable from the backend process. `OLLAMA_MODEL` defaults to `llama3.2:3b`; pull the exact model before starting an investigation. `MAX_SOURCES` defaults to 8.

Browser rendering is best-effort: bot challenges, login walls and platform restrictions can still prevent extraction. The browser route checks public URLs and blocks private/local destinations; image, media and font requests are skipped to reduce bandwidth.

Never commit `.env`, credentials, database dumps or private user data.
