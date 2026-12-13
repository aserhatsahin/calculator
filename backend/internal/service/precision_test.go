package service

import (
	"math"
	"testing"
)

func TestMagnitude(t *testing.T) {
	tests := []struct {
		value string
		want  int32
	}{
		{"0", 0},
		{"1", 1},
		{"9.99", 1},
		{"10", 2},
		{"-123.4", 3},
		{"0.5", 0},
		{"0.05", -1},
		{"1e308", 309},
	}
	for _, tt := range tests {
		if got := magnitude(decimalOf(t, tt.value)); got != tt.want {
			t.Errorf("magnitude(%s) = %d, want %d", tt.value, got, tt.want)
		}
	}
}

func TestLog10Abs(t *testing.T) {
	tests := []struct {
		value string
		want  float64
	}{
		{"1000", 3},
		{"-0.01", -2},
		{"2", math.Log10(2)},
		{"1e400", 400},
	}
	for _, tt := range tests {
		if got := log10Abs(decimalOf(t, tt.value)); math.Abs(got-tt.want) > 1e-12 {
			t.Errorf("log10Abs(%s) = %v, want %v", tt.value, got, tt.want)
		}
	}
}

func TestRoundSignificant(t *testing.T) {
	tests := []struct {
		value  string
		digits int32
		want   string
	}{
		{"123456", 3, "123000"},
		{"0.0012345", 2, "0.0012"},
		{"-9.995", 3, "-10"},
		{"0", 5, "0"},
	}
	for _, tt := range tests {
		got := roundSignificant(decimalOf(t, tt.value), tt.digits)
		if want := decimalOf(t, tt.want); !got.Equal(want) {
			t.Errorf("roundSignificant(%s, %d) = %s, want %s", tt.value, tt.digits, got, want)
		}
	}
}
