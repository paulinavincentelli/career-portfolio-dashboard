# Hybrid AI Setup — Ask MØLLY (Ollama + Cloudflare Workers AI)

This document covers the optional Cloudflare deployment for the **Ask MØLLY** AI assistant.

## Architecture

| Environment | Provider | Model | Cost |
|-------------|----------|-------|------|
| Local development | Ollama (OpenAI-compatible `/v1/chat/completions`) | `llama3.2` (configurable) | Free |
| Production / fallback | Cloudflare Workers AI | `@cf/google/gemma-4-26b-a4b-it` | Free tier (10k Neurons/day) |

The same Cloudflare Pages Function (`functions/api/chat.js`) runs everywhere. It tries Ollama first; if Ollama is unreachable (which it will be when deployed to Cloudflare's edge), it falls back to Cloudflare Workers AI automatically. Both providers stream identical Server-Sent Events (SSE) to the frontend.

## Files

- `wrangler.toml` — Cloudflare project config with `[ai]` binding and Ollama defaults
- `functions/api/chat.js` — Pages Function handling `POST /api/chat` with SSE streaming
- `.env.example` — Example environment variables

## Option 1: Local development with Ollama only

1. Install [Ollama](https://ollama.com) and pull a model:

   ```bash
   ollama serve
   ollama pull llama3.2
   ```

2. Start the Python dashboard (existing):

   ```bash
   python3 server.py
   ```

   The dashboard's **AI** view already talks to Ollama via `/api/ai` — no changes needed for local-only use.

## Option 2: Cloudflare Pages (hybrid, recommended for 24/7 uptime)

This deploys the chat function to Cloudflare Pages. It works whether or not your local Ollama is running.

### Prerequisites

- A [Cloudflare](https://cloudflare.com) account
- [Wrangler CLI](https://developers.cloudflare.com/workers/wrangler/install-and-update/) installed

### Deploy

1. Copy the example env file:

   ```bash
   cp .env.example .env
   ```

   (Edit `.env` only if you want to override the Ollama URL/model.)

2. Deploy to Cloudflare Pages:

   ```bash
   npx wrangler pages deploy . --project-name=career-portfolio --compatibility-date=2026-12-08
   ```

   The `[ai]` binding in `wrangler.toml` makes `env.AI` available inside the function — no API tokens needed.

3. The chat endpoint is live at:

   ```
   https://career-portfolio.pages.dev/api/chat
   ```

### Local dev with Wrangler

To test the function locally (simulating the Cloudflare edge):

```bash
npx wrangler pages dev .
```

The function will try Ollama at `http://localhost:11434` first. If Ollama isn't running, it falls back to Cloudflare Workers AI (requires a logged-in Wrangler session with AI access).

## Frontend

The dashboard frontend calls `POST /api/chat` and consumes a normalized SSE stream:

```
data: {"choices":[{"delta":{"content":"Hello"},"index":0}]}
data: [DONE]
```

Update `dist/app.js` / `dist/dashboard.js` `askLocalAi()` to fetch `/api/chat` and parse the SSE lines (see `sendAiPrompt()` for the integration pattern).

## Privacy note

- **Ollama**: everything stays on your Mac — no data leaves the machine.
- **Cloudflare Workers AI**: prompts and portfolio context are sent to Cloudflare's inference API. The free tier includes 10,000 Neurons/day. Review Cloudflare's privacy policy for details.
