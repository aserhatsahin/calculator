package service

import (
	"fmt"

	"github.com/shopspring/decimal"
)

const (
	// MaxMagnitudeText is MaxMagnitude written out.
	MaxMagnitudeText = "1.7976931348623157e308"

	// maxMagnitudeExponent is magnitude(MaxMagnitude).
	maxMagnitudeExponent = 309

	// underflowMagnitude: values below 1e-308 in magnitude count as zero,
	// the same floor a float64 client has.
	underflowMagnitude = -308
)

// MaxMagnitude bounds operands and results to the float64 range, so every
// number the service accepts or returns can be read by any JSON client.
var MaxMagnitude = decimal.RequireFromString(MaxMagnitudeText)

// normalizeOperands rejects operands above MaxMagnitude and turns operands
// below the underflow floor into zero. It compares magnitudes first, so a
// value such as 1e100000000 is rejected without being expanded.
func normalizeOperands(operands []decimal.Decimal) ([]decimal.Decimal, error) {
	normalized := make([]decimal.Decimal, len(operands))
	for i, v := range operands {
		switch m := magnitude(v); {
		case m > maxMagnitudeExponent || (m == maxMagnitudeExponent && v.Abs().GreaterThan(MaxMagnitude)):
			return nil, fmt.Errorf("%w: operand %d must be between -%s and %s",
				ErrOperandOutOfRange, i+1, MaxMagnitudeText, MaxMagnitudeText)
		case m <= underflowMagnitude:
			normalized[i] = decimal.Zero
		default:
			normalized[i] = v
		}
	}
	return normalized, nil
}

// normalizeResult rounds a result to SignificantDigits, turns values below
// the underflow floor into zero and rejects values above MaxMagnitude.
func normalizeResult(result decimal.Decimal) (decimal.Decimal, error) {
	if magnitude(result) <= underflowMagnitude {
		return decimal.Zero, nil
	}
	result = roundSignificant(result, SignificantDigits)
	if result.Abs().GreaterThan(MaxMagnitude) {
		return decimal.Zero, fmt.Errorf("%w: the result is larger than %s", ErrResultOutOfRange, MaxMagnitudeText)
	}
	return result, nil
}
