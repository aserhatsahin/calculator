package handler

import (
	"net/http"
	"strings"
	"testing"

	"github.com/aserhatsahin/calculator/backend/internal/problem"
	"github.com/aserhatsahin/calculator/backend/internal/service"
)

func TestRequestValidation(t *testing.T) {
	tests := []struct {
		name        string
		contentType string
		body        string
		status      int
		code        string
	}{
		{"missing content type", "", `{"operands":[1,2]}`, http.StatusUnsupportedMediaType, problem.CodeUnsupportedMediaType},
		{"form content type", "application/x-www-form-urlencoded", `{"operands":[1,2]}`, http.StatusUnsupportedMediaType, problem.CodeUnsupportedMediaType},
		{"empty body", "application/json", "", http.StatusBadRequest, problem.CodeEmptyBody},
		{"malformed JSON", "application/json", `{"operands": [1, 2}`, http.StatusBadRequest, problem.CodeInvalidJSON},
		{"array instead of object", "application/json", `[1, 2]`, http.StatusBadRequest, problem.CodeInvalidJSON},
		{"two objects", "application/json", `{"operands":[1,2]} {"operands":[3,4]}`, http.StatusBadRequest, problem.CodeInvalidJSON},
		{"operands is not an array", "application/json", `{"operands": "1,2"}`, http.StatusBadRequest, problem.CodeInvalidJSON},
		{"unknown field", "application/json", `{"operands":[1,2],"precision":2}`, http.StatusBadRequest, problem.CodeUnknownField},
		{"missing operands", "application/json", `{}`, http.StatusBadRequest, problem.CodeMissingOperands},
		{"null operands", "application/json", `{"operands": null}`, http.StatusBadRequest, problem.CodeMissingOperands},
		{"body too large", "application/json", `{"operands":[1,` + strings.Repeat("1", maxBodyBytes) + `]}`, http.StatusRequestEntityTooLarge, problem.CodeBodyTooLarge},
		{"string operand", "application/json", `{"operands": ["1", 2]}`, http.StatusBadRequest, problem.CodeInvalidOperand},
		{"null operand", "application/json", `{"operands": [1, null]}`, http.StatusBadRequest, problem.CodeInvalidOperand},
		{"boolean operand", "application/json", `{"operands": [true, 2]}`, http.StatusBadRequest, problem.CodeInvalidOperand},
		{"exponent too large to parse", "application/json", `{"operands": [1e99999, 2]}`, http.StatusBadRequest, problem.CodeInvalidOperand},
	}

	h := NewCalculateHandler(service.NewCalculator(), discardLogger())
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			rec := calculateWithContentType(h, "add", tt.contentType, tt.body)
			if rec.Code != tt.status {
				t.Fatalf("status = %d, want %d\n%s", rec.Code, tt.status, rec.Body)
			}
			if p := decodeProblem(t, rec); p.Code != tt.code || p.Detail == "" {
				t.Errorf("problem = %+v, want code %q", p, tt.code)
			}
		})
	}
}

func TestRequestValidationAcceptsJSONWithCharset(t *testing.T) {
	h := NewCalculateHandler(service.NewCalculator(), discardLogger())
	rec := calculateWithContentType(h, "power", "application/json; charset=utf-8", `{"operands":[2,10]}`)
	if rec.Code != http.StatusOK || !strings.Contains(rec.Body.String(), `"result":1024`) {
		t.Errorf("got %d %s", rec.Code, rec.Body)
	}
}

func TestInvalidOperandNamesItsPosition(t *testing.T) {
	h := NewCalculateHandler(service.NewCalculator(), discardLogger())
	p := decodeProblem(t, calculate(h, "add", `{"operands": [1, "2"]}`))
	if p.Detail != "operand 2 must be a number" {
		t.Errorf("detail = %q", p.Detail)
	}
}
