package problem

import (
	"net/http"
	"testing"
)

func TestNew(t *testing.T) {
	got := New(http.StatusUnprocessableEntity, CodeDivisionByZero, "cannot divide by zero")
	want := Details{
		Type:   "about:blank",
		Title:  "Unprocessable Entity",
		Status: http.StatusUnprocessableEntity,
		Detail: "cannot divide by zero",
		Code:   CodeDivisionByZero,
	}
	if got != want {
		t.Errorf("New() = %+v, want %+v", got, want)
	}
}

func TestAllCodesAreUnique(t *testing.T) {
	seen := make(map[string]bool)
	for _, code := range AllCodes {
		if seen[code] {
			t.Errorf("code %q is listed twice", code)
		}
		seen[code] = true
	}
}
