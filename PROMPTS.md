# AI Prompts Log

The assignment allows any AI tooling. This project was built with:

- **Claude Code (Anthropic, Claude Opus)** for the backend, the frontend, the tests, CI, Docker and the documentation.
- **ChatGPT** for the design concept, the illustrations and the design brief.
- **ChatGPT Codex and OpenAI image generation** for later design and audio passes, while Claude Code's usage limit was reached.

The original prompts were written in Turkish. They are translated to English below. Each entry lists what I asked for and what came out of it, so it is clear which decisions were mine and what the AI produced. Where a step had no new prompt, it says so.

---

## 1. Kick-off

**Prompt (translated):**

> _(pasted the full assignment text)_
> This is the task. I want to work very systematically and do every requirement, including the optional ones. The design must never look like generic AI output. We don't have to start right away; let's plan first.

**Outcome:** The AI read the assignment and proposed a plan: a Go backend, a React + TypeScript frontend, then Docker, the README and this file.

## 2. Working rules

**Prompt (translated):**

> Let's build the whole backend and the calculator logic first, and decide the visual design at the very end. Docs must be in English and contain nothing unnecessary. Don't write code before I approve the plan. Work on separate branches, not on `main`, and merge through pull requests.

**Outcome:**

- Each part (backend, frontend, design, deliverables) got its own branch and pull request, with CI running on every pull request.
- The AI proposes before writing code.

## 3. Backend architecture

**Prompt (translated):**

> Use a layered architecture that is widely used and easy to understand: `cmd/server`, `router`, `handler`, `service`, `middleware`, `dto` and `config`. The architecture is very important. Every file should do one thing, and the names should be clear. Follow clean code, SOLID and software-engineering principles. The task also asks for unit tests. Keep the requirements in mind and check against them all the time.

**Outcome:**

- `cmd/server` holds `main.go`, `server.go` (HTTP server and graceful shutdown) and `wiring.go`, the only place the layers are connected.
- `internal/` holds `router`, `handler`, `service`, `middleware`, `dto`, `problem` (error format and codes), `response` (JSON writers) and `config`.
- Each file has one responsibility, and its test sits next to it.

## 4. Backend: calculator service

**Prompt:** No new prompt. This step implements section 3.

**Outcome:**

- The service knows nothing about HTTP. Operations are listed in a catalog with a name, symbol, arity and description.
- Exact decimal arithmetic uses `shopspring/decimal`, so `0.1 + 0.2 = 0.3`. Results are rounded to 34 significant digits.
- Operands and results are limited to the float64 range, so any JSON client can read them.
- Division by zero, the square root of a negative number and out-of-range results are explicit errors.
- Table-driven tests cover every file, and a fuzz test exercises the service.

## 5. Backend: HTTP API

**Prompt:** No new prompt. This step implements section 3.

**Outcome:**

- **Endpoints:**
  - `GET /api/v1/operations`
  - `POST /api/v1/operations/{name}` with `{"operands": [...]}`
  - `GET /healthz`
- **Errors:** RFC 9457 problem details with a stable `code`. Unknown paths and wrong methods also get JSON 404 and 405 responses.
- **Request decoding** is strict:
  - JSON content type only
  - no unknown fields
  - operands must be JSON numbers
  - bodies are capped at 4 KiB
- **Middleware:** request IDs, JSON access logs, panic recovery, security headers and opt-in CORS.
- **Specification:** an OpenAPI 3.1 file. A test fails if an operation or error code is missing from it.

## 6. Continuous integration

**Prompt:** No new prompt. The AI added CI with the backend, and I agreed.

**Outcome:** A GitHub Actions workflow runs on every pull request. It checks `gofmt` and `go vet`, runs the tests with the race detector, and does a short fuzz run.

## 7. Frontend structure

**Prompt (translated):**

> Let's build the skeleton first and keep the design separate, so it can change completely later. The file structure is very important. Keep components separate and use common best practices. Everything must match the project requirements, and every file should do one job.

**Outcome:**

- Vite, React 19 and strict TypeScript, with Vitest, Testing Library and MSW, and ESLint and Prettier. The Vite dev server proxies `/api` to the Go API, so no CORS is needed.
- The code is split into:
  - `api/`: HTTP client and errors
  - `calculator/`: pure logic, with no React
  - `hooks/`
  - `components/`: one folder per component, with its styles and tests
- Visuals live only in CSS Modules and design tokens.

## 8. Frontend: calculator logic and UI

**Prompt:** No new prompt. This step implements section 7.

**Outcome:**

- A pure reducer owns the state but never computes: every calculation goes to the API.
- Numbers stay text end to end, so the API's precision is never lost to JavaScript floats.
- Pocket-calculator behaviour: operators apply left to right, so `2 + 3 × 4 = 20`. `200 + 15 %` gives `30`, then `=` gives `230`.
- Errors become short messages. Network failures and timeouts are handled, and stale requests are cancelled.
- Keyboard support, accessible key names and a live result region.
- A frontend CI job runs format, lint, type-check, build and tests with coverage.

## 9. Design concept

**Prompt (translated):**

> We can completely change the visuals later, right? I'm going to work out the design with GPT.

**Outcome:**

- I found a design online that matched the look I wanted: a retro fantasy paperback style, with a cobalt sky, engraved clouds, scarlet poppies, a winding path and a medieval stone gate.
- I developed it into a concept with ChatGPT.
- ChatGPT then generated the illustrations: the reference image, the day and night landscapes, the walking mage frames and the carved limestone tablet frame.

