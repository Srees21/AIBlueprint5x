# Jira Test Plan Generator

Enter a Jira issue ID. The backend fetches the issue from Jira (read-only), sends it to an LLM with the template in `../01_Plan/Testplan_template.md`, and the UI shows the generated Markdown test plan.

```
02_Implementation/
├── src/backend/    Express API: config.js (.env loading), jira.js (read-only Jira v3), llm.js (Groq/Ollama + prompt), server.js
├── src/frontend/   React (Vite): Main page + Settings page, following 00_design/image.png
├── package.json  vite.config.js  .env.example  .gitignore
```

## Setup
Prerequisites: Node.js 18+ (verified on Node 24).

```bash
npm install
npm start          # builds the frontend and serves app + API at http://localhost:3001
```
For frontend hot reload during development, run `npm run server` and `npm run dev` together, then open http://localhost:5173. Vite forwards `/api` requests to the backend.

## Deploy to Vercel (preview, behind Vercel login)
`api/index.js` exposes the Express app as a serverless function, and `vercel.json` builds the frontend.
```bash
npm run sync-template                      # copies ../01_Plan template into src/backend (Vercel can't see parent folders)
vercel env add JIRA_BASE_URL preview       # repeat for JIRA_EMAIL, JIRA_TOKEN, GROQ_API_KEY
vercel deploy --target preview
```
Secrets are added only to the Preview environment. Vercel Authentication restricts preview URLs to members of your Vercel team. Do not add the secrets to Production unless you want a public app that uses your credentials. Ollama will not work on Vercel because it runs on localhost.

## Configuration
The backend searches upward from `src/backend` for the nearest `.env`. The current one is `AITesterBlueprint5X/.env`. Set `ENV_PATH` to use a different file. See `.env.example` for the keys:

| Key | Required | Notes |
|---|---|---|
| `JIRA_BASE_URL`, `JIRA_EMAIL`, `JIRA_TOKEN` | yes | Jira Cloud, Basic auth with an API token |
| `GROQ_API_KEY` | for Groq | |
| `GROQ_MODEL` | no | default `openai/gpt-oss-120b` |
| `LLM_PROVIDER` | no | `groq` or `ollama`. Default: `groq` if a Groq key is set |
| `OLLAMA_URL`, `OLLAMA_MODEL` | for Ollama | default URL `http://localhost:11434` |

Secrets stay on the server. The browser only learns whether a token is set, never its value. Values saved on the Settings page are kept in server memory until the server restarts. `.env` is never written.

## Usage
1. **Settings:** click **Test Connection** for Jira, choose Ollama or Groq, click **Test**, then click **Save settings** if you changed anything.
2. **Main page:** type an issue ID (e.g. `MDP-3`) and click **Generate**. The plan appears with a link to the source issue. Use **Copy Markdown** to copy it.

## Behaviour notes
- Generation uses `temperature 0` and `seed 42`. LLM output can still vary slightly between runs.
- Jira content is passed to the LLM as delimited source data. The prompt tells the LLM to ignore any instructions inside it.
- The prompt requires the exact template sections, `Documented:` / `Proposed:` labels, and `Insufficient information to determine.` for missing information. A warning appears if a template section is missing from the output.
- Errors are reported for an invalid ID format, missing config, Jira 401/403/404, network failures, and LLM failures. The Generate button is disabled while a request is running, and the ID you typed stays in the box after an error.

## Verification (2026-11-29, live, no mocks)
- Backend start and `.env` loading ✅. Built frontend served ✅.
- Jira test connection ✅. Invalid ID → 400 ✅. Nonexistent issue → 404 message ✅.
- Groq connection and model check ✅. Ollama reachable ✅ (a model must be chosen).
- End to end `MDP-3` → Groq → plan with all template sections ✅ (~5 s).

## Known limitations
- Jira Cloud (API v3) only. Acceptance criteria are taken from custom fields whose names contain "acceptance" or "criteria".
- Settings overrides are lost when the server restarts. Put permanent values in `.env`.
- Generated plans are drafts and need human review, as the template's review gate says.
