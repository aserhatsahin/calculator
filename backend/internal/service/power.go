package service

import (
	"fmt"
	"math"
	"math/big"

	"github.com/shopspring/decimal"
)

var (
	one = decimal.NewFromInt(1)
	two = decimal.NewFromInt(2)
)

// power returns operands[0] raised to operands[1]. Integer exponents are
// computed with math/big, so 1.1 ^ 2 is exactly 1.21; fractional exponents
// go through float64 and keep floatDigits. By convention 0 ^ 0 is 1.
func power(operands []decimal.Decimal) (decimal.Decimal, error) {
	base, exponent := operands[0], operands[1]

	switch {
	case exponent.IsZero():
		return one, nil
	case base.IsZero() && exponent.IsNegative():
		return decimal.Zero, fmt.Errorf("%w: zero cannot be raised to a negative power", ErrDivisionByZero)
	case base.IsZero():
		return decimal.Zero, nil
	case base.IsNegative() && !exponent.IsInteger():
		return decimal.Zero, fmt.Errorf("%w: a negative number cannot be raised to a fractional power", ErrNotRealNumber)
	case base.Abs().Equal(one):
		return powerOfOne(base, exponent), nil
	}

	// Estimate the size of the result first, so that a huge exponent is
	// rejected without computing a huge number.
	estimate := exponent.InexactFloat64() * log10Abs(base)
	if estimate > maxMagnitudeExponent+1 {
		return decimal.Zero, fmt.Errorf("%w: the result is larger than %s", ErrResultOutOfRange, MaxMagnitudeText)
	}
	if estimate < underflowMagnitude-2 {
		return decimal.Zero, nil
	}

	if exponent.IsInteger() {
		return integerPower(base, exponent.BigInt()), nil
	}
	return fractionalPower(base, exponent)
}

// powerOfOne handles a base of 1 or -1, which stays ±1 for any exponent.
// Handling it apart keeps exponents like 1e300 away from the size estimate.
func powerOfOne(base, exponent decimal.Decimal) decimal.Decimal {
	if base.IsNegative() && !exponent.Mod(two).IsZero() {
		return base
	}
	return one
}

// integerPower computes base ^ n by repeated squaring. Each squaring can
// double the relative error, so the working precision grows with the bit
// length of n to keep the result accurate.
func integerPower(base decimal.Decimal, n *big.Int) decimal.Decimal {
	negative := n.Sign() < 0
	n = new(big.Int).Abs(n)
	bits := uint(bigFloatBits + n.BitLen())

	result := new(big.Float).SetPrec(bits).SetInt64(1)
	square := toBigFloat(base, bits)
	for i := range n.BitLen() {
		if n.Bit(i) == 1 {
			result.Mul(result, square)
		}
		if i < n.BitLen()-1 {
			square.Mul(square, square)
		}
	}
	if negative {
		result.Quo(new(big.Float).SetPrec(bits).SetInt64(1), result)
	}
	return fromBigFloat(result)
}

func fractionalPower(base, exponent decimal.Decimal) (decimal.Decimal, error) {
	result := math.Pow(base.InexactFloat64(), exponent.InexactFloat64())
	if math.IsInf(result, 0) {
		return decimal.Zero, fmt.Errorf("%w: the result is larger than %s", ErrResultOutOfRange, MaxMagnitudeText)
	}
	return roundSignificant(decimal.NewFromFloat(result), floatDigits), nil
}
