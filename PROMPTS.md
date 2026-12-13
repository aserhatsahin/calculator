# AI Prompts Log

The assignment allows any AI tooling and asks for the prompts used. Three tools were involved:

- **Claude Code (Anthropic)** wrote the backend, the frontend, the tests, CI, Docker and the documentation.
- **ChatGPT** produced the design concept, the illustrations and two design briefs that were passed to Claude Code.
- **ChatGPT with Codex and image generation** made later design and audio passes while Claude Code's usage limit was reached.

The original prompts were written in Turkish. They are translated below as faithfully as possible. Each entry shows what I asked for and what came out of it, so it is clear which decisions were mine and what the AI produced. Routine replies such as "yes, push" or "open the PR" are omitted.

---

## 1. Kick-off

**Prompt (translated):**

> _(pasted the full assignment text)_
> This is the task. I want to work very systematically and do all the requirements, including the optional ones. The design must never look like AI slop. I thought we could make a wooden calculator with an interactive background: a worm going in and out, a woodpecker arriving, like real natural wood, a bit cartoonish, with sound effects. We don't have to start right away; let's plan first.

**Outcome:**

- Claude proposed a plan and three rough visual directions.
- It chose `shopspring/decimal` for exact arithmetic, so that `0.1 + 0.2` is exactly `0.3`. That is a strong argument for a fintech audience.

## 2. First design exploration

**Prompt (translated):**

> These aren't really what I imagined. I think I want something more realistic. And the figures shouldn't be on the calculator; it's a web page, so they should live in the page background.
>
> _(shared a bamboo calculator photo)_ The surface could be like this, but maybe it's too simple. Or use other design ideas if you have them. You can also look at the design repositories I starred on GitHub.

**Outcome:**

- Claude built a working HTML prototype of the idea:
  - a bamboo calculator on a tree stump, with a seven-segment LCD
  - a forest background, with a worm that surfaces on each result and a woodpecker that pecks on a division by zero
- I didn't like the result, so the design decision was postponed.

## 3. Backend first, and how to work

**Prompt (translated):**

> Write the plan document after we decide on the design. It must be in English and contain nothing unnecessary. Actually, I've decided something new: let's build the whole back side of the calculator first and decide the design at the very end. Then we can push commits to GitHub in order. Create a repository if you want, but I must be the only contributor. I want to work properly and professionally.

**Outcome:**

- Claude created the repository, wrote a first backend in a hexagonal layout and pushed it to a branch.
- Every commit is under my name only.

## 4. Backend architecture

**Prompt (translated):**

> So have you already written the code? What will the REST API and the file structure look like?

> Why not the usual layered structure with separate handler, middleware, router and server parts?

> Rewrite it from scratch if needed. The architecture is very important: it must be understandable and widely used. Every file must do one thing, and the names must be clear.

> Stop, you're writing before I say "write". _(re-pasted the assignment)_ Look, it may say something here.

> Go with A, layered. Clean code, SOLID and software-engineering principles, and the unit tests the task asks for. Keep the assignment's requirements in mind and check against them all the time. Not on the main branch: do this on a separate branch and we'll push later.

**Outcome:**

- Claude stopped and offered two layouts: A, the common layered layout, and B, hexagonal. I chose A.
- The backend was rewritten from scratch on `feat/backend`, one responsibility per file, with a test file next to each source file:
  - `cmd/server`: `main.go`, `wiring.go` (the only place the layers are connected) and `server.go`
  - `internal/`: `router`, `handler`, `service`, `middleware`, `dto`, `problem`, `response` and `config`
- **API:**
  - `GET /api/v1/operations`
  - `POST /api/v1/operations/{name}` with `{"operands": [...]}`
  - `GET /healthz`
  - Errors are RFC 9457 problem details with a stable `code`. Unknown paths and wrong methods also get JSON 404 and 405 responses.
- **Arithmetic:** exact decimals rounded to 34 significant digits. Operands and results are limited to the float64 range, so any JSON client can read them.
- **Strict request decoding:** JSON content type only, no unknown fields, operands must be JSON numbers, and bodies are capped at 4 KiB.
- **Server:** request IDs, structured JSON logs, panic recovery, security headers, opt-in CORS and graceful shutdown.
- **Specification:** an OpenAPI 3.1 file, with a test that fails if an operation or error code is missing from it.
- **Tests and CI:** table-driven tests, a fuzz test of the service, and a GitHub Actions workflow with `gofmt`, `go vet`, race-detector tests and a short fuzz run.

## 5. Frontend structure

**Prompt (translated):**

> PR merged. Do we need to decide the design now, or are we building the skeleton? The file structure here is very important too. We can keep components separate. Using common best practices is essential. Remember, everything must match the project requirements, and every file should do one job.

> Before we start: we can completely change the visuals later, right? I'm going to have GPT make something nice. Can you write me a prompt to give it?

**Outcome:**