## 10. Design pass: limestone tablet in a valley

**Prompt (design brief written with ChatGPT, condensed):**

> Restyle the existing calculator without changing its logic, API integration or keyboard behaviour. Make it a carved limestone tablet with cream, indigo and vermilion keys, a crisp pressed state and a visible focus ring. Add a small green crystal to the display that lights up on each result. Put the valley scene on the left on desktop and above the calculator on mobile. A mage walks along the path, and clouds drift in the sky. Default to an Auto theme from the local time (day 06:00–18:59), with manual Day and Night. One Pause motion control stops the scene, and reduced motion starts it still.

**Outcome:**

- **Assets:** the images were converted to WebP (1.4 MB in total instead of 15 MB), and the Alegreya fonts are self-hosted.
- **Tablet:** a nine-slice border image, so it scales with the content.
- **Scene and controls:** the scene, the crystal, the theme switcher and the Pause motion control were added.
- **Layout:** works on desktop and mobile.
- **Verification:** checked in the browser against the real backend; all tests still passed.

## 11. Clear-sky scene and keypad sound (Codex)

From this step on, the design and audio passes were made in ChatGPT Codex, because Claude Code's usage limit had been reached. Section 17 covers how Claude reviewed them afterwards.

**Prompt (translated):**

> Use the new clear-sky backgrounds and the transparent cloud artwork, keep the mage's route, and respect Pause Motion and reduced-motion preferences. Add a quiet, optional keypad sound without changing the calculation logic, API integration or keypad behaviour.

**Outcome:** clear-sky landscapes, two engraved clouds that drift at different speeds with a blue-gray tint at night, and an optional keypad sound.

## 12. Animated rosette (Codex)

**Prompt (translated):**

> Replace the green crystal in the display with a small brass rosette at the center of the carved flower above the calculator. Let it rotate slowly, then briefly grow, glow, and spin faster when `=` returns a successful result.

**Outcome:** the rosette was generated with OpenAI image generation, using the tablet artwork as a style reference, and animated in CSS.

## 13. Day and night keys (Codex)

**Prompt (translated):**

> Give the calculator different colors for day and night. Make the keys look like carved stone so they match the tablet frame, while keeping the labels easy to read.

**Outcome:** Stone-cut keys with day and night colours.

## 14. Background music and audio menu (Codex)

**Prompt (translated):**

> Find music with a clear reuse license. Use The Old Tower Inn during the day and Forest Whisper Theme at night. Loop both at low volume and give music and keypad sounds independent controls. Put both sound controls in a compact dropdown, show the current track and the keypad effect, and keep the labels short.

**Outcome:**

- An audio menu with two independent switches, both off by default.
- Two CC0 loops from OpenGameArt, credited in `frontend/src/assets/sound/MUSIC-LICENSES.md`. They load only when music is turned on.

## 15. Cloud speed and keypad sound (Codex)

**Prompt (translated):**

> Make the clouds drift faster at different speeds. Replace the keypad click with a short, deeper sound like a block being tapped.

**Outcome:** Faster clouds, and an original block-tap sound synthesized in Python.

## 16. Backspace behaviour (Codex)

**Prompt (translated):**

> After `12 +`, Backspace should remove `+` and let me edit `12`. After `12 + 3`, the first Backspace should remove `3`, and the next should remove `+`. Apply the same behavior to the onscreen delete key.

**Outcome:** ⌫ right after an operator removes it, both from the keyboard and on screen. Tests cover each case.

## 17. Review of the Codex changes

**Prompt (translated):**

> While you were out of usage, we added new things with ChatGPT. Can you test them and check whether they suit us?

**Outcome:**

- The AI ran format, lint, type-check, build and all 226 tests, and checked the app in the browser against the real backend.
- It flagged:
  - new files without their own tests
  - a shared stylesheet with an unclear name
  - the Backspace change, which affects the calculator's logic and needs documenting
- These were fixed before the design pull request was merged.

## 18. Docker

**Prompt (translated):**

> Now the remaining parts: Docker, the README and the prompts file.

**Outcome:**

- **Image:** a multi-stage `Dockerfile` (Node build → Go build → distroless, non-root, about 25 MB) serves the UI and the API from one container.
- **Static files:** the Go server serves the built frontend when `STATIC_DIR` is set, and unknown `/api/*` paths are still JSON 404s.
- **Health check:** the server binary has a `healthcheck` mode, so the image needs no curl.
- **Tooling:** `compose.yaml`, `.dockerignore` and Makefile targets.
- **CI:** a job builds the image, waits until it is healthy and smoke-tests the API and the UI.
- **Verification:** checked locally with a real `docker build` and `docker run`.

## 19. README and coverage report

**Prompt (translated):**

> Write the README and generate the coverage report. Add a note that the gaps between commits come from waiting for the AI usage limit to reset.

**Outcome:**

- The README covers:
  - Docker and local setup
  - configuration
  - the API, with `curl` examples (each one run against the server)
  - error codes
  - tests and coverage
  - the project structure
  - design decisions
  - credits
  - a note on the time spent
- The coverage reports are committed under `docs/coverage/`: backend 95.9%, frontend 98.2%.

## 20. Final check

**Prompt (translated):**

> Is everything that was asked for covered now? _(re-pasted the assignment)_

**Outcome:**

- The AI checked every requirement and deliverable against the repository.
- It recovered the prompts for this file from the local Claude Code session history. The Codex prompts come from my ChatGPT history.

---

_Only prompts that shaped the project are listed. Routine Git and tooling replies, and ideas that were tried and dropped, are omitted._
