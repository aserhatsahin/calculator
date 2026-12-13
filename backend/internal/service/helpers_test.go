package service

import (
	"errors"
	"testing"

	"github.com/shopspring/decimal"
)

// calculationCase is one row of a table-driven calculation test.
type calculationCase struct {
	name      string
	operation string
	operands  []string
	want      string // the expected result, when wantErr is nil
	wantErr   error
}

func runCalculationCases(t *testing.T, cases []calculationCase) {
	t.Helper()
	calc := NewCalculator()
	for _, tc := range cases {
		t.Run(tc.name, func(t *testing.T) {
			got, err := calc.Calculate(tc.operation, decimals(t, tc.operands...))
			if tc.wantErr != nil {
				if !errors.Is(err, tc.wantErr) {
					t.Fatalf("%s%v = %s, %v; want error %v", tc.operation, tc.operands, got, err, tc.wantErr)
				}
				return
			}
			if err != nil {
				t.Fatalf("%s%v: unexpected error %v", tc.operation, tc.operands, err)
			}
			if want := decimalOf(t, tc.want); !got.Equal(want) {
				t.Errorf("%s%v = %s, want %s", tc.operation, tc.operands, got, want)
			}
		})
	}
}

func decimalOf(t *testing.T, s string) decimal.Decimal {
	t.Helper()
	d, err := decimal.NewFromString(s)
	if err != nil {
		t.Fatalf("invalid decimal %q in test: %v", s, err)
	}
	return d
}

func decimals(t *testing.T, ss ...string) []decimal.Decimal {
	t.Helper()
	out := make([]decimal.Decimal, len(ss))
	for i, s := range ss {
		out[i] = decimalOf(t, s)
	}
	return out
}
