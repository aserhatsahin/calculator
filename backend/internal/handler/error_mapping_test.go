package handler

import (
	"errors"
	"fmt"
	"net/http"
	"testing"

	"github.com/aserhatsahin/calculator/backend/internal/problem"
	"github.com/aserhatsahin/calculator/backend/internal/service"
)

func TestProblemFromServiceError(t *testing.T) {
	tests := []struct {
		err    error
		status int
		code   string
	}{
		{service.ErrUnknownOperation, http.StatusNotFound, problem.CodeUnknownOperation},
		{service.ErrOperandCount, http.StatusBadRequest, problem.CodeWrongOperandCount},
		{service.ErrOperandOutOfRange, http.StatusBadRequest, problem.CodeOperandOutOfRange},
		{service.ErrDivisionByZero, http.StatusUnprocessableEntity, problem.CodeDivisionByZero},
		{service.ErrNotRealNumber, http.StatusUnprocessableEntity, problem.CodeNotRealNumber},
		{service.ErrResultOutOfRange, http.StatusUnprocessableEntity, problem.CodeResultOutOfRange},
		{errors.New("disk on fire"), http.StatusInternalServerError, problem.CodeInternal},
	}
	for _, tt := range tests {
		t.Run(tt.code, func(t *testing.T) {
			wrapped := fmt.Errorf("%w: some detail", tt.err)
			p := problemFromServiceError(wrapped)
			if p.Status != tt.status || p.Code != tt.code {
				t.Errorf("got %d %q, want %d %q", p.Status, p.Code, tt.status, tt.code)
			}
		})
	}
}

func TestProblemFromServiceErrorKeepsTheServiceMessage(t *testing.T) {
	err := fmt.Errorf("%w: cannot divide by zero", service.ErrDivisionByZero)
	if p := problemFromServiceError(err); p.Detail != err.Error() {
		t.Errorf("detail = %q, want %q", p.Detail, err.Error())
	}
}
