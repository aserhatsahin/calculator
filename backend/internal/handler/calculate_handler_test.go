package handler

import (
	"bytes"
	"errors"
	"log/slog"
	"net/http"
	"strings"
	"testing"

	"github.com/aserhatsahin/calculator/backend/internal/problem"
	"github.com/aserhatsahin/calculator/backend/internal/service"
	"github.com/shopspring/decimal"
)

func TestCalculateHandlerReturnsTheResult(t *testing.T) {
	tests := []struct {
		operation string
		body      string
		want      string
	}{
		{"add", `{"operands": [0.1, 0.2]}`, `{"operation":"add","operands":[0.1,0.2],"result":0.3}`},
		{"divide", `{"operands": [1, 3]}`, `{"operation":"divide","operands":[1,3],"result":0.3333333333333333333333333333333333}`},
		{"sqrt", `{"operands": [81]}`, `{"operation":"sqrt","operands":[81],"result":9}`},
		{"percentage", `{"operands": [200, 15]}`, `{"operation":"percentage","operands":[200,15],"result":30}`},
		{"multiply", `{"operands": [1.5e3, -2]}`, `{"operation":"multiply","operands":[1500,-2],"result":-3000}`},
	}

	h := NewCalculateHandler(service.NewCalculator(), discardLogger())
	for _, tt := range tests {
		t.Run(tt.operation, func(t *testing.T) {
			rec := calculate(h, tt.operation, tt.body)
			if rec.Code != http.StatusOK {
				t.Fatalf("status = %d, want 200\n%s", rec.Code, rec.Body)
			}
			if got := strings.TrimSpace(rec.Body.String()); got != tt.want {
				t.Errorf("body =\n%s\nwant\n%s", got, tt.want)
			}
		})
	}
}

func TestCalculateHandlerReportsCalculationErrors(t *testing.T) {
	tests := []struct {
		name      string
		operation string
		body      string
		status    int
		code      string
	}{
		{"unknown operation", "modulo", `{"operands": [5, 2]}`, http.StatusNotFound, problem.CodeUnknownOperation},
		{"too few operands", "add", `{"operands": [1]}`, http.StatusBadRequest, problem.CodeWrongOperandCount},
		{"too many operands", "sqrt", `{"operands": [4, 2]}`, http.StatusBadRequest, problem.CodeWrongOperandCount},
		{"operand out of range", "add", `{"operands": [1e309, 1]}`, http.StatusBadRequest, problem.CodeOperandOutOfRange},
		{"division by zero", "divide", `{"operands": [5, 0]}`, http.StatusUnprocessableEntity, problem.CodeDivisionByZero},
		{"square root of a negative", "sqrt", `{"operands": [-4]}`, http.StatusUnprocessableEntity, problem.CodeNotRealNumber},
		{"overflow", "multiply", `{"operands": [1e200, 1e200]}`, http.StatusUnprocessableEntity, problem.CodeResultOutOfRange},
	}

	h := NewCalculateHandler(service.NewCalculator(), discardLogger())
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			rec := calculate(h, tt.operation, tt.body)
			if rec.Code != tt.status {
				t.Fatalf("status = %d, want %d\n%s", rec.Code, tt.status, rec.Body)
			}
			p := decodeProblem(t, rec)
			if p.Code != tt.code || p.Status != tt.status || p.Detail == "" {
				t.Errorf("problem = %+v, want code %q", p, tt.code)
			}
			if p.Instance != "/api/v1/operations/"+tt.operation {
				t.Errorf("instance = %q", p.Instance)
			}
		})
	}
}

func TestCalculateHandlerUsesTheService(t *testing.T) {
	h := NewCalculateHandler(fakeCalculator{result: decimal.RequireFromString("42")}, discardLogger())
	rec := calculate(h, "add", `{"operands":[1,2]}`)
	if got := strings.TrimSpace(rec.Body.String()); got != `{"operation":"add","operands":[1,2],"result":42}` {
		t.Errorf("body = %s", got)
	}
}

func TestCalculateHandlerLogsButHidesUnexpectedErrors(t *testing.T) {
	var logs bytes.Buffer
	internal := errors.New("connection to 10.0.0.7 refused")
	h := NewCalculateHandler(fakeCalculator{err: internal}, slog.New(slog.NewTextHandler(&logs, nil)))

	rec := calculate(h, "add", `{"operands":[1,2]}`)

	if rec.Code != http.StatusInternalServerError {
		t.Fatalf("status = %d, want 500", rec.Code)
	}
	if strings.Contains(rec.Body.String(), "10.0.0.7") {
		t.Errorf("response leaks the internal error: %s", rec.Body)
	}
	if p := decodeProblem(t, rec); p.Code != problem.CodeInternal {
		t.Errorf("code = %q, want %q", p.Code, problem.CodeInternal)
	}
	if !strings.Contains(logs.String(), "10.0.0.7") {
		t.Errorf("internal error was not logged: %q", logs.String())
	}
}
