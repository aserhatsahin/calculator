package main

import (
	"context"
	"fmt"
	"net/http"
	"time"

	"github.com/aserhatsahin/calculator/backend/internal/config"
)

// healthcheckTimeout bounds one check, well inside Docker's own timeout.
const healthcheckTimeout = 3 * time.Second

// healthcheck asks the server listening on PORT for /healthz and fails
// unless it answers 200. The container image has no shell or curl, so its
// HEALTHCHECK runs the binary itself.
func healthcheck(ctx context.Context, getenv func(string) string) error {
	cfg, err := config.Load(getenv)
	if err != nil {
		return err
	}
	ctx, cancel := context.WithTimeout(ctx, healthcheckTimeout)
	defer cancel()

	url := "http://127.0.0.1" + cfg.Addr() + "/healthz"
	req, err := http.NewRequestWithContext(ctx, http.MethodGet, url, nil)
	if err != nil {
		return fmt.Errorf("healthcheck: %w", err)
	}
	resp, err := http.DefaultClient.Do(req)
	if err != nil {
		return fmt.Errorf("healthcheck: %w", err)
	}
	defer resp.Body.Close()
	if resp.StatusCode != http.StatusOK {
		return fmt.Errorf("healthcheck: %s answered %d", url, resp.StatusCode)
	}
	return nil
}
