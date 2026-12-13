package service

import "github.com/shopspring/decimal"

// Operation is an arithmetic operation the calculator can perform.
type Operation struct {
	// Name identifies the operation, for example "divide".
	Name string
	// Symbol is how the operation is written, for example "÷".
	Symbol string
	// Arity is the number of operands the operation takes.
	Arity int
	// Description says what the operation computes.
	Description string

	apply applyFunc
}

// applyFunc computes an operation. The Calculator has already checked the
// number of operands and their range, and rounds the result afterwards.
type applyFunc func(operands []decimal.Decimal) (decimal.Decimal, error)
