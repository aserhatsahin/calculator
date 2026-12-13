package service

import (
	"math/big"

	"github.com/shopspring/decimal"
)

// bigFloatBits is the working precision of math/big computations, well
// above the ~113 bits that SignificantDigits needs.
const bigFloatBits = 256

func toBigFloat(d decimal.Decimal, bits uint) *big.Float {
	f, _, err := big.ParseFloat(d.String(), 10, bits, big.ToNearestEven)
	if err != nil {
		// decimal.String always returns a plain decimal literal.
		panic("service: decimal to big.Float: " + err.Error())
	}
	return f
}

func fromBigFloat(f *big.Float) decimal.Decimal {
	d, err := decimal.NewFromString(f.Text('e', SignificantDigits+4))
	if err != nil {
		// big.Float.Text with the 'e' format is always parsable.
		panic("service: big.Float to decimal: " + err.Error())
	}
	return d
}
