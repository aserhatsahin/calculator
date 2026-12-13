package handler

import (
	"log/slog"
	"net/http"

	"github.com/aserhatsahin/calculator/backend/internal/dto"
	"github.com/aserhatsahin/calculator/backend/internal/problem"
	"github.com/aserhatsahin/calculator/backend/internal/response"
)

// CalculateHandler answers POST /api/v1/operations/{name}: it runs the named
// operation on the operands in the request body.
type CalculateHandler struct {
	calculator CalculatorService
	known      map[string]bool
	logger     *slog.Logger
}

// NewCalculateHandler returns a CalculateHandler backed by calculator.
// Unexpected service errors are logged to logger.
func NewCalculateHandler(calculator CalculatorService, logger *slog.Logger) *CalculateHandler {
	known := make(map[string]bool)
	for _, op := range calculator.Operations() {
		known[op.Name] = true
	}
	return &CalculateHandler{calculator: calculator, known: known, logger: logger}
}

func (h *CalculateHandler) ServeHTTP(w http.ResponseWriter, r *http.Request) {
	name := r.PathValue("name")
	if !h.known[name] {
		// Checked before the body, so a wrong URL is reported as such.
		response.Problem(w, r, problem.New(http.StatusNotFound, problem.CodeUnknownOperation,
			"there is no operation named "+name))
		return
	}

	operands, p := decodeOperands(w, r)
	if p != nil {
		response.Problem(w, r, *p)
		return
	}

	result, err := h.calculator.Calculate(name, operands)
	if err != nil {
		p := problemFromServiceError(err)
		if p.Status >= http.StatusInternalServerError {
			h.logger.ErrorContext(r.Context(), "calculation failed", "operation", name, "error", err)
		}
		response.Problem(w, r, p)
		return
	}

	response.JSON(w, http.StatusOK, dto.NewCalculateResponse(name, operands, result))
}
