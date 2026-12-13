// Command server runs the calculator REST API.
package main

import (
	"context"
	"fmt"
	"io"
	"os"
	"os/signal"
	"syscall"

	"github.com/aserhatsahin/calculator/backend/internal/config"
)

func main() {
	if err := run(context.Background(), os.Getenv, os.Stdout); err != nil {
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
	return serve(ctx, cfg, newHandler(cfg, logger), logger)
}
