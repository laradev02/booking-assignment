# Frontend Assignment — B.I.D. GRUPA d.o.o.

## Repo layout

```
frontend-assignment/
├── booking app/          Next.js 15 app (Part 2)
├── playwright/
│   └── tests/            E2E specs (6 files / 21 tests)
├── theoretical/
│   ├── section-a-figma-to-code.md
│   ├── section-b-playwright-ai-workflow.md
│   └── screenshots/      Workflow screenshots for both docs
├── playwright.config.ts  E2E config (workspace root)
├── package.json          E2E deps (Playwright only)
├── .mcp.json             Figma MCP server (Claude Code)
└── AI_USAGE.md           AI usage declaration
```

The root `package.json` / `node_modules` are for Playwright only. The Next.js
app has its own `package.json` and `node_modules` inside `booking app/`.

---

## Running the app

```bash
cd "booking app"
npm install         # first time only
npm run dev         # http://localhost:3000
```

The app proxies the booking API through a Next.js rewrite — no CORS config
needed, and the upstream URL never reaches the browser.

---

## Running the E2E suite

From the **workspace root** (`frontend-assignment/`):

```bash
npm install                              # installs Playwright (first time only)
npx playwright install chromium          # installs browser (first time only)

npm run test:e2e                         # all 6 specs / 21 tests
npm run test:e2e:headed                  # headed (watch the browser)
npm run test:e2e:ui                      # Playwright UI mode

npx playwright test guest-stepper        # single spec
npx playwright test --repeat-each=5 guest-stepper   # flake check
npx playwright test --list               # list all tests (compile check)
```

`playwright.config.ts` auto-starts `npm run dev` via `webServer`, so no
separate server step is needed.

---

## Theoretical

- **Section A** — [`theoretical/section-a-figma-to-code.md`](theoretical/section-a-figma-to-code.md)  
  Three Figma-to-code approaches evaluated against the actual stack, with a
  hands-on demonstration using the Figma Dev Mode MCP.

- **Section B** — [`theoretical/section-b-playwright-ai-workflow.md`](theoretical/section-b-playwright-ai-workflow.md)  
  AI-augmented Playwright workflow, applied to the booking app E2E suite.

- **AI usage** — [`AI_USAGE.md`](AI_USAGE.md)  
  Full declaration of what AI did and didn't do in this assignment.
