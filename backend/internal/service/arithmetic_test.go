package service

import "testing"

func TestAdd(t *testing.T) {
	runCalculationCases(t, []calculationCase{
		{name: "integers", operation: "add", operands: []string{"2", "3"}, want: "5"},
		{name: "decimal fractions are exact", operation: "add", operands: []string{"0.1", "0.2"}, want: "0.3"},
		{name: "negatives", operation: "add", operands: []string{"-1.5", "-2.25"}, want: "-3.75"},
		{name: "opposites give zero", operation: "add", operands: []string{"5", "-5"}, want: "0"},
		{name: "overflow", operation: "add", operands: []string{MaxMagnitudeText, "1e308"}, wantErr: ErrResultOutOfRange},
	})
}

func TestSubtract(t *testing.T) {
	runCalculationCases(t, []calculationCase{
		{name: "integers", operation: "subtract", operands: []string{"10", "4"}, want: "6"},
		{name: "decimal fractions are exact", operation: "subtract", operands: []string{"0.3", "0.1"}, want: "0.2"},
		{name: "below zero", operation: "subtract", operands: []string{"1", "2.5"}, want: "-1.5"},
	})
}

func TestMultiply(t *testing.T) {
	runCalculationCases(t, []calculationCase{
		{name: "integers", operation: "multiply", operands: []string{"6", "7"}, want: "42"},
		{name: "decimals are exact", operation: "multiply", operands: []string{"1.1", "1.1"}, want: "1.21"},
		{name: "by zero", operation: "multiply", operands: []string{"-5", "0"}, want: "0"},
		{name: "overflow", operation: "multiply", operands: []string{"1e200", "1e200"}, wantErr: ErrResultOutOfRange},
	})
}

func TestDivide(t *testing.T) {
	runCalculationCases(t, []calculationCase{
		{name: "evenly", operation: "divide", operands: []string{"10", "4"}, want: "2.5"},
		{name: "one third", operation: "divide", operands: []string{"1", "3"}, want: "0.3333333333333333333333333333333333"},
		{name: "rounds the last digit", operation: "divide", operands: []string{"2", "3"}, want: "0.6666666666666666666666666666666667"},
		{name: "tiny by huge keeps its digits", operation: "divide", operands: []string{"1e-200", "3e100"}, want: "3.333333333333333333333333333333333e-301"},
		{name: "negative", operation: "divide", operands: []string{"-9", "3"}, want: "-3"},
		{name: "zero dividend", operation: "divide", operands: []string{"0", "7"}, want: "0"},
		{name: "by zero", operation: "divide", operands: []string{"5", "0"}, wantErr: ErrDivisionByZero},
		{name: "zero by zero", operation: "divide", operands: []string{"0", "0"}, wantErr: ErrDivisionByZero},
		{name: "overflow", operation: "divide", operands: []string{"1e300", "1e-300"}, wantErr: ErrResultOutOfRange},
	})
}

func TestPercentage(t *testing.T) {
	runCalculationCases(t, []calculationCase{
		{name: "of an integer", operation: "percentage", operands: []string{"200", "15"}, want: "30"},
		{name: "of a decimal", operation: "percentage", operands: []string{"19.99", "10"}, want: "1.999"},
		{name: "over one hundred percent", operation: "percentage", operands: []string{"50", "250"}, want: "125"},
		{name: "negative percent", operation: "percentage", operands: []string{"80", "-25"}, want: "-20"},
	})
}
