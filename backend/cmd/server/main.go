// Command server runs the calculator REST API. "server healthcheck" instead
// checks that a running server is healthy, for container health checks.
package main

import (
	"context"
	"errors"
	"fmt"
	"io"
	"os"
	"os/signal"
	"syscall"

	"github.com/aserhatsahin/calculator/backend/internal/config"
)

func main() {
	ctx := context.Background()
	var err error
	switch args := os.Args[1:]; {
	case len(args) == 0:
		err = run(ctx, os.Getenv, os.Stdout)
	case len(args) == 1 && args[0] == "healthcheck":
		err = healthcheck(ctx, os.Getenv)
	default:
		err = errors.New("usage: server [healthcheck]")
	}
	if err != nil {
		fmt.Fprintln(os.Stderr, err)
		os.Exit(1)
	}
}

// run loads the configuration, builds the application and serves it until
// ctx is cancelled or the process receives SIGINT or SIGTERM.
func run(ctx context.Context, getenv func(string) string, logOutput io.Writer) error {
	ctx, stop := signal.NotifyContext(ctx, os.Interrupt, syscall.SIGTERM)
	defer stop()

	cfg, err := config.Load(getenv)
	if err != nil {
		return err
	}
	logger := newLogger(logOutput, cfg)
	h, err := newHandler(cfg, logger)
	if err != nil {
		return err
	}
	return serve(ctx, cfg, h, logger)
}
