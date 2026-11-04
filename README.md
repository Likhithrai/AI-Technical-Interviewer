# AI Technical Interviewer

A React application and Express/MongoDB API for practicing technical interviews, saving answers, receiving an evaluation, reviewing session statistics, and downloading PDF reports.

## Features

- Candidate registration, login, logout, and rotating refresh-token cookies.
- Protected dashboard, interview creation, question selection, answer saving, statistics, and history with saved-result details.
- Monaco-based code editor with JavaScript, Python, Java, and C++ options.
- Browser microphone recording with optional OpenAI Whisper transcription.
- Gemini-based semantic interview evaluation with question-type rubrics, per-criterion scores, correct/missing concepts, technical errors, and targeted feedback. If Gemini is not configured or unavailable, completion returns an explicit error and remains retryable; the server does not invent an evaluation or score.
- Evaluation results include a 0–100 score, a 100-point maximum, correctness classification, technical-accuracy indicator, saved candidate answer, and feedback by question. Criterion scores are combined using their rubric weights; the overall score is the mean of evaluated question percentages. Completion is saved only when every question has a validated evaluation.
- The result page shows candidate/interview/date details, submitted answers, per-question and correctness-distribution visualizations, and topic performance when question categories exist. Visualizations use existing CSS/design components; no chart package is currently installed.
- PDF reports for sessions with a completed evaluation.
- Responsive layouts, loading states, and explicit error states.

## Technology

- Frontend: React 19, Vite 8, React Router, Tailwind CSS, Monaco Editor, Framer Motion.
- Backend: Node.js ES modules, Express 4, Mongoose/MongoDB, JWT, bcryptjs, Multer, PDFKit.
- Optional integrations: Google Gemini (evaluation), OpenAI Whisper (speech-to-text), and a Piston-compatible code execution API.

## Requirements

- Node.js 20.19+ or 22.12+.
- npm.
- MongoDB, local or hosted.
- Optional provider credentials described below.

## Setup

1. Install frontend and backend packages:

   ```powershell
   npm install
   npm --prefix server install
   ```

2. Copy the environment templates:

   ```powershell
   Copy-Item .env.example .env
   Copy-Item .\server\.env.example .\server\.env
   ```

   The root `.env` is frontend-only and contains `VITE_API_BASE_URL`. Backend configuration belongs in `server\.env`; never place backend secrets in `VITE_` variables because Vite exposes those values to the browser.

3. Configure `MONGO_URI`, `CORS_ORIGINS`, and two separate random token secrets in `server\.env`. `CORS_ORIGINS` is a comma-separated exact-origin allowlist. The server refuses to start in production unless it contains valid HTTPS origins, or when either token secret is missing, too short, or still a template value. Generate secrets locally (run twice; do not share the output):

   ```powershell
   node -e "console.log(require('node:crypto').randomBytes(48).toString('base64url'))"
   ```

4. Configure provider keys only when the corresponding feature is needed:

   - `GEMINI_API_KEY`: Required for interview evaluation. Without a usable provider, completion returns a provider error and the interview remains in progress for retry. The backend calls Gemini's REST API directly (no Gemini SDK dependency); `GEMINI_MODEL` optionally selects the model and defaults to `gemini-3.1-flash-lite`.
   - `OPENAI_API_KEY`: Enables Whisper transcription. Without it, transcription returns an explicit service-unavailable error; it does not invent a transcript.
   - `CODE_EXECUTION_API_URL`: Must be explicitly set to a compatible isolated Piston API endpoint. It is intentionally blank in the example; with no configured endpoint the API fails closed without making a network request. There is no local execution fallback. `JUDGE0_API_KEY` is only used as an optional `X-RapidAPI-Key` header for compatible endpoints.

   Do not add credentials to frontend variables. The browser uses HTTP-only auth cookies.

The correctness badge is derived from the validated score: 80–100 with no listed technical errors is “correct”; 35–79, or a score of 80+ with technical errors, is “partially correct”; below 35 is “incorrect”. Empty candidate answers are still sent for explicit evaluation. A malformed or incomplete provider response fails the whole completion rather than silently treating missing question results as zero.

## Start the application

Start MongoDB first. In one terminal, start the backend from the `server` directory:

```powershell
Set-Location .\server
npm run dev
```

In another terminal, from the project root, start the frontend:

```powershell
npm run dev
```

The default URLs are `http://localhost:5000` for the API and `http://localhost:5173` for Vite. Process liveness is at `http://localhost:5000/health`, MongoDB readiness is at `/ready`, and the versioned compatibility health check remains at `/api/v1/health`. To use another API URL, set `VITE_API_BASE_URL` in the root `.env` file and add the exact frontend origin to `CORS_ORIGINS`.

