# Calculator

A full-stack calculator. A Go REST microservice does the arithmetic. A React + TypeScript frontend shows a pocket-calculator keypad set in an illustrated valley scene.

- Operations: add, subtract, multiply, divide, power, square root and percentage.
- Exact decimal arithmetic: `0.1 + 0.2` is `0.3`.
- Errors are RFC 9457 problem details, each with a stable `code`.
- Works with the mouse, the keyboard and screen readers, on desktop and mobile.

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

Requirements: Go 1.24+, Node 22.13+ (see `frontend/.nvmrc`) and make.

```bash
make backend-run    # API on http://localhost:8080
make frontend-dev   # UI on http://localhost:5173
```

Run each command in its own terminal. `make frontend-dev` installs the npm dependencies the first time. The Vite dev server proxies `/api` and `/healthz` to `:8080`, so the browser sees a single origin and CORS is not needed. If the API runs somewhere else, set `API_PROXY_TARGET=http://host:port`. Run `make` with no target to list every target.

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
make test       # lint, format check, type-check and tests for both layers
make coverage   # write both coverage reports to docs/coverage
```

- Backend: table-driven unit tests for every package, HTTP tests through the real router and middleware, an end-to-end test of the server process, and a fuzz test of the calculator service (`make backend-fuzz`). Tests run with `-race`.
- Frontend: Vitest and Testing Library. MSW stands in for the API, so the HTTP client, the error handling and the full keypad flows are tested against real `fetch` calls.

The committed reports are in [`docs/coverage`](docs/coverage): `backend.txt` and `backend.html`, and `frontend.txt` and `frontend/index.html`. At the time of writing, statement coverage is 95.9% for the backend and 98.2% for the frontend.

CI ([`.github/workflows/ci.yml`](.github/workflows/ci.yml)) runs on every pull request. It has three jobs: backend (format, vet, race tests, a short fuzz run), frontend (format, lint, type-check, build, tests with coverage), and Docker (build the image, wait for the health check, smoke-test the API and the UI).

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

## Assets and credits

- The scene, tablet, cloud and mage illustrations were generated with ChatGPT for this project. The brass rosette was generated with OpenAI image generation, using the tablet artwork as a style reference.
- Fonts: [Alegreya and Alegreya Sans](https://github.com/huertatipografica/Alegreya) by Huerta Tipográfica, under the SIL Open Font License 1.1, bundled through Fontsource.
- Music: _The Old Tower Inn_ by RandomMind (day) and _Forest Whisper Theme_ by Cleyton Kauffman (night), both CC0 1.0 from OpenGameArt; [`MUSIC-LICENSES.md`](frontend/src/assets/sound/MUSIC-LICENSES.md) links the sources.
- Keypad sound: `block-key-tap.wav` is an original effect synthesized locally in Python for this project.

## Time spent

The assignment suggests 2–4 hours. The core came first: the backend, the frontend logic and the tests for both. The illustrated design, the scene and the audio are optional extras added on top, so they go beyond that estimate. The work was spread over several sessions because of AI usage limits.

The prompts used are listed in [PROMPTS.md](PROMPTS.md).
