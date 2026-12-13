package service

import "testing"

func TestSqrt(t *testing.T) {
	runCalculationCases(t, []calculationCase{
		{name: "perfect square", operation: "sqrt", operands: []string{"81"}, want: "9"},
		{name: "decimal square", operation: "sqrt", operands: []string{"0.0001"}, want: "0.01"},
		{name: "irrational root has 34 digits", operation: "sqrt", operands: []string{"2"}, want: "1.414213562373095048801688724209698"},
		{name: "zero", operation: "sqrt", operands: []string{"0"}, want: "0"},
		{name: "negative", operation: "sqrt", operands: []string{"-4"}, wantErr: ErrNotRealNumber},
	})
}
