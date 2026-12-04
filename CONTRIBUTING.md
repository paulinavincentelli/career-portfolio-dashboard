# Contributing to Career Portfolio Dashboard (CPD)

Thanks for helping improve CPD! Bug reports, ideas and pull requests are all welcome.

## Ways to contribute

- **Report a bug:** open an issue with what you did, what you expected, what happened, and your OS and browser.
- **Suggest a feature:** open an issue describing the problem it solves before writing a lot of code, so we can agree on the approach.
- **Send a fix or feature:** fork the repo, make your change on a branch, and open a pull request.

## Keep personal data out

CPD holds people's career history. **Never include real portfolios, résumés, backups, or contact details** in issues, screenshots, test files, or pull requests. Use the Demo data or made-up examples instead (`example.com` emails, 555-01xx phone numbers).

## Run it locally

Requires Python 3.10+ (standard library only) and, for tests, Node.js 18+.

```bash
python3 server.py                     # http://127.0.0.1:58325
CPD_PORT=58326 python3 server.py      # optional: run on another port
```

Use a throwaway data folder while developing so your own portfolio isn't touched:

```bash
CPD_PORTFOLIO_DIR=/tmp/cpd-dev python3 server.py
```

## Make changes

- Front-end source lives in `dist/` (`app.js`, `search.js`, `ats.js`, `cover-letters.js`, `resume-*.js`, `style.css`). Demo data is in `dist/seed.js`.
- After editing JavaScript, rebuild the bundle the server loads:

  ```bash
  python3 build-local.py
  ```

  Commit the updated `dist/dashboard.js` and `dist/startup.js`. Don't commit the generated `Career-Portfolio-Dashboard.html` (it is git-ignored).
- Keep the app local-first: no new network calls, trackers, or third-party services without discussing it in an issue first.
- Keep changes focused and match the existing style.

## Run the tests

```bash
for f in tests/*.cjs; do node "$f"; done
PYTHONPATH=. python3 tests/portfolio-store.py
PYTHONPATH=. python3 tests/native-job-posting.py
```

Add or update tests for behavior you change. Please make sure all tests pass before opening a pull request.

## Pull requests

- Describe what changed and why, and link the related issue.
- Include a screenshot for visual changes (using Demo data).
- By contributing, you agree your contributions are licensed under the project's [MIT License](LICENSE).
