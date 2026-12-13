package service

import (
	"errors"
	"strings"
	"testing"

	"github.com/shopspring/decimal"
)

func TestOperandLimits(t *testing.T) {
	runCalculationCases(t, []calculationCase{
		{name: "largest operand is accepted", operation: "add", operands: []string{MaxMagnitudeText, "0"}, want: MaxMagnitudeText},
		{name: "operand just above the range", operation: "add", operands: []string{"1.7976931348623158e308", "0"}, wantErr: ErrOperandOutOfRange},
		{name: "negative operand below the range", operation: "add", operands: []string{"1", "-1e309"}, wantErr: ErrOperandOutOfRange},
		{name: "operand below the underflow floor counts as zero", operation: "add", operands: []string{"1e-400", "2"}, want: "2"},
	})
}

func TestResultLimits(t *testing.T) {
	runCalculationCases(t, []calculationCase{
		{name: "result below the underflow floor is zero", operation: "multiply", operands: []string{"1e-200", "1e-200"}, want: "0"},
		{name: "result is rounded to 34 digits", operation: "add", operands: []string{"1e40", "1"}, want: "1e40"},
	})
}

// Values with extreme exponents can only be built in code (the decimal
// parser rejects them), but they must still be handled cheaply.
func TestExtremeExponents(t *testing.T) {
	calc := NewCalculator()

	_, err := calc.Calculate("multiply", []decimal.Decimal{decimal.New(1, 100_000_000), decimal.New(1, 0)})
	if !errors.Is(err, ErrOperandOutOfRange) {
		t.Errorf("huge operand: error = %v, want %v", err, ErrOperandOutOfRange)
	}

	got, err := calc.Calculate("add", []decimal.Decimal{decimal.New(1, -100_000_000), decimal.New(2, 0)})
	if err != nil || !got.Equal(decimal.New(2, 0)) {
		t.Errorf("tiny operand: got %s, %v; want 2", got, err)
	}
}

func TestOperandOutOfRangeNamesTheOperand(t *testing.T) {
	_, err := NewCalculator().Calculate("add", decimals(t, "1", "2e400"))
	if want := "operand 2 must be between"; err == nil || !strings.Contains(err.Error(), want) {
		t.Errorf("error = %v, want it to contain %q", err, want)
	}
}
