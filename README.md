# Calculator

A full-stack calculator. A Go REST microservice does the arithmetic. A React + TypeScript frontend shows a pocket-calculator keypad set in an illustrated valley scene.

- Operations: add, subtract, multiply, divide, power, square root and percentage.
- Exact decimal arithmetic: `0.1 + 0.2` is `0.3`.
- Errors are RFC 9457 problem details, each with a stable `code`.
- Works with the mouse, the keyboard and screen readers, on desktop and mobile.

![The calculator on a desktop screen, by day](docs/screenshots/desktop-day.jpg)

| Night, after `200 + 15 %`                                     | Mobile                                                          | Mobile, an error                                                                       |
| ------------------------------------------------------------- | --------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| ![Night scene showing 30](docs/screenshots/desktop-night.jpg) | ![Mobile layout showing 1,024](docs/screenshots/mobile-day.jpg) | ![Mobile layout showing a division-by-zero message](docs/screenshots/mobile-error.jpg) |

**Contents:** [Requirements](#requirements) · [Quick start](#quick-start-docker) · [Running locally](#running-locally) · [API](#api) · [Tests and coverage](#tests-and-coverage) · [Project structure](#project-structure) · [Design decisions](#design-decisions-and-assumptions) · [Known limitations](#known-limitations) · [Credits](#assets-and-credits) · [Time spent](#time-spent) · [Prompts](PROMPTS.md)

## Requirements

How each part of the assignment is met:

| Requirement                              | Where                                                                                                                                   |
| ---------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| Add, subtract, multiply, divide          | `POST /api/v1/operations/{add,subtract,multiply,divide}`; keypad and keyboard                                                           |
| Optional: power, square root, percentage | `power`, `sqrt`, `percentage` endpoints; `xʸ`, `√` and `%` keys                                                                         |
| Intuitive UI for input and results       | Keypad with an expression line and a result line; keyboard shortcuts                                                                    |
| Input validation and error handling (UI) | Input rules (one decimal point, digit limit, no leading zeros); each API error code becomes a short message; offline and timeout states |
| Responsive design                        | Side-by-side layout on desktop, stacked on phones; checked by the end-to-end tests on a phone viewport                                  |
| REST endpoints for the operations        | [API](#api), described in [`openapi.yaml`](backend/api/openapi.yaml)                                                                    |
| Backend validation and edge cases        | Strict JSON decoding; division by zero, negative square roots and overflow return 422 problems                                          |
| JSON results                             | Results as JSON; errors as RFC 9457 `application/problem+json`                                                                          |
| Clean, idiomatic code                    | Layered Go service with one responsibility per file; React with pure logic separated from components                                    |
| Unit tests for both layers               | `go test` and Vitest, plus Playwright end-to-end tests ([Tests and coverage](#tests-and-coverage))                                      |
| Coverage report                          | [`docs/coverage`](docs/coverage)                                                                                                        |
| Documentation                            | This README and [`PROMPTS.md`](PROMPTS.md)                                                                                              |
| Optional: full-stack Dockerfile          | [`Dockerfile`](Dockerfile) and [`compose.yaml`](compose.yaml): one container for the UI and the API                                     |

## Quick start (Docker)

```bash
docker compose up --build
```

Open http://localhost:8080. One container serves the UI and the API. To use another host port, run `HOST_PORT=9090 docker compose up --build`.

To run the image without Compose:

```bash
make docker-run
```

The image is about 25 MB: a distroless base that runs as a non-root user. Its `HEALTHCHECK` runs `server healthcheck`, a mode of the server binary itself, because the image has no shell or curl.

## Running locally

Requirements: Go 1.24+, Node 22.13+ (see `frontend/.nvmrc`) and make. The end-to-end tests also need Google Chrome.

```bash
git clone https://github.com/aserhatsahin/calculator.git
cd calculator
```

Then start the API and the UI, each in its own terminal:

```bash
make backend-run
```

```bash
make frontend-dev
```

The API listens on http://localhost:8080 and the UI on http://localhost:5173. `make frontend-dev` installs the npm dependencies the first time. The Vite dev server proxies `/api` and `/healthz` to `:8080`, so the browser sees a single origin and CORS is not needed. If the API runs somewhere else, set `API_PROXY_TARGET=http://host:port`. Run `make` with no target to list every target.

### Configuration

The server reads these environment variables. Every one has a default.

| Variable               | Default | Meaning                                                       |
| ---------------------- | ------- | ------------------------------------------------------------- |
| `PORT`                 | `8080`  | Port to listen on                                             |
| `LOG_LEVEL`            | `info`  | `debug`, `info`, `warn` or `error`; logs are JSON             |
| `SHUTDOWN_TIMEOUT`     | `10s`   | Grace period for in-flight requests on SIGTERM                |
| `CORS_ALLOWED_ORIGINS` | none    | Comma-separated origins, or `*`; empty means same-origin only |
| `STATIC_DIR`           | none    | Serve the built frontend from this directory next to the API  |

The frontend calls its own origin. For an API on another origin, build it with `VITE_API_BASE_URL` set and allow that origin through `CORS_ALLOWED_ORIGINS`.

## API

The OpenAPI 3.1 description is [`backend/api/openapi.yaml`](backend/api/openapi.yaml). A test checks that every operation and every error code is documented in it.

| Method | Path                        | Purpose                                                  |
| ------ | --------------------------- | -------------------------------------------------------- |
| `GET`  | `/api/v1/operations`        | List the operations: name, symbol, arity and description |
| `POST` | `/api/v1/operations/{name}` | Calculate; the body is `{"operands": [...]}`             |
| `GET`  | `/healthz`                  | Liveness check                                           |

`{name}` is one of `add`, `subtract`, `multiply`, `divide`, `power`, `sqrt` or `percentage`. `sqrt` takes one operand; every other operation takes two. Operands are JSON numbers.

```bash
curl -s localhost:8080/api/v1/operations
```

```bash
curl -s -X POST localhost:8080/api/v1/operations/add \
  -H 'Content-Type: application/json' -d '{"operands":[0.1,0.2]}'
# {"operation":"add","operands":[0.1,0.2],"result":0.3}
```

```bash
curl -s -X POST localhost:8080/api/v1/operations/percentage \
  -H 'Content-Type: application/json' -d '{"operands":[200,15]}'
# {"operation":"percentage","operands":[200,15],"result":30}
```

```bash
curl -s -X POST localhost:8080/api/v1/operations/divide \
  -H 'Content-Type: application/json' -d '{"operands":[1,0]}'
# {"type":"about:blank","title":"Unprocessable Entity","status":422,
#  "detail":"division by zero: cannot divide by zero","instance":"/api/v1/operations/divide","code":"division_by_zero"}
```

```bash
curl -s localhost:8080/healthz
# {"status":"ok"}
```

### Errors

| Status | `code`                                                                                                                              |
| ------ | ----------------------------------------------------------------------------------------------------------------------------------- |
| 400    | `empty_body`, `invalid_json`, `unknown_field`, `missing_operands`, `invalid_operand`, `wrong_operand_count`, `operand_out_of_range` |
| 404    | `unknown_operation`, `not_found`                                                                                                    |
| 405    | `method_not_allowed` (with an `Allow` header)                                                                                       |
| 413    | `body_too_large` (bodies are capped at 4 KiB)                                                                                       |
| 415    | `unsupported_media_type`                                                                                                            |
| 422    | `division_by_zero`, `not_a_real_number`, `result_out_of_range`                                                                      |
| 500    | `internal_error`                                                                                                                    |

Every response carries an `X-Request-ID` header, and the same ID appears in the server's log lines for that request.

## Tests and coverage

```bash
make test       # lint, format check, type-check and unit tests for both layers
make e2e        # end-to-end tests in Chrome against the real API and UI
make coverage   # write both coverage reports to docs/coverage
```

- Backend: table-driven unit tests for every package, HTTP tests through the real router and middleware, an end-to-end test of the server process, and a fuzz test of the calculator service (`make backend-fuzz`). Tests run with `-race`.
- Frontend: Vitest and Testing Library. MSW stands in for the API, so the HTTP client, the error handling and the full keypad flows are tested against real `fetch` calls.
- End to end: Playwright drives Chrome against the real Go API and the UI, at desktop and phone sizes. The tests cover:
  - every operation and the pocket-calculator flows
  - keyboard input
  - the error messages, including a server that cannot be reached
  - the REST API's JSON answers and problem codes
  - layout, the day and night themes, and reduced motion

  `make e2e` starts both servers by itself. To test a running deployment instead, set `E2E_BASE_URL`, for example `E2E_BASE_URL=http://localhost:8080 make e2e`.

The committed reports are in [`docs/coverage`](docs/coverage): `backend.txt` and `backend.html`, and `frontend.txt` and `frontend/index.html`. At the time of writing, statement coverage is 95.9% for the backend and 98.2% for the frontend.

CI ([`.github/workflows/ci.yml`](.github/workflows/ci.yml)) runs on every pull request. It has three jobs:

- **Backend:** format, vet, race tests and a short fuzz run.
- **Frontend:** format, lint, type-check, build, and tests with coverage.
- **Docker:** builds the image, waits for the health check, smoke-tests the API and the UI, and runs the end-to-end tests against the container.

## Project structure

```
backend/
  api/                 OpenAPI description and its consistency test
  cmd/server/          main, server lifecycle, healthcheck mode; wiring.go is the only place the layers meet
  internal/
    config/            environment variables
    router/            routes, 404 and 405
    handler/           HTTP ⇄ service: decoding, validation, error mapping
    service/           the operations and their exact decimal arithmetic
    dto/               request and response bodies
    problem/           RFC 9457 problem details and error codes
    response/          JSON and problem writers
    middleware/        request ID, access log, panic recovery, security headers, CORS
    static/            serves the built frontend (single-page app fallback)
frontend/e2e/           Playwright end-to-end tests
frontend/src/
  api/                 HTTP client, response parsing, API errors
  calculator/          pure logic: reducer, input rules, display and number formatting
  hooks/               calculator state, keyboard, theme, motion and sound
  components/          Calculator, Display, Keypad, Key, Scene and the controls over the sky
  theme/, styles/      day and night themes, global styles
  assets/              illustrations, fonts and sounds
Dockerfile             Node build → Go build → distroless runtime
compose.yaml, Makefile
docs/coverage/         coverage reports
docs/screenshots/      screenshots used in this README
```

## Design decisions and assumptions

- **The backend computes; the frontend only collects input.** Every arithmetic step goes to the API, as the assignment asks. The UI never rounds or recomputes a result.
- **Exact decimals.** The service uses `shopspring/decimal` and rounds results to 34 significant digits (IEEE 754 decimal128), so `0.1 + 0.2` is `0.3`. To keep every response readable by any JSON client, operands and results must stay within the float64 range (±1.7976931348623157e308); values below 1e-308 in magnitude count as 0.
- **Numbers stay text end to end.** The frontend keeps the display as a string, sends it as a raw JSON number literal, and reads the result back without passing it through a JavaScript `number`. Precision is never lost on the way.
- **Pocket-calculator evaluation.** Operations run left to right as they are entered: `2 + 3 × 4 =` gives 20, not 14. This is how a hand-held calculator behaves, and it keeps each step a single two-operand API call.
- **Percentage.** `percentage(a, b)` is b percent of a. On the keypad, `200 + 15 %` shows 30, and `=` then gives 230. A lone `15 %` is 0.15.
- **Edge cases are errors, not special values.** Division by zero, the square root of a negative number, a fractional power of a negative number, and results outside the float64 range all return a 422 problem with a specific `code`. The UI turns each code into a short message.
- **Backspace.** ⌫ removes the last digit. Pressed right after an operator, it removes the operator.
- **A stable error contract.** Clients branch on `code`, never on the `detail` text. The list of codes is in the problem package, the OpenAPI file and the frontend's message table.
- **Layered backend, one responsibility per file.** Packages depend only inward (handler → service). Dependencies are passed in explicitly, without globals, and are wired in one file. Only the standard library is used, apart from the decimal package.
- **One deployable unit.** In Docker, the Go server also serves the built UI (`STATIC_DIR`). Unknown `/api/*` paths still get JSON 404s, while other paths fall back to `index.html`. In development, the two run separately behind the Vite proxy.
- **Accessibility and motion.** The keypad is a labelled group of real buttons, and the display is a live region. The scene respects `prefers-reduced-motion` and can be paused. Sound and music are off by default.

## Known limitations

- **No operator precedence or parentheses.** Operators apply left to right, like a pocket calculator. Full expressions would need a parser and an `evaluate` endpoint.
- **Display precision.**
  - The display rounds results to 16 significant digits, and very large or small ones are shown in scientific notation. The full result from the API is kept for the next step.
  - Typed numbers are limited to 16 digits.
- **Fractional powers are approximate.** A power with a non-integer exponent, such as `2 ^ 0.5`, goes through float64 and keeps 15 significant digits. Every other operation is exact to 34 digits.
- **Range.** Operands and results must stay within ±1.7976931348623157e308 (the float64 range). Values smaller than 1e-308 count as 0.
- **English number format only.** The UI always groups thousands with commas and uses a point for decimals.
- **Not production-hardened.**
  - Request bodies are capped at 4 KiB, and the server sets read, write and idle timeouts.
  - There is no authentication or rate limiting.
  - TLS is expected to be terminated in front of the service.

## Assets and credits

- The scene, tablet, cloud and mage illustrations were generated with ChatGPT for this project. The brass rosette was generated with OpenAI image generation, using the tablet artwork as a style reference.
- Fonts: [Alegreya and Alegreya Sans](https://github.com/huertatipografica/Alegreya) by Huerta Tipográfica, under the SIL Open Font License 1.1, bundled through Fontsource.
- Music: _The Old Tower Inn_ by RandomMind (day) and _Forest Whisper Theme_ by Cleyton Kauffman (night), both CC0 1.0 from OpenGameArt; [`MUSIC-LICENSES.md`](frontend/src/assets/sound/MUSIC-LICENSES.md) links the sources.
- Keypad sound: `block-key-tap.wav` is an original effect synthesized locally in Python for this project.

## Time spent

The core came first: the backend, the frontend logic and the tests for both. The illustrated design, the scene and the audio were added on top as optional extras. The gaps between commits are waits for the AI assistant's usage limit to reset.

The prompts used are listed in [PROMPTS.md](PROMPTS.md).
