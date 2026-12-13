.DEFAULT_GOAL := help
.PHONY: help backend-run backend-lint backend-test backend-fuzz backend-coverage

COVERAGE_DIR := docs/coverage

help: ## List the available targets
	@grep -E '^[a-z-]+:.*## ' $(MAKEFILE_LIST) | awk 'BEGIN {FS = ":.*## "} {printf "  %-18s %s\n", $$1, $$2}'

backend-run: ## Run the API on http://localhost:8080
	cd backend && go run ./cmd/server

backend-lint: ## Check formatting and run go vet
	@cd backend && unformatted="$$(gofmt -l .)" && \
		if [ -n "$$unformatted" ]; then echo "Not gofmt-formatted:"; echo "$$unformatted"; exit 1; fi
	cd backend && go vet ./...

backend-test: backend-lint ## Lint, then run the tests with the race detector
	cd backend && go test -race ./...

backend-fuzz: ## Fuzz the calculator service for 30 seconds
	cd backend && go test ./internal/service -run '^$$' -fuzz FuzzCalculate -fuzztime 30s

backend-coverage: ## Write the coverage report to docs/coverage
	mkdir -p $(COVERAGE_DIR)
	cd backend && go test -coverprofile=coverage.out ./... >/dev/null \
		&& go tool cover -func=coverage.out > ../$(COVERAGE_DIR)/backend.txt \
		&& go tool cover -html=coverage.out -o ../$(COVERAGE_DIR)/backend.html \
		&& rm coverage.out
	@tail -n 1 $(COVERAGE_DIR)/backend.txt
