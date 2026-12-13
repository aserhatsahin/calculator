# AI Prompts Log

The assignment allows any AI tooling and asks for the prompts used. Three tools were involved:

- **Claude Code (Anthropic)** for the backend, the frontend, the tests, CI, Docker and the documentation.
- **ChatGPT** for the design concept, the illustrations and the design briefs.
- **ChatGPT with Codex and image generation** for later design and audio passes, while Claude Code's usage limit was reached.

The prompts were written in Turkish. They are condensed below by topic and translated into English. Short confirmations ("yes, push", "open the PR") and dead ends are left out. Each entry shows what I asked for and what came out of it.

---

## 1. Goal and way of working

**Prompt (summarized):**

> _(pasted the full assignment)_ Meet every requirement, including the optional ones. Plan first, and propose before writing any code. Work on feature branches and merge through pull requests. Keep the docs in English and free of filler. Check the work against the assignment's requirements at every step.

**Outcome:** The work was split into a backend, a frontend, a design pass and the deliverables, each delivered through its own pull request with CI.

## 2. Backend

**Prompt (summarized):**

> Build the backend first and decide the design last. Use a layered architecture that is widely understood: `cmd/server`, `router`, `handler`, `service`, `middleware`, `dto` and `config`. Every file does one thing, and the names must be clear. Follow clean code, SOLID and sound engineering practice, and write the unit tests the assignment asks for.

**Outcome:**

- **Layout:** `cmd/server` (`main.go`, `server.go`, and `wiring.go`, the only place the layers are connected) and `internal/{router, handler, service, middleware, dto, problem, response, config}`. Each source file has a test file next to it.
- **API:**
  - `GET /api/v1/operations`
  - `POST /api/v1/operations/{name}` with `{"operands": [...]}`
  - `GET /healthz`
  - Errors are RFC 9457 problem details with a stable `code`. Unknown paths and wrong methods also get JSON 404 and 405 responses.
- **Arithmetic:** exact decimals via `shopspring/decimal` (so `0.1 + 0.2 = 0.3`), rounded to 34 significant digits. Operands and results are limited to the float64 range.
- **Request handling:** strict decoding with a 4 KiB body limit.
- **Server:** request IDs, JSON logs, panic recovery, security headers, opt-in CORS and graceful shutdown.
- **Specification:** an OpenAPI 3.1 file, kept in sync with the code by a test.
- **Tests and CI:** table-driven tests, a fuzz test, and CI with `gofmt`, `go vet`, race-detector tests and a short fuzz run.

## 3. Frontend

**Prompt (summarized):**

> Build the skeleton and the logic first, so the visual design can be replaced later without touching them. Keep each component separate and follow common React best practices. The file structure matters, and every file does one job.

**Outcome:**

- **Stack:** Vite, React 19 and strict TypeScript, with Vitest, Testing Library and MSW, and ESLint and Prettier. The dev server proxies `/api` to the Go API.
- **Structure:**
  - `api/`: HTTP client and errors
  - `calculator/`: pure logic (reducer, input rules, formatting)
  - `hooks/`
  - `components/`: one folder per component, with its styles and tests
- **Behaviour:**
  - Every calculation goes to the API, and numbers stay text end to end.
  - Operators apply left to right like a pocket calculator.
  - `200 + 15 %` gives `30`, then `=` gives `230`.
- **Errors:** each error code becomes a short message, and network failures and timeouts are handled.
- **CI:** a frontend job runs format, lint, type-check, build and tests with coverage.

## 4. Visual design

**Prompt to Claude Code (summarized):**

> Write me a prompt for ChatGPT to come up with a strong, non-generic design concept.

**Prompts to ChatGPT (summarized):** Claude's prompt asked for three distinct concepts. Each had to come with:

- design tokens and typography
- desktop and mobile layouts
- every display state
- purposeful motion
- accessibility rules: WCAG AA contrast, visible focus states and reduced-motion support

Generic styles were ruled out: purple gradients, glassmorphism and clones of phone calculators. I picked a retro fantasy paperback concept. ChatGPT then generated the reference image, the day and night landscapes, the walking mage frames, the clouds and the tablet frame.

**Design briefs given to Claude Code (summarized):**

> Restyle the existing calculator as a carved limestone tablet in a valley scene, without changing its logic, API integration or keyboard behaviour. Place the valley on the left on desktop and above the calculator on mobile. Use cream, indigo and vermilion keys with a clear pressed state and focus ring. Animate a mage walking along the path, with drifting clouds. Use an automatic day/night theme based on the local time, with manual override. Add one Pause motion control, and respect reduced motion.

**Outcome:**

- The images were converted to WebP (1.4 MB in total instead of 15 MB), and the Alegreya fonts are self-hosted.
- The tablet frame is a nine-slice border image.
- The scene has the walking mage and the drifting clouds.
- The theme has Auto, Day and Night modes, and the Pause motion control stops the scene.
- The layout is responsive.
- The result was verified in the browser against the real backend.

## 5. Design and audio passes with Codex

**Prompts (translated, lightly edited):**

1. "Continue from where Claude left off. Use the supplied clear-sky backgrounds and transparent cloud artwork. Remove the animated vegetation overlays, preserve the mage's route, and respect Pause Motion and reduced-motion preferences. Add a quiet, optional keypad sound while preserving the calculation logic, API integration, and keypad behavior."
2. "Remove the green stone from the display. Generate a small brass rosette for the center of the carved flower above the calculator. Let it rotate slowly, then briefly grow, glow, and spin faster when `=` returns a successful result."
3. "Give the calculator different colors for day and night. Make the keys look like carved stone so they match the tablet frame, while keeping the labels easy to read."
4. "Find music with a clear reuse license. Use The Old Tower Inn during the day and Forest Whisper Theme at night. Loop both at low volume and give music and keypad sounds independent controls."
5. "Put both sound controls in a compact dropdown. Show the current track and the keypad effect, keep the labels short, and animate the menu smoothly downward."
6. "Make the clouds drift faster at different speeds. Replace the keypad click with a short, deeper sound like a block being tapped."
7. "After `12 +`, Backspace should remove `+` and let me edit `12`. After `12 + 3`, the first Backspace should remove `3`, and the next should remove `+`. Apply the same behavior to the onscreen delete key."

**Outcome:**

- **Scene:** clear-sky landscapes and drifting engraved clouds.
- **Rosette:** a brass rosette generated with OpenAI image generation, which spins on each result.
- **Keys:** stone-cut keys with day and night colours.
- **Audio:** an audio menu with keypad taps and two CC0 music loops, both off by default. The tap is an original sound synthesized in Python.
- **Backspace:** ⌫ right after an operator removes it.

## 6. Review and delivery

**Prompt (summarized):**

> Review and test the changes made with Codex, and check that they fit the project. Then finish the remaining deliverables: a Dockerfile, the README, this prompts file and the coverage report. Add an honest note on the time spent. Finally, check that everything the assignment asks for is covered.

**Outcome:**

- **Review of the Codex changes:** Claude ran lint, type-check, build and all tests, and checked the app in the browser. The fixes it found were applied before merging.
- **Docker:**
  - A multi-stage, non-root `Dockerfile` serves the UI and the API from one container.
  - The server binary has a health-check mode, so the image needs no curl.
  - `compose.yaml`, Makefile targets, and a CI job that builds and smoke-tests the image.
- **README:** setup, the API with verified `curl` examples, the design decisions, credits and the time note.
- **Coverage reports:** under `docs/coverage/`. Backend 95.9%, frontend 98.2%.
