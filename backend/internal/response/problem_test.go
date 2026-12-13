package response

import (
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"

	"github.com/aserhatsahin/calculator/backend/internal/problem"
)

func TestProblem(t *testing.T) {
	rec := httptest.NewRecorder()
	req := httptest.NewRequest(http.MethodPost, "/api/v1/operations/divide", nil)
	Problem(rec, req, problem.New(http.StatusUnprocessableEntity, problem.CodeDivisionByZero, "cannot divide by zero"))

	if rec.Code != http.StatusUnprocessableEntity {
		t.Errorf("status = %d, want 422", rec.Code)
	}
	if got := rec.Header().Get("Content-Type"); got != "application/problem+json" {
		t.Errorf("Content-Type = %q", got)
	}
	want := `{"type":"about:blank","title":"Unprocessable Entity","status":422,` +
		`"detail":"cannot divide by zero","instance":"/api/v1/operations/divide","code":"division_by_zero"}`
	if got := strings.TrimSpace(rec.Body.String()); got != want {
		t.Errorf("body =\n%s\nwant\n%s", got, want)
	}
}
