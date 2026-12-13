package service

// builtinOperations returns the operations the calculator offers, in the
// order clients should display them.
func builtinOperations() []Operation {
	return []Operation{
		{Name: "add", Symbol: "+", Arity: 2, Description: "Sum of the two operands", apply: add},
		{Name: "subtract", Symbol: "−", Arity: 2, Description: "First operand minus the second", apply: subtract},
		{Name: "multiply", Symbol: "×", Arity: 2, Description: "Product of the two operands", apply: multiply},
		{Name: "divide", Symbol: "÷", Arity: 2, Description: "First operand divided by the second", apply: divide},
		{Name: "power", Symbol: "^", Arity: 2, Description: "First operand raised to the power of the second", apply: power},
		{Name: "sqrt", Symbol: "√", Arity: 1, Description: "Square root of the operand", apply: sqrt},
		{Name: "percentage", Symbol: "%", Arity: 2, Description: "Second operand percent of the first: 200, 15 → 30", apply: percentage},
	}
}
