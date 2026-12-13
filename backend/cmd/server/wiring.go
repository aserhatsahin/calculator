package main

import (
	"io"
	"log/slog"
	"net/http"

	"github.com/aserhatsahin/calculator/backend/internal/config"
	"github.com/aserhatsahin/calculator/backend/internal/handler"
	"github.com/aserhatsahin/calculator/backend/internal/middleware"
	"github.com/aserhatsahin/calculator/backend/internal/router"
	"github.com/aserhatsahin/calculator/backend/internal/service"
)

// newLogger returns a JSON logger whose request-scoped records carry the
// request ID.
func newLogger(output io.Writer, cfg config.Config) *slog.Logger {
	jsonHandler := slog.NewJSONHandler(output, &slog.HandlerOptions{Level: cfg.LogLevel})
	return slog.New(middleware.NewRequestIDLogHandler(jsonHandler))
}

// newHandler builds the application: service → handlers → router, wrapped
// in the middleware. This is the only place the layers are wired together.
func newHandler(cfg config.Config, logger *slog.Logger) http.Handler {
	calculator := service.NewCalculator()

	routes := router.New(router.Handlers{
		Health:     handler.NewHealthHandler(),
		Operations: handler.NewOperationsHandler(calculator),
		Calculate:  handler.NewCalculateHandler(calculator, logger),
	})

	return middleware.Chain(routes,
		middleware.RequestID,
		middleware.AccessLog(logger),
		middleware.Recover(logger),
		middleware.SecurityHeaders,
		middleware.CORS(cfg.AllowedOrigins),
	)
}
