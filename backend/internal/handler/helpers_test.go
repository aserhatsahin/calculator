package handler

import (
	"encoding/json"
	"io"
	"log/slog"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"

	"github.com/aserhatsahin/calculator/backend/internal/problem"
	"github.com/aserhatsahin/calculator/backend/internal/service"
	"github.com/shopspring/decimal"
)

// fakeCalculator is a CalculatorService whose answers a test chooses.
type fakeCalculator struct {
	result decimal.Decimal
	err    error
}

func (f fakeCalculator) Operations() []service.Operation {
	return []service.Operation{{Name: "add", Symbol: "+", Arity: 2, Description: "Sum"}}
}

func (f fakeCalculator) Calculate(string, []decimal.Decimal) (decimal.Decimal, error) {
	return f.result, f.err
}

func discardLogger() *slog.Logger {
	return slog.New(slog.NewTextHandler(io.Discard, nil))
}

// calculate sends POST /api/v1/operations/{name} to h with a JSON body.
func calculate(h http.Handler, name, body string) *httptest.ResponseRecorder {
	return calculateWithContentType(h, name, "application/json", body)
}

func calculateWithContentType(h http.Handler, name, contentType, body string) *httptest.ResponseRecorder {
	req := httptest.NewRequest(http.MethodPost, "/api/v1/operations/"+name, strings.NewReader(body))
	req.SetPathValue("name", name)
	if contentType != "" {
		req.Header.Set("Content-Type", contentType)
	}
	rec := httptest.NewRecorder()
	h.ServeHTTP(rec, req)
	return rec
}

func decodeProblem(t *testing.T, rec *httptest.ResponseRecorder) problem.Details {
	t.Helper()
	if ct := rec.Header().Get("Content-Type"); ct != "application/problem+json" {
		t.Errorf("Content-Type = %q, want application/problem+json", ct)
	}
	var p problem.Details
	if err := json.Unmarshal(rec.Body.Bytes(), &p); err != nil {
		t.Fatalf("body is not problem details: %v\n%s", err, rec.Body)
	}
	return p
}
