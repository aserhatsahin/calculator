package service

import (
	"fmt"
	"math/big"

	"github.com/shopspring/decimal"
)

// sqrt returns the square root of operands[0], computed with math/big.
func sqrt(operands []decimal.Decimal) (decimal.Decimal, error) {
	radicand := operands[0]
	switch {
	case radicand.IsNegative():
		return decimal.Zero, fmt.Errorf("%w: a negative number has no real square root", ErrNotRealNumber)
	case radicand.IsZero():
		return decimal.Zero, nil
	}
	root := new(big.Float).SetPrec(bigFloatBits).Sqrt(toBigFloat(radicand, bigFloatBits))
	return fromBigFloat(root), nil
}
