package service

import (
	"math"
	"math/big"
	"strconv"

	"github.com/shopspring/decimal"
)

const (
	// SignificantDigits is the precision of every result. It matches IEEE 754
	// decimal128: 1 ÷ 3 stays finite while 0.1 + 0.2 stays exact.
	SignificantDigits = 34

	// floatDigits is the precision of results computed with float64 (powers
	// with a fractional exponent): the digits a float64 carries reliably.
	floatDigits = 15
)

// magnitude returns m such that 10^(m-1) <= |d| < 10^m, and 0 for zero.
// It reads only the digit count and the exponent, so it is cheap even for
// values with huge exponents.
func magnitude(d decimal.Decimal) int32 {
	if d.IsZero() {
		return 0
	}
	digits := len(new(big.Int).Abs(d.Coefficient()).String())
	return int32(digits) + d.Exponent()
}

// log10Abs approximates log10(|d|) without converting d to float64, so it
// also works outside the float64 range. d must not be zero.
func log10Abs(d decimal.Decimal) float64 {
	digits := new(big.Int).Abs(d.Coefficient()).String()
	if len(digits) > 17 {
		digits = digits[:17]
	}
	leading, _ := strconv.ParseFloat("0."+digits, 64)
	return float64(magnitude(d)) + math.Log10(leading)
}

// roundSignificant rounds d to the given number of significant digits.
func roundSignificant(d decimal.Decimal, digits int32) decimal.Decimal {
	if d.IsZero() {
		return d
	}
	return d.Round(digits - magnitude(d))
}
