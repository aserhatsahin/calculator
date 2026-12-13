package middleware

import (
	"context"
	"log/slog"
)

// requestIDLogHandler adds the request ID from the context to every log
// record, so all the logs of one request can be found together.
type requestIDLogHandler struct {
	slog.Handler
}

// NewRequestIDLogHandler wraps next so that records logged with a request
// context carry a request_id attribute.
func NewRequestIDLogHandler(next slog.Handler) slog.Handler {
	return requestIDLogHandler{next}
}

func (h requestIDLogHandler) Handle(ctx context.Context, record slog.Record) error {
	if id := RequestIDFromContext(ctx); id != "" {
		record.AddAttrs(slog.String("request_id", id))
	}
	return h.Handler.Handle(ctx, record)
}

func (h requestIDLogHandler) WithAttrs(attrs []slog.Attr) slog.Handler {
	return requestIDLogHandler{h.Handler.WithAttrs(attrs)}
}

func (h requestIDLogHandler) WithGroup(name string) slog.Handler {
	return requestIDLogHandler{h.Handler.WithGroup(name)}
}