- **Skeleton first, design later:** the visuals live only in CSS Modules and design tokens, so the design could later change without touching logic or tests.
- **Stack:** Vite, React 19 and strict TypeScript; Vitest, Testing Library and MSW; ESLint and Prettier. The dev server proxies `/api` and `/healthz` to the Go API.
- **Layout:**
  - `api/` holds the HTTP client and API errors.
  - `calculator/` holds the pure logic: the reducer, input rules and formatting.
  - `hooks/` holds `useCalculator` and `useKeyboard`.
  - `components/` has one folder per component, with its styles and tests.
- **Behaviour:**
  - The reducer never computes: every calculation goes to the API.
  - Operators apply left to right like a pocket calculator, so `2 + 3 × 4 = 20`. `200 + 15 %` gives `30`, then `=` gives `230`.
  - Numbers stay text end to end, so the API's 34-digit precision is never lost to JavaScript floats.
- **Errors:** each API error code becomes a short message. Network failures, timeouts and invalid responses get their own codes.
- **CI:** a frontend job runs format, lint, type-check, build and tests with coverage.
- **Design prompt for ChatGPT:** Claude wrote one asking for three distinct concepts. Each concept had to include design tokens, typography, desktop and mobile layout, key and display states (loading and every error), purposeful motion with a reduced-motion fallback, and implementation notes. It also had hard rules: no purple gradients, no glassmorphism or neon, no clone of a phone calculator, no wooden or cartoon forest, WCAG AA contrast and free fonts.

## 6. Design pass 1 (brief written with ChatGPT)

ChatGPT's concept A was chosen: a retro fantasy paperback look. ChatGPT generated the reference image, the landscapes, the walking mage frames and the tablet frame, and wrote this brief for Claude Code:

**Prompt (as given):**

> This is a visual design pass on the existing calculator. Limit changes to styles, responsive layout, decorative SVG, and presentation-only animation. Preserve the calculator's existing components and behavior, arithmetic, state handling, keyboard behavior, precision, error handling, and API integration. Use "Calculator" as the visible title on both desktop and mobile.
>
> Use calculator-design-reference.png as the main design reference. Match its retro fantasy paperback look: cobalt sky, engraved clouds, scarlet poppies, a winding path, and a medieval stone gate. On desktop, place the valley on the left and the calculator on the right. On mobile, use a shallow crop of the landscape above a full-width calculator.
>
> Style the existing calculator as a carved limestone tablet with an arched top, engraved leaf trim, and a dark indigo display. Keep cream number keys, indigo operator keys, and deep vermilion AC and equals keys. Give the keys a crisp pressed state and a clearly visible keyboard focus ring. Keep the existing expression, result, and error areas distinct and legible, including long results and narrow mobile screens.
>
> Place a faceted green SVG crystal inside the right edge of the display, with space reserved for it beside the digits. When an existing calculation succeeds, briefly lighten two of its facets. Keep the palette flat and the print grain concentrated in the landscape and outer stone trim.
>
> Use landscape-day.png and landscape-night.png for the two scenes. Animate mage-walk-01.png through mage-walk-04.png in order as the mage follows the existing path. Anchor the sprite at its feet, gradually shrink it toward the castle, and let it disappear into the arch shadow. Add a couple of slow, engraved SVG cloud wisps in the open sky and a few foreground grass and poppy clusters that sway gently from their roots. Keep the main illustration fixed and all scenery motion clear of the calculator controls.
>
> Default to Auto theme using the device's local time: Day from 06:00 to 18:59 and Night from 19:00 to 05:59. Allow manual Day and Night selection. Preserve the mage's position when the theme changes. Use one Pause motion control for the mage, clouds, and plants, and start with a still scene when prefers-reduced-motion is enabled.
>
> Check the revised design on desktop and narrow mobile, then verify that the existing calculator still behaves as before.

**Follow-up prompt (translated):**

> Using images from outside isn't against the requirements, right? They aren't code after all.

**Outcome:**

- **Images:** converted to WebP, about 1.4 MB in total instead of 15 MB. The Alegreya fonts are self-hosted.
- **Tablet:** the tablet frame is a nine-slice border image. Keys are cream, indigo and vermilion, with a crisp pressed state and a visible focus ring.
- **Scene:** the walking mage, drifting clouds and swaying poppies.
- **Theme and motion:** an Auto, Day and Night theme that follows the local clock, and one Pause motion control. The scene starts still under reduced motion.
- **Layout:** the valley sits on the left on desktop and above the calculator on mobile.
- **Checks:** the behaviour was verified in the browser against the real backend, and all tests still passed.

## 7. Design pass 2 (brief written with ChatGPT)

**Prompt (as given):**

> Make a visual and audio refinement pass on the existing Calculator. Keep the current calculator logic, API integration, and keypad behavior intact.
>
> Replace the day and night backgrounds with landscape-day-clear.png and landscape-night-clear.png. Replace the current code-drawn clouds with the supplied transparent cloud-wide.png and cloud-wisp.png. Place them in the sky layer behind the calculator and header. Let them drift slowly at different speeds, with enough offset that their loops do not reset visibly. Use the cream artwork in Day mode and a subdued blue-gray tint in Night mode while preserving the engraved linework. Keep the existing mage route aligned with the landscape.
>
> Remove the code-drawn flower and grass overlays and their sway animations. Keep the printed poppies and grass in the landscape artwork. Pause Motion should freeze both cloud drift and the mage in place, and prefers-reduced-motion should start the scene still.
>
> Replace the large floating green crystal and its sparkle with a small faceted green stone inset into the display frame. Keep it still at rest. When the existing calculation flow returns a successful result, brighten just one facet for about 180 ms, then return it to normal. Keep the full result area available to the digits. Under reduced motion, use a static result accent.
>
> Use stone-key-tap.wav as a quiet, dry tap for intentional keypad presses. Play it at low volume after a user interaction and provide an accessible Sound on/off control. Keep sound independent of Pause Motion. Verify that rapid typing stays responsive and that neither theme changes nor automatic scene movement play the tap.

