# BriefReady

BriefReady turns incomplete client project requests into a clear, reviewable brief before work begins. Paste a message from email or chat, and the app separates what is explicitly confirmed, what is unclear or conflicting, and what has not been specified yet. Every confirmed and unclear item must cite an exact quote from the original text.

## Tech Stack

- Frontend: React 18, Vite, Tailwind CSS, lucide-react
- Backend: Python, FastAPI, Pydantic v2, httpx
- AI Integration: Configurable OpenAI-compatible JSON endpoint or Google Gemini API
- Tests: pytest and FastAPI TestClient

## Project Structure

```text
briefready/
  backend/
    app/
      main.py          FastAPI app, CORS, rate limit, /health and /analyze routes
      config.py        Environment variable loading and limits
      schemas.py       Strict Pydantic request and response models
      prompts.py       Analysis prompt, untrusted input framing, repair prompt
      validators.py    Input limits, JSON parsing, evidence substring checks
      ai_service.py    Model provider calls, retry-once repair, error mapping
    tests/
      test_api.py      Unit and API contract tests
    requirements.txt
    .env.example
  frontend/
    src/
      components/      UI components for input, evidence cards, brief, checklist, questions
      services/
        api.js         Backend API client
      utils/
        formatters.js  Clipboard copy, export formatters, sample requests
      App.jsx          Main state and view orchestration
      main.jsx         React entry point
      index.css        Tailwind styles and base theme rules
    scripts/
      dev.mjs          Starts FastAPI backend automatically alongside Vite
    index.html
    package.json
    vite.config.js
    tailwind.config.js
    postcss.config.js
    .env.example
```

## Local Setup

### 1. Backend

Open a terminal inside `backend/`:

```bash
python -m venv .venv
```

Activate the virtual environment:

- Windows PowerShell: `.venv\Scripts\Activate.ps1`
- macOS / Linux: `source .venv/bin/activate`

Install dependencies:

```bash
pip install -r requirements.txt
```

Copy `.env.example` to `.env` and add your model API key:

```env
LLM_PROVIDER=openai_compatible
LLM_API_KEY=your_actual_api_key
LLM_MODEL=gpt-4o-mini
LLM_BASE_URL=https://api.openai.com/v1
FRONTEND_ORIGIN=http://localhost:5173
```

To use Google Gemini directly instead of an OpenAI-compatible endpoint:

```env
LLM_PROVIDER=gemini
LLM_API_KEY=your_gemini_api_key
LLM_MODEL=gemini-2.0-flash
LLM_BASE_URL=https://generativelanguage.googleapis.com/v1beta
FRONTEND_ORIGIN=http://localhost:5173
```

Start the API server:

```bash
uvicorn app.main:app --reload --port 8000
```

Health check: `http://localhost:8000/health`  
Interactive API docs: `http://localhost:8000/docs`

### 2. Frontend

Open a second terminal inside `frontend/`:

```bash
npm install
```

Copy `.env.example` to `.env`:

```env
VITE_API_BASE_URL=http://localhost:8000
```

Start both the frontend and backend with one command:

```bash
npm run dev
```

This automatically launches the FastAPI backend on `http://localhost:8000` (or reuses it if it is already running) and Vite on `http://localhost:5173`, and stops both when you press `Ctrl+C`.

If you want to run Vite by itself without starting the backend, use:

```bash
npm run dev:frontend
```

Open `http://localhost:5173` in your browser.

## API Endpoints

### `GET /health`

Returns:

```json
{
  "status": "ok",
  "service": "briefready-api"
}
```

### `POST /analyze`

Request body:

```json
{
  "project_request": "Build a modern website quickly for my restaurant."
}
```

Response status codes:

- `200 OK` — Analysis completed and passed schema and evidence validation.
- `400 Bad Request` — Request text is empty or whitespace-only.
- `413 Payload Too Large` — Request text exceeds `MAX_REQUEST_CHARS` (default `12000`).
- `422 Unprocessable Entity` — Request body does not match the input schema.
- `429 Too Many Requests` — Rate limit reached (local or upstream provider).
- `502 Bad Gateway` — Model returned malformed JSON or unverified evidence after retry.
- `503 Service Unavailable` — `LLM_API_KEY` is missing or the provider is unavailable.
- `504 Gateway Timeout` — Upstream model request exceeded `LLM_TIMEOUT_SECONDS`.

## Key Safeguards

- Strict schema validation: `ConfirmedRequirement` and `UnclearRequirement` are separate Pydantic models enforcing status values independently.
- Evidence verification: Every quote returned for Confirmed, Unclear, and Vague term entries is checked against the original text after conservative whitespace normalisation. Synthetic ellipses are rejected unless literally present in the input.
- Missing item discipline: Missing decisions must have `evidence: null`.
- Checklist integrity: Deliverables cannot be populated when no confirmed requirements exist.
- Single repair retry: If the model returns malformed JSON or fails validation once, the backend retries once with specific validation feedback. If it still fails, the API returns a controlled `502` error instead of inventing a fallback analysis.
- Prompt injection handling: Client text is wrapped inside `<client_request>` tags and explicitly marked as untrusted data.
- Privacy: Full client messages are not logged by default, and no database or account system is used.

## Running Tests

From `backend/`:

```bash
pytest -v
```

Frontend production build check from `frontend/`:

```bash
npm run build
```

## Deployment

- Backend (Render or equivalent): deploy `backend/` with start command `uvicorn app.main:app --host 0.0.0.0 --port $PORT`. Set `LLM_PROVIDER`, `LLM_API_KEY`, `LLM_MODEL`, `LLM_BASE_URL`, and `FRONTEND_ORIGIN` as environment variables.
- Frontend (Vercel or equivalent): deploy `frontend/` with build command `npm run build`, output directory `dist`, and `VITE_API_BASE_URL` pointing to the deployed backend URL.
- Never put `LLM_API_KEY` in any `VITE_` environment variable.
