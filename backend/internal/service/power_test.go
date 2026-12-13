package service

import "testing"

func TestPower(t *testing.T) {
	runCalculationCases(t, []calculationCase{
		{name: "integer exponent", operation: "power", operands: []string{"2", "10"}, want: "1024"},
		{name: "decimal base is exact", operation: "power", operands: []string{"1.1", "2"}, want: "1.21"},
		{name: "negative exponent", operation: "power", operands: []string{"2", "-2"}, want: "0.25"},
		{name: "negative base, odd exponent", operation: "power", operands: []string{"-2", "3"}, want: "-8"},
		{name: "negative base, even exponent", operation: "power", operands: []string{"-2", "4"}, want: "16"},
		{name: "fractional exponent, exact root", operation: "power", operands: []string{"9", "0.5"}, want: "3"},
		{name: "fractional exponent keeps 15 digits", operation: "power", operands: []string{"2", "0.5"}, want: "1.41421356237310"},
		{name: "zero to the zero is one", operation: "power", operands: []string{"0", "0"}, want: "1"},
		{name: "zero to a positive power", operation: "power", operands: []string{"0", "5"}, want: "0"},
		{name: "anything to the zero is one", operation: "power", operands: []string{"-7.5", "0"}, want: "1"},
		{name: "one to a huge power", operation: "power", operands: []string{"1", "1e300"}, want: "1"},
		{name: "minus one to a huge even power", operation: "power", operands: []string{"-1", "1e300"}, want: "1"},
		{name: "minus one to an odd power", operation: "power", operands: []string{"-1", "7"}, want: "-1"},
		{name: "small base to a huge power underflows", operation: "power", operands: []string{"0.5", "100000"}, want: "0"},
		{name: "largest power of ten", operation: "power", operands: []string{"10", "308"}, want: "1e308"},

		{name: "zero to a negative power", operation: "power", operands: []string{"0", "-1"}, wantErr: ErrDivisionByZero},
		{name: "negative base, fractional exponent", operation: "power", operands: []string{"-8", "0.5"}, wantErr: ErrNotRealNumber},
		{name: "overflow", operation: "power", operands: []string{"10", "309"}, wantErr: ErrResultOutOfRange},
		{name: "huge exponent is rejected up front", operation: "power", operands: []string{"2", "1e300"}, wantErr: ErrResultOutOfRange},
		{name: "fractional exponent overflow", operation: "power", operands: []string{"1e300", "1.5"}, wantErr: ErrResultOutOfRange},
	})
}