**Outcome:** Claude Code's usage limit was reached before it could start this pass. It was continued with Codex (section 8).

## 8. Codex passes

**Prompts (translated, lightly edited for clarity):**

1. **Scene and audio refinement.** "Continue from where Claude left off. Use the supplied clear-sky backgrounds and transparent cloud artwork. Remove the animated vegetation overlays, preserve the mage's route, and respect Pause Motion and reduced-motion preferences. Add a quiet, optional keypad sound while preserving the calculation logic, API integration, and keypad behavior."
2. **Animated rosette.** "Remove the green stone from the display. Generate a small brass rosette for the center of the carved flower above the calculator. Let it rotate slowly, then briefly grow, glow, and spin faster when `=` returns a successful result."
3. **Day and night styling.** "Give the calculator different colors for day and night. Make the keys look like carved stone so they match the tablet frame, while keeping the labels easy to read."
4. **Background music.** "Find music with a clear reuse license. Use The Old Tower Inn during the day and Forest Whisper Theme at night. Loop both at low volume and give music and keypad sounds independent controls."
5. **Audio menu.** "Put both sound controls in a compact dropdown. Show the current track and the keypad effect, keep the labels short, and animate the menu smoothly downward."
6. **Cloud speed and keypad sound.** "Make the clouds drift faster at different speeds. Replace the keypad click with a short, deeper sound like a block being tapped."
7. **Backspace behavior.** "After `12 +`, Backspace should remove `+` and let me edit `12`. After `12 + 3`, the first Backspace should remove `3`, and the next should remove `+`. Apply the same behavior to the onscreen delete key."

**Outcome:**

- **Scene:** clear-sky landscapes with two engraved clouds that drift at different speeds and take a blue-gray tint at night.
- **Rosette:** a brass rosette in the tablet's arch, generated with OpenAI image generation using the tablet artwork as a style reference. It turns slowly and spins faster after each successful result.
- **Keys:** stone-cut keys with day and night colours.
- **Audio:** an audio menu with two independent switches, both off by default:
  - keypad taps, using an original block-tap sound synthesized in Python
  - two CC0 music loops, credited in `frontend/src/assets/sound/MUSIC-LICENSES.md`
- **Backspace:** ⌫ right after an operator removes that operator.

## 9. Review of the Codex changes

**Prompt (translated):**

> We're using a lot of tokens on this calculator; should we shorten the context or open a new chat per task? While you were out of usage we added new things with ChatGPT. Can you test them and check whether they suit us? After that, let's move on to the remaining parts: Docker, the README and the prompts file.
>
> One problem: the email says to spend 2–4 hours, but I couldn't finish because the Claude limit ran out. Should we move it to a new repository and spread the commits over a time window, or what should we do?

> Yes, add them, commit and open a PR. For the 2–4 hours we'll add a note saying the usage ran out, in the prompts file or somewhere.

**Outcome:**

- Claude ran the format, lint, type-check, build and 226 tests, and checked results in the browser against the real backend.
- It reported:
  - three new files without their own tests
  - a shared stylesheet with an unclear name
  - the Backspace change, which touches calculator logic and should be documented
  - background music as an extra beyond the assignment
- It advised against rewriting commit dates, because that would mislead the reviewers about the time spent. I agreed. The README instead has an honest note on the time spent.
- The changes were committed and merged as PR #3.

## 10. Docker, README, coverage and this file

**Prompt (translated):**

> _(Claude proposed a plan; I chose to branch from the design branch and start.)_

> I didn't keep my prompts. Also, did you add images to the README? Is everything that was asked for covered now? _(re-pasted the assignment)_

**Outcome:**

- **One container:** a multi-stage `Dockerfile` (Node build → Go build → distroless, non-root) serves the UI and the API. The Go server serves the built frontend when `STATIC_DIR` is set, and unknown `/api/*` paths are still JSON 404s.
- **Health check and tooling:**
  - `server healthcheck` drives the container's `HEALTHCHECK`, so no curl is needed.
  - Also added: `compose.yaml`, Makefile targets and a CI job that builds the image, waits until it is healthy and smoke-tests it.
- **Verification:** checked with a real `docker build` and `docker run`.
- **README:** setup, the API with `curl` examples (each one run against the server), the design decisions and credits.
- **Coverage:** the reports are committed under `docs/coverage/`: backend 95.9%, frontend 98.2%.
- **This file:** the Claude Code prompts were recovered from the local session transcripts. The Codex prompts come from my ChatGPT history.
