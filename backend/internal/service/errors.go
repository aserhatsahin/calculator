package service

import "errors"

// Errors returned by Calculator.Calculate. Match them with errors.Is; the
// wrapping error adds the details, such as which operand was rejected.
var (
	// ErrUnknownOperation means no operation has the requested name.
	ErrUnknownOperation = errors.New("unknown operation")

	// ErrOperandCount means the operation got the wrong number of operands.
	ErrOperandCount = errors.New("wrong number of operands")

	// ErrOperandOutOfRange means an operand is larger in magnitude than MaxMagnitude.
	ErrOperandOutOfRange = errors.New("operand out of range")

	// ErrDivisionByZero is returned for x ÷ 0 and for 0 raised to a negative power.
	ErrDivisionByZero = errors.New("division by zero")

	// ErrNotRealNumber means the result is not a real number, as in √-4 or (-8) ^ 0.5.
	ErrNotRealNumber = errors.New("result is not a real number")

	// ErrResultOutOfRange means the result is larger in magnitude than MaxMagnitude.
	ErrResultOutOfRange = errors.New("result out of range")
)
