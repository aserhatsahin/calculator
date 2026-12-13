package main

import (
	"io"
	"log/slog"
	"net/http"
	"os"

	"github.com/aserhatsahin/calculator/backend/internal/config"
	"github.com/aserhatsahin/calculator/backend/internal/handler"
	"github.com/aserhatsahin/calculator/backend/internal/middleware"
	"github.com/aserhatsahin/calculator/backend/internal/router"
	"github.com/aserhatsahin/calculator/backend/internal/service"
	"github.com/aserhatsahin/calculator/backend/internal/static"
)

// newLogger returns a JSON logger whose request-scoped records carry the
// request ID.
func newLogger(output io.Writer, cfg config.Config) *slog.Logger {
	jsonHandler := slog.NewJSONHandler(output, &slog.HandlerOptions{Level: cfg.LogLevel})
	return slog.New(middleware.NewRequestIDLogHandler(jsonHandler))
}

// newHandler builds the application: service → handlers → router, wrapped
// in the middleware, plus the frontend files when cfg.StaticDir is set. This
// is the only place the layers are wired together.
func newHandler(cfg config.Config, logger *slog.Logger) (http.Handler, error) {
	calculator := service.NewCalculator()

	handlers := router.Handlers{
		Health:     handler.NewHealthHandler(),
		Operations: handler.NewOperationsHandler(calculator),
		Calculate:  handler.NewCalculateHandler(calculator, logger),
	}
	if cfg.StaticDir != "" {
		spa, err := static.NewSPA(os.DirFS(cfg.StaticDir))
		if err != nil {
			return nil, err
		}
		handlers.Static = spa
	}

	return middleware.Chain(router.New(handlers),
		middleware.RequestID,
		middleware.AccessLog(logger),
		middleware.Recover(logger),
		middleware.SecurityHeaders,
		middleware.CORS(cfg.AllowedOrigins),
	), nil
}
