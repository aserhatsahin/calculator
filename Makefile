.DEFAULT_GOAL := help
.PHONY: help test e2e coverage \
	backend-run backend-lint backend-test backend-fuzz backend-coverage \
	frontend-install frontend-dev frontend-lint frontend-test frontend-build frontend-coverage \
	docker-build docker-run docker-up docker-down

COVERAGE_DIR := docs/coverage

help: ## List the available targets
	@grep -E '^[a-z0-9-]+:.*## ' $(MAKEFILE_LIST) | awk 'BEGIN {FS = ":.*## "} {printf "  %-18s %s\n", $$1, $$2}'

test: backend-test frontend-test ## Lint and test both layers

e2e: frontend/node_modules ## Run the end-to-end tests in Chrome against the real API and UI
	cd frontend && npx playwright test

coverage: backend-coverage frontend-coverage ## Write both coverage reports to docs/coverage

# Backend (Go)

backend-run: ## Run the API on http://localhost:8080
	cd backend && go run ./cmd/server

backend-lint: ## Check formatting and run go vet
	@cd backend && unformatted="$$(gofmt -l .)" && \
		if [ -n "$$unformatted" ]; then echo "Not gofmt-formatted:"; echo "$$unformatted"; exit 1; fi
	cd backend && go vet ./...

backend-test: backend-lint ## Lint, then run the backend tests with the race detector
	cd backend && go test -race ./...

backend-fuzz: ## Fuzz the calculator service for 30 seconds
	cd backend && go test ./internal/service -run '^$$' -fuzz FuzzCalculate -fuzztime 30s

backend-coverage: ## Write the backend coverage report to docs/coverage
	mkdir -p $(COVERAGE_DIR)
	cd backend && go test -coverprofile=coverage.out ./... >/dev/null \
		&& go tool cover -func=coverage.out > ../$(COVERAGE_DIR)/backend.txt \
		&& go tool cover -html=coverage.out -o ../$(COVERAGE_DIR)/backend.html \
		&& rm coverage.out
	@tail -n 1 $(COVERAGE_DIR)/backend.txt

# Frontend (React)

# Installs dependencies when the lockfile changes, so a fresh clone just works.
frontend/node_modules: frontend/package-lock.json
	cd frontend && npm ci
	@touch $@

frontend-install: frontend/node_modules ## Install the frontend dependencies

frontend-dev: frontend/node_modules ## Run the UI on http://localhost:5173 (proxies /api to :8080)
	cd frontend && npm run dev

frontend-lint: frontend/node_modules ## Check formatting, lint and type-check
	cd frontend && npm run format:check && npm run lint && npx tsc -b

frontend-test: frontend-lint ## Lint, then run the frontend tests
	cd frontend && npm test

frontend-build: frontend/node_modules ## Build the UI into frontend/dist
	cd frontend && npm run build

frontend-coverage: frontend/node_modules ## Write the frontend coverage report to docs/coverage
	mkdir -p $(COVERAGE_DIR)
	cd frontend && NO_COLOR=1 npx vitest run --coverage --coverage.reporter=text --coverage.reporter=html \
		--coverage.reportsDirectory=../$(COVERAGE_DIR)/frontend \
		| sed -n '/Coverage report/,$$p' > ../$(COVERAGE_DIR)/frontend.txt
	@grep 'All files' $(COVERAGE_DIR)/frontend.txt

# Docker (API and UI in one container)

IMAGE := calculator
HOST_PORT ?= 8080

docker-build: ## Build the full-stack image
	docker build -t $(IMAGE) .

docker-run: docker-build ## Build, then serve the app on http://localhost:$(HOST_PORT)
	docker run --rm --read-only -p $(HOST_PORT):8080 $(IMAGE)

docker-up: ## Start the app with Docker Compose in the background
	HOST_PORT=$(HOST_PORT) docker compose up --build -d

docker-down: ## Stop the Compose app
	docker compose down
