package problem

// Codes are part of the API contract; api/openapi.yaml lists every one.
const (
	// Request errors.
	CodeUnsupportedMediaType = "unsupported_media_type"
	CodeEmptyBody            = "empty_body"
	CodeBodyTooLarge         = "body_too_large"
	CodeInvalidJSON          = "invalid_json"
	CodeUnknownField         = "unknown_field"
	CodeMissingOperands      = "missing_operands"
	CodeInvalidOperand       = "invalid_operand"
	CodeWrongOperandCount    = "wrong_operand_count"
	CodeOperandOutOfRange    = "operand_out_of_range"

	// Routing errors.
	CodeUnknownOperation = "unknown_operation"
	CodeNotFound         = "not_found"
	CodeMethodNotAllowed = "method_not_allowed"

	// Calculation errors.
	CodeDivisionByZero   = "division_by_zero"
	CodeNotRealNumber    = "not_a_real_number"
	CodeResultOutOfRange = "result_out_of_range"

	// Server errors.
	CodeInternal = "internal_error"
)

// AllCodes lists every code, for documentation checks.
var AllCodes = []string{
	CodeUnsupportedMediaType, CodeEmptyBody, CodeBodyTooLarge, CodeInvalidJSON,
	CodeUnknownField, CodeMissingOperands, CodeInvalidOperand, CodeWrongOperandCount,
	CodeOperandOutOfRange, CodeUnknownOperation, CodeNotFound, CodeMethodNotAllowed,
	CodeDivisionByZero, CodeNotRealNumber, CodeResultOutOfRange, CodeInternal,
}
