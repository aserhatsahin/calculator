// Package dto defines the JSON bodies the API reads and writes.
package dto

import (
	"encoding/json"

	"github.com/shopspring/decimal"
)

// CalculateRequest is the body of POST /api/v1/operations/{name}.
type CalculateRequest struct {
	// Operands is a pointer so that a missing field and null can be told
	// apart from an empty array. Each operand stays raw until it is checked
	// to be a JSON number.
	Operands *[]json.RawMessage `json:"operands"`
}

// CalculateResponse is the result of a calculation. Numbers are written as
// JSON number literals, digit for digit.
type CalculateResponse struct {
	Operation string        `json:"operation"`
	Operands  []json.Number `json:"operands"`
	Result    json.Number   `json:"result"`
}

// NewCalculateResponse builds the response for a finished calculation.
func NewCalculateResponse(operation string, operands []decimal.Decimal, result decimal.Decimal) CalculateResponse {
	numbers := make([]json.Number, len(operands))
	for i, operand := range operands {
		numbers[i] = json.Number(operand.String())
	}
	return CalculateResponse{
		Operation: operation,
		Operands:  numbers,
		Result:    json.Number(result.String()),
	}
}
