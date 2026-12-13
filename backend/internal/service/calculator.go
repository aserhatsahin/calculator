// Package service holds the calculator's business logic: the operations,
// their precision rules and their errors. It knows nothing about HTTP.
//
// Numbers are arbitrary-precision decimals, so 0.1 + 0.2 is exactly 0.3.
// Results are rounded to SignificantDigits, and operands and results are
// limited to ±MaxMagnitude.
package service

import (
	"fmt"
	"slices"

	"github.com/shopspring/decimal"
)

// Calculator runs arithmetic operations. It is stateless and safe for
// concurrent use.
type Calculator struct {
	operations []Operation
	byName     map[string]Operation
}

// NewCalculator returns a Calculator that offers the built-in operations.
func NewCalculator() *Calculator {
	return newCalculator(builtinOperations())
}

func newCalculator(operations []Operation) *Calculator {
	byName := make(map[string]Operation, len(operations))
	for _, op := range operations {
		if _, duplicate := byName[op.Name]; duplicate {
			panic("service: two operations are named " + op.Name)
		}
		byName[op.Name] = op
	}
	return &Calculator{operations: operations, byName: byName}
}

// Operations lists the available operations in display order.
func (c *Calculator) Operations() []Operation {
	return slices.Clone(c.operations)
}

// Calculate runs the named operation on the operands. The returned error
// wraps one of the errors declared in this package.
func (c *Calculator) Calculate(name string, operands []decimal.Decimal) (decimal.Decimal, error) {
	op, ok := c.byName[name]
	if !ok {
		return decimal.Zero, fmt.Errorf("%w: %q", ErrUnknownOperation, name)
	}
	if len(operands) != op.Arity {
		return decimal.Zero, fmt.Errorf("%w: %s takes %s, got %d",
			ErrOperandCount, op.Name, countOperands(op.Arity), len(operands))
	}

	operands, err := normalizeOperands(operands)
	if err != nil {
		return decimal.Zero, err
	}
	result, err := op.apply(operands)
	if err != nil {
		return decimal.Zero, err
	}
	return normalizeResult(result)
}

func countOperands(n int) string {
	if n == 1 {
		return "1 operand"
	}
	return fmt.Sprintf("%d operands", n)
}