The backend root URL, `http://localhost:5000/`, returns a small JSON status response; unknown paths continue to return HTTP 404.

Production frontend build and local preview:

```powershell
npm run build
npm run preview
```

## Docker

Docker Engine and the Docker Compose plugin are required. Compose reads interpolation values from the shell or an ignored root `.env`; credentials are passed to containers as environment variables and are not baked into either image. Do not commit the local `.env`.

In PowerShell, create local-only values and start the stack:

```powershell
$env:NODE_ENV = 'development'
$env:CORS_ORIGINS = 'http://localhost:5173'
$env:MONGO_ROOT_USERNAME = 'interviewer'
$env:MONGO_ROOT_PASSWORD = [guid]::NewGuid().ToString('N') + [guid]::NewGuid().ToString('N')
$env:MONGO_URI = "mongodb://$($env:MONGO_ROOT_USERNAME):$($env:MONGO_ROOT_PASSWORD)@mongodb:27017/ai_interviewer?authSource=admin"
$env:ACCESS_TOKEN_SECRET = node -e "process.stdout.write(require('node:crypto').randomBytes(48).toString('base64url'))"
$env:REFRESH_TOKEN_SECRET = node -e "process.stdout.write(require('node:crypto').randomBytes(48).toString('base64url'))"
docker compose up --build
```

Set `GEMINI_API_KEY` in the shell to enable evaluation; `OPENAI_API_KEY` and `CODE_EXECUTION_API_URL` are optional. The client is served by Nginx at `http://localhost:5173`, the API at `http://localhost:5000`, and MongoDB persists in the named `mongodb_data` volume without a published host port. Stop with `docker compose down`; `docker compose down -v` also deletes the database volume.

For deployment, set `NODE_ENV=production` and `CORS_ORIGINS` to the exact HTTPS frontend origins. Terminate TLS at a trusted reverse proxy and use a production MongoDB URI, strong secrets, backups, monitoring, and provider credentials from the deployment environment.

## Testing

Use a separate, disposable MongoDB database for tests; do not point test commands at a database containing real user data. The tests create synthetic records and should be run only against a test database.

Backend worker, refresh-token, interview concurrency, and semantic-evaluator regressions:

```powershell
$env:TEST_MONGO_URI = "mongodb://127.0.0.1:27017/ai_interviewer_test"
$env:ACCESS_TOKEN_SECRET = "test-only-access-secret-for-local-tests-2026"
$env:REFRESH_TOKEN_SECRET = "test-only-refresh-secret-for-local-tests-2026"
$env:GEMINI_API_KEY = ""
$env:OPENAI_API_KEY = ""
npm run test:server
```

The default server suite skips the live Gemini case. To make one real evaluation request and validate its normalized response schema:

```powershell
$env:RUN_LIVE_GEMINI = '1'
npm --prefix server run test:gemini:live
Remove-Item Env:RUN_LIVE_GEMINI
```

This consumes Gemini quota and may incur provider charges. The test does not print the API key or candidate answer.

Playwright end-to-end testing uses the local MongoDB service and launches isolated API/client ports. It runs with `NODE_ENV=test`, a dedicated database ending in `_e2e` or `_test`, ephemeral JWT secrets, and server-side Gemini/Whisper mocks guarded by `E2E_TEST_MODE=1`; the server refuses that mode outside tests and in production. Install the browser once with `npx playwright install chromium`, then run:

```powershell
npm run test:e2e
```

CI provisions MongoDB and installs Chromium before running this flow. E2E evaluation output comes from a test-only provider fixture and is not evidence of live score quality.

`server/test_data/semantic_evaluation_benchmark.json` contains 24 provisional responses across coding, database concepts, and SQL, with score ranges and rationales. The expected ranges are **not human-reviewed**. The mocked regression verifies that benchmark answers reach the provider request and that rubric/scoring/error handling works; all mocked answers receive the same score, so it does not measure semantic ranking or accuracy. A real-provider run and human review are still required.

The integration scripts call a backend already listening on port 5000. Start that server against a separate disposable test database, with real provider keys unset unless testing the external integration intentionally; then run:

```powershell
npm run test:integration
```

The full-platform test accepts explicit provider-unavailable responses for Gemini, the code runner, or transcription; passing the local API flow does not imply those external services were available. Module 6 uses deterministic completed-session fixtures to test dashboard/history/PDF routes without fabricating a production evaluation. Module 5 distinguishes provider-blocked execution from real code execution.

An isolated browser smoke test with a synthetic account verified registration, dashboard, interview creation/progression, text answer persistence, Monaco JavaScript input, explicit missing-runner error, Gemini error/retry, logout, and protected-route redirect. It did not verify successful AI results or report download-to-disk. Vite reported approximately 3,449 repeated `ResizeObserver loop completed with undelivered notifications` errors during the run; the app remained usable, but the cause is unresolved.

