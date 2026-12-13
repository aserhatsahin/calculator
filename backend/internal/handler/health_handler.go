package handler

import (
	"net/http"

	"github.com/aserhatsahin/calculator/backend/internal/dto"
	"github.com/aserhatsahin/calculator/backend/internal/response"
)

// HealthHandler answers GET /healthz: the process is up and serving.
type HealthHandler struct{}

// NewHealthHandler returns a HealthHandler.
func NewHealthHandler() *HealthHandler {
	return &HealthHandler{}
}

func (h *HealthHandler) ServeHTTP(w http.ResponseWriter, _ *http.Request) {
	response.JSON(w, http.StatusOK, dto.HealthResponse{Status: "ok"})
}
