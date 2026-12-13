package dto

import (
	"encoding/json"
	"testing"

	"github.com/shopspring/decimal"
)

func TestCalculateResponseWritesExactNumbers(t *testing.T) {
	resp := NewCalculateResponse("divide",
		[]decimal.Decimal{decimal.RequireFromString("1"), decimal.RequireFromString("3")},
		decimal.RequireFromString("0.3333333333333333333333333333333333"))

	body, err := json.Marshal(resp)
	if err != nil {
		t.Fatalf("Marshal: %v", err)
	}
	want := `{"operation":"divide","operands":[1,3],"result":0.3333333333333333333333333333333333}`
	if string(body) != want {
		t.Errorf("body = %s, want %s", body, want)
	}
}

func TestCalculateRequestTellsMissingFromEmpty(t *testing.T) {
	tests := []struct {
		body        string
		wantMissing bool
	}{
		{`{}`, true},
		{`{"operands": null}`, true},
		{`{"operands": []}`, false},
	}
	for _, tt := range tests {
		var req CalculateRequest
		if err := json.Unmarshal([]byte(tt.body), &req); err != nil {
			t.Fatalf("Unmarshal(%s): %v", tt.body, err)
		}
		if missing := req.Operands == nil; missing != tt.wantMissing {
			t.Errorf("%s: missing = %v, want %v", tt.body, missing, tt.wantMissing)
		}
	}
}
