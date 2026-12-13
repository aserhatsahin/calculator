package service

import (
	"fmt"

	"github.com/shopspring/decimal"
)

var hundred = decimal.NewFromInt(100)

func add(operands []decimal.Decimal) (decimal.Decimal, error) {
	return operands[0].Add(operands[1]), nil
}

func subtract(operands []decimal.Decimal) (decimal.Decimal, error) {
	return operands[0].Sub(operands[1]), nil
}

func multiply(operands []decimal.Decimal) (decimal.Decimal, error) {
	return operands[0].Mul(operands[1]), nil
}

func divide(operands []decimal.Decimal) (decimal.Decimal, error) {
	dividend, divisor := operands[0], operands[1]
	if divisor.IsZero() {
		return decimal.Zero, fmt.Errorf("%w: cannot divide by zero", ErrDivisionByZero)
	}
	// The quotient's magnitude is at least magnitude(dividend) - magnitude(divisor),
	// so this many decimal places always keeps every significant digit.
	places := max(SignificantDigits-(magnitude(dividend)-magnitude(divisor))+2, 0)
	return dividend.DivRound(divisor, places), nil
}

// percentage returns operands[1] percent of operands[0]: 200, 15 → 30.
func percentage(operands []decimal.Decimal) (decimal.Decimal, error) {
	return operands[0].Mul(operands[1]).Div(hundred), nil
}