The current result page was also browser-checked using a deterministic synthetic completed-interview record in an isolated test database. Candidate/interview metadata, answers, scores, correctness distribution, and topic/question charts rendered. This was a UI fixture, not a live Gemini evaluation; the fixture was removed after the check.

Gemini evaluation has been verified against the live API using the opt-in schema test. OpenAI transcription and a configured external code runner still require their own provider credentials and staging verification. Browser microphone permissions/transcription and successful external code execution remain deployment-specific checks. See [audit_report.md](./audit_report.md) and [PROJECT_COMPLETION_CHECKLIST.md](./PROJECT_COMPLETION_CHECKLIST.md) for additional evidence and limitations.

Frontend checks:

```powershell
npm run build
npm run lint
```

Check dependency advisories in both package trees:

```powershell
npm audit
npm --prefix server audit
```

## Security and deployment notes

- Refresh tokens are rotated, stored in the database, and issued only as HTTP-only cookies. Logout invalidates the current access-token version and refresh token.
- Interview routes scope records to the authenticated user. Question seeding is restricted to an authenticated admin.
- Code is sent to the configured external execution provider with time and input-size limits. This application does not provide an isolated local sandbox; do not enable execution until a trusted, isolated provider is configured.
- Audio uploads are size-limited, restricted to audio MIME types, and deleted after the transcription attempt.
- Set production CORS origins, HTTPS, strong unique secrets, MongoDB access controls, backups, billing alerts, data retention and consent policies, and provider-side execution limits before deployment.
- In production, set `NODE_ENV=production`, `MONGO_URI`, `CORS_ORIGINS` to comma-separated exact HTTPS frontend origins (without paths or trailing slashes), and distinct strong `ACCESS_TOKEN_SECRET` and `REFRESH_TOKEN_SECRET` values. Startup rejects missing MongoDB configuration or invalid/non-HTTPS origins. Production cookies are marked `Secure`; terminate TLS at the app or trusted reverse proxy and forward HTTPS traffic safely.
- Development localhost origins are allowed only outside production. Production CORS allows only the configured origin; do not use `*` with credentialed cookies.
- The sibling `backend/` directory is a separate legacy scaffold and is not used by the root frontend or the active `server/` package. It remains in place pending owner approval.

## Staging external integration verification

Provider credentials belong only in `server/.env` or the secret manager used by the staging backend. Do not put them in the root frontend `.env`, a `VITE_` variable, source control, or browser requests. Use a disposable staging MongoDB database and staging-only provider credentials.

To test real Gemini evaluation, OpenAI transcription, or the configured external code runner:

1. Configure `GEMINI_API_KEY`, `OPENAI_API_KEY`, and/or `CODE_EXECUTION_API_URL` (plus `JUDGE0_API_KEY` only when required by that provider) in the backend staging environment.
2. Verify provider account permissions, quotas, model/runtime support, network egress, and usage pricing with the provider. The app does not automatically retry provider requests.
3. Start the backend and frontend using the commands above, then exercise the matching interview feature. Check backend responses and logs for success, explicit provider errors, and timeouts; ensure no credential appears in browser requests or logs.
4. Test intentionally invalid credentials, unavailable endpoints, and rate-limit responses only with approved staging credentials. These calls may count against provider quotas or incur charges; do not run them without approval.

Without staging credentials, the integration status remains **BLOCKED**. Local test scripts verify missing-configuration behavior and expected provider-unavailable responses; they do not prove that external providers are operational. Interview evaluation does not have a fallback score; code execution also has no local fallback. The prior default-runner request timed out and is not evidence that the runner works.

## Production deployment checklist

- [ ] Rotate any key that was ever shared or committed; configure production-only secrets and HTTPS frontend origins, and confirm secure cookies through TLS termination.
- [ ] Configure a production MongoDB URI with least-privilege access, TLS, tested backups, restore procedures, and monitoring.
- [ ] Configure and test each intended provider in staging; review execution isolation, quotas, limits, and cost exposure.
- [ ] Configure provider billing alerts and approve a data retention and user-consent policy for candidate answers, transcripts, and reports.
- [ ] Build the frontend with the correct `VITE_API_BASE_URL`; deploy the backend and frontend behind their intended HTTPS origins.
- [ ] Run `npm run build`, `npm run lint`, `npm run test:server`, `npm run test:integration`, `npm audit`, and `npm --prefix server audit` against isolated test infrastructure before release.
- [ ] Verify login/refresh/logout, ownership boundaries, reports, upload cleanup, provider timeouts, CORS rejection, and operational monitoring in staging.
- [ ] Do not deploy publicly or point test commands at production data without explicit approval.
