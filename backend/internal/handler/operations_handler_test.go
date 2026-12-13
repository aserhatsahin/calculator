package handler

import (
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"

	"github.com/aserhatsahin/calculator/backend/internal/dto"
	"github.com/aserhatsahin/calculator/backend/internal/service"
)

func TestOperationsHandlerListsTheServiceOperations(t *testing.T) {
	rec := httptest.NewRecorder()
	NewOperationsHandler(fakeCalculator{}).ServeHTTP(rec, httptest.NewRequest(http.MethodGet, "/api/v1/operations", nil))

	if rec.Code != http.StatusOK {
		t.Fatalf("status = %d, want 200", rec.Code)
	}
	want := `{"operations":[{"name":"add","symbol":"+","arity":2,"description":"Sum"}]}`
	if got := strings.TrimSpace(rec.Body.String()); got != want {
		t.Errorf("body = %s, want %s", got, want)
	}
}

func TestOperationsHandlerWithTheRealService(t *testing.T) {
	rec := httptest.NewRecorder()
	NewOperationsHandler(service.NewCalculator()).ServeHTTP(rec, httptest.NewRequest(http.MethodGet, "/api/v1/operations", nil))

	var body dto.OperationListResponse
	if err := json.Unmarshal(rec.Body.Bytes(), &body); err != nil {
		t.Fatalf("body is not JSON: %v", err)
	}
	if len(body.Operations) != 7 {
		t.Errorf("got %d operations, want 7", len(body.Operations))
	}
}
