package middleware

import (
	"bytes"
	"log/slog"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
)

func TestRequestIDLogHandlerAddsTheRequestID(t *testing.T) {
	var logs bytes.Buffer
	logger := slog.New(NewRequestIDLogHandler(slog.NewJSONHandler(&logs, nil))).
		With("service", "calculator").
		WithGroup("details")

	h := RequestID(http.HandlerFunc(func(_ http.ResponseWriter, r *http.Request) {
		logger.InfoContext(r.Context(), "hello", "n", 1)
	}))
	req := httptest.NewRequest(http.MethodGet, "/", nil)
	req.Header.Set(RequestIDHeader, "rid-1")
	h.ServeHTTP(httptest.NewRecorder(), req)

	for _, want := range []string{`"service":"calculator"`, `"request_id":"rid-1"`, `"details":{`} {
		if !strings.Contains(logs.String(), want) {
			t.Errorf("log does not contain %s: %s", want, logs.String())
		}
	}
}

func TestRequestIDLogHandlerWithoutARequest(t *testing.T) {
	var logs bytes.Buffer
	slog.New(NewRequestIDLogHandler(slog.NewJSONHandler(&logs, nil))).Info("startup")
	if strings.Contains(logs.String(), "request_id") {
		t.Errorf("log outside a request has a request_id: %s", logs.String())
	}
}
