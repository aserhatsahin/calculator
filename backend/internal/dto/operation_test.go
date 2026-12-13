package dto

import (
	"testing"

	"github.com/aserhatsahin/calculator/backend/internal/service"
)

func TestNewOperationListResponse(t *testing.T) {
	got := NewOperationListResponse([]service.Operation{
		{Name: "add", Symbol: "+", Arity: 2, Description: "Sum"},
		{Name: "sqrt", Symbol: "√", Arity: 1, Description: "Root"},
	})
	want := []OperationResponse{
		{Name: "add", Symbol: "+", Arity: 2, Description: "Sum"},
		{Name: "sqrt", Symbol: "√", Arity: 1, Description: "Root"},
	}
	if len(got.Operations) != len(want) {
		t.Fatalf("got %d operations, want %d", len(got.Operations), len(want))
	}
	for i := range want {
		if got.Operations[i] != want[i] {
			t.Errorf("operation %d = %+v, want %+v", i, got.Operations[i], want[i])
		}
	}
}
