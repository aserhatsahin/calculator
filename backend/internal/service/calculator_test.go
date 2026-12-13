package service

import (
	"strings"
	"testing"
)

func TestCalculateRejectsUnknownOperations(t *testing.T) {
	runCalculationCases(t, []calculationCase{
		{name: "unknown name", operation: "modulo", operands: []string{"1", "2"}, wantErr: ErrUnknownOperation},
		{name: "empty name", operation: "", operands: []string{"1", "2"}, wantErr: ErrUnknownOperation},
	})
}

func TestCalculateChecksTheOperandCount(t *testing.T) {
	runCalculationCases(t, []calculationCase{
		{name: "too few", operation: "add", operands: []string{"1"}, wantErr: ErrOperandCount},
		{name: "too many", operation: "sqrt", operands: []string{"1", "2"}, wantErr: ErrOperandCount},
		{name: "none", operation: "divide", operands: nil, wantErr: ErrOperandCount},
	})
}

func TestOperandCountErrorExplainsTheArity(t *testing.T) {
	calc := NewCalculator()
	tests := []struct {
		operation string
		operands  []string
		want      string
	}{
		{"add", []string{"1"}, "add takes 2 operands, got 1"},
		{"sqrt", nil, "sqrt takes 1 operand, got 0"},
	}
	for _, tt := range tests {
		_, err := calc.Calculate(tt.operation, decimals(t, tt.operands...))
		if err == nil || !strings.Contains(err.Error(), tt.want) {
			t.Errorf("error = %v, want it to contain %q", err, tt.want)
		}
	}
}

func TestOperationsListsTheCatalogInOrder(t *testing.T) {
	ops := NewCalculator().Operations()

	want := []string{"add", "subtract", "multiply", "divide", "power", "sqrt", "percentage"}
	if len(ops) != len(want) {
		t.Fatalf("got %d operations, want %d", len(ops), len(want))
	}
	for i, op := range ops {
		if op.Name != want[i] {
			t.Errorf("operation %d = %q, want %q", i, op.Name, want[i])
		}
		if op.Symbol == "" || op.Description == "" || op.Arity < 1 || op.apply == nil {
			t.Errorf("operation %q is incomplete: %+v", op.Name, op)
		}
	}
}

func TestOperationsReturnsACopy(t *testing.T) {
	calc := NewCalculator()
	calc.Operations()[0].Name = "changed"
	if calc.Operations()[0].Name != "add" {
		t.Error("changing the returned slice changed the calculator")
	}
}

func TestDuplicateOperationNamesPanic(t *testing.T) {
	defer func() {
		if recover() == nil {
			t.Error("newCalculator accepted two operations with the same name")
		}
	}()
	newCalculator([]Operation{{Name: "add", Arity: 2, apply: add}, {Name: "add", Arity: 2, apply: add}})
}
