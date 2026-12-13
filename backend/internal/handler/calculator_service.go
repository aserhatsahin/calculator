// Package handler turns HTTP requests into calls on the calculator service
// and the service's results and errors into HTTP responses.
package handler

import (
	"github.com/aserhatsahin/calculator/backend/internal/service"
	"github.com/shopspring/decimal"
)

// CalculatorService is what the handlers need from the service layer.
// Handlers depend on this interface rather than on *service.Calculator, so
// they can be tested with a fake.
type CalculatorService interface {
	Operations() []service.Operation
	Calculate(name string, operands []decimal.Decimal) (decimal.Decimal, error)
}
