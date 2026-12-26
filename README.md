# Career Portfolio Dashboard (CPD)

A local-first workspace for your career: keep every role, achievement and skill in one place, then build tailored résumés and cover letters from it.

- **Start a New Portfolio**: upload an old résumé (PDF, DOCX or TXT) to pre-fill your roles, achievements, skills and profile, or start from scratch. The résumé is read locally in your browser and you review the results before anything is saved.
- **Experience, Achievements, Roles, Skills**: one library of everything you've done, with metrics and sources
- **Résumé builder and Saved résumés**: pick the roles, achievements and skills for each target job; export or upload résumés
- **ATS readability score**: checks how well a résumé document can be parsed (see [docs/ats-readability.md](docs/ats-readability.md))
- **Cover letters**: drafts tied to a saved résumé and job
- **Saved jobs**: keep postings and notes together; supported job boards can be imported by URL
- **Optional AI help**: live job search, job matching and achievement rewrites (XYZ format) when you connect an OpenAI API key
- **Local AI assistant**: send any prompt from the **AI** view to an [Ollama](https://ollama.com) model running on this Mac — no API key, nothing leaves the computer

Every section starts blank, so you begin with a clean slate. **Demo** in the sidebar opens a demo version of the whole dashboard, filled in with a sample profile built from public information about Elon Musk (not affiliated with or endorsed by him; the cover letter and saved jobs are fictional templates), at `http://127.0.0.1:58325/?demo`. In demo mode a banner at the top lets you exit, and nothing you change is saved. The demo data lives in `dist/seed.js`.

## Privacy

Your portfolio is stored on your own computer, outside the project folder:

- macOS: `~/Library/Application Support/Career Portfolio Dashboard/` (override with `CPD_PORTFOLIO_DIR`)

The server only listens on `127.0.0.1`. Nothing leaves your machine unless you set `OPENAI_API_KEY`, and then only the text needed for the AI feature you use is sent to the OpenAI API (with `store: false`). The Ollama assistant sends your prompt to the Ollama server on this same Mac, so that text never leaves the machine either.

## Quick start

Requires Python 3.10+ (standard library only; no packages to install).

```bash
python3 server.py
```

Open <http://127.0.0.1:58325>. Set `CPD_PORT` to use a different port (the macOS app and installer expect the default).

UX redesign build: <http://127.0.0.1:58400> (run with `CPD_PORT=58400 python3 server.py`).

To enable the AI features:

```bash
OPENAI_API_KEY=sk-... python3 server.py        # optional: OPENAI_MODEL=<model>
```

## Local AI assistant (Ollama)

The **AI** view in the dashboard sends a prompt to the Ollama server running on this Mac and shows the reply on the page. Start Ollama first, then the dashboard:

```bash
ollama serve                              # Ollama listens on 127.0.0.1:11434
ollama pull llama3                        # install a model to answer with
python3 server.py                         # then open http://127.0.0.1:58325/#ai
```

The server picks the model for you: it reads `/api/tags`, keeps only the models that can chat (`completion` capability), prefers plain text models over vision models, and falls back to the next model if one will not load. Embedding models are never used.

```bash
CPD_OLLAMA_MODEL=llama3.2 python3 server.py   # optional: use one exact model
CPD_OLLAMA_URL=http://127.0.0.1:11434 python3 server.py   # optional: another Ollama address
CPD_OLLAMA_TIMEOUT=600 python3 server.py       # optional: seconds to wait for an answer
```

The dashboard reaches Ollama through `POST /api/ai` on the dashboard server, which forwards it to `POST /api/chat` with `stream: false` and returns `{"model": ..., "reply": ...}`. `GET /api/ollama` reports whether Ollama is reachable and which model will answer. Prompts are limited to 20,000 characters, and only the same local dashboard address may call the endpoint.

## macOS app and login service (optional)

Double-click `Install-CPD.command`. It builds a small Dock app (needs Xcode command-line tools), installs it to `~/Applications`, and adds a login service that keeps the dashboard running. See [macos/README.md](macos/README.md) for details and how to remove it.

## Single-file version

`python3 build-local.py` regenerates `dist/dashboard.js` and writes `Career-Portfolio-Dashboard.html`, a standalone copy of the UI with everything inlined.

## Tests

```bash
for f in tests/*.cjs; do node "$f"; done   # includes tests/resume-import.cjs
PYTHONPATH=. python3 tests/portfolio-store.py
PYTHONPATH=. python3 tests/native-job-posting.py
PYTHONPATH=. python3 tests/ollama-ai.py    # starts a fake Ollama and the real server
```

## Third-party code

`dist/vendor/` contains [PDF.js](https://github.com/mozilla/pdf.js) (Apache-2.0) and [mammoth.js](https://github.com/mwilliamson/mammoth.js) (BSD-2-Clause), used to read uploaded résumés in the browser. Their license notices are included.

## Contributing

Contributions are welcome! See [CONTRIBUTING.md](CONTRIBUTING.md) for how to run the project, run the tests, and open a pull request.

## License

MIT. See [LICENSE](LICENSE).
