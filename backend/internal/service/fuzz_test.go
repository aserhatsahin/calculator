package service

import (
	"errors"
	"math/big"
	"strings"
	"testing"

	"github.com/shopspring/decimal"
)

// FuzzCalculate checks what must hold for any input: no panic, either an
// expected error or a result within MaxMagnitude with at most
// SignificantDigits significant digits.
func FuzzCalculate(f *testing.F) {
	seeds := [][2]string{
		{"0.1", "0.2"}, {"1", "3"}, {"-8", "0.5"}, {"0", "-1"}, {"1e308", "10"},
		{"1e-300", "1e300"}, {"2", "1e300"}, {"0.999999999", "123456789"}, {"-1.5", "-3"},
	}
	for _, s := range seeds {
		f.Add(s[0], s[1])
	}

	expected := []error{ErrDivisionByZero, ErrNotRealNumber, ErrResultOutOfRange, ErrOperandOutOfRange}
	calc := NewCalculator()

	f.Fuzz(func(t *testing.T, a, b string) {
		x, errX := decimal.NewFromString(a)
		y, errY := decimal.NewFromString(b)
		if errX != nil || errY != nil {
			t.Skip()
		}

		for _, op := range calc.Operations() {
			operands := []decimal.Decimal{x, y}[:op.Arity]
			got, err := calc.Calculate(op.Name, operands)
			if err != nil {
				if !isAnyOf(err, expected) {
					t.Fatalf("%s(%s, %s): unexpected error %v", op.Name, a, b, err)
				}
				continue
			}
			if got.Abs().GreaterThan(MaxMagnitude) {
				t.Fatalf("%s(%s, %s) = %s is outside MaxMagnitude", op.Name, a, b, got)
			}
			if n := significantDigits(got); n > SignificantDigits {
				t.Fatalf("%s(%s, %s) = %s has %d significant digits", op.Name, a, b, got, n)
			}
		}
	})
}

func isAnyOf(err error, targets []error) bool {
	for _, target := range targets {
		if errors.Is(err, target) {
			return true
		}
	}
	return false
}

func significantDigits(d decimal.Decimal) int {
	return len(strings.TrimRight(new(big.Int).Abs(d.Coefficient()).String(), "0"))
}
