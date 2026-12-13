package handler

import (
	"errors"
	"net/http"

	"github.com/aserhatsahin/calculator/backend/internal/problem"
	"github.com/aserhatsahin/calculator/backend/internal/service"
)

var serviceErrorProblems = []struct {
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
}

// problemFromServiceError maps a service error to problem details. The
// service's error messages are written for API clients, so they become the
// detail. Any other error is a 500 whose detail reveals nothing internal.
func problemFromServiceError(err error) problem.Details {
	for _, m := range serviceErrorProblems {
		if errors.Is(err, m.err) {
			return problem.New(m.status, m.code, err.Error())
		}
	}
	return problem.New(http.StatusInternalServerError, problem.CodeInternal,
		"the server could not complete the calculation")
}
