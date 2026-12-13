package handler

import (
	"net/http"

	"github.com/aserhatsahin/calculator/backend/internal/dto"
	"github.com/aserhatsahin/calculator/backend/internal/response"
)

// OperationsHandler answers GET /api/v1/operations with the operations the
// service offers, so clients do not have to hard-code them.
type OperationsHandler struct {
	calculator CalculatorService
}

// NewOperationsHandler returns an OperationsHandler backed by calculator.
func NewOperationsHandler(calculator CalculatorService) *OperationsHandler {
	return &OperationsHandler{calculator: calculator}
}

func (h *OperationsHandler) ServeHTTP(w http.ResponseWriter, _ *http.Request) {
	response.JSON(w, http.StatusOK, dto.NewOperationListResponse(h.calculator.Operations()))
}
