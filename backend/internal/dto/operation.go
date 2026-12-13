package dto

import "github.com/aserhatsahin/calculator/backend/internal/service"

// OperationResponse describes one operation in GET /api/v1/operations.
type OperationResponse struct {
	Name        string `json:"name"`
	Symbol      string `json:"symbol"`
	Arity       int    `json:"arity"`
	Description string `json:"description"`
}

// OperationListResponse is the body of GET /api/v1/operations.
type OperationListResponse struct {
	Operations []OperationResponse `json:"operations"`
}

// NewOperationListResponse converts the service's operations to their
// JSON form, keeping their order.
func NewOperationListResponse(operations []service.Operation) OperationListResponse {
	list := make([]OperationResponse, len(operations))
	for i, op := range operations {
		list[i] = OperationResponse{
			Name:        op.Name,
			Symbol:      op.Symbol,
			Arity:       op.Arity,
			Description: op.Description,
		}
	}
	return OperationListResponse{Operations: list}
}
