package handler

import (
	"bytes"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"mime"
	"net/http"
	"strings"

	"github.com/aserhatsahin/calculator/backend/internal/dto"
	"github.com/aserhatsahin/calculator/backend/internal/problem"
	"github.com/shopspring/decimal"
)

// maxBodyBytes caps request bodies. Two operands need far less; the cap
// stops a single request from holding an arbitrary amount of memory.
const maxBodyBytes = 4 << 10

// decodeOperands reads a dto.CalculateRequest strictly: JSON content type,
// a single object, no unknown fields, and every operand a JSON number.
func decodeOperands(w http.ResponseWriter, r *http.Request) ([]decimal.Decimal, *problem.Details) {
	if p := checkContentType(r); p != nil {
		return nil, p
	}

	decoder := json.NewDecoder(http.MaxBytesReader(w, r.Body, maxBodyBytes))
	decoder.DisallowUnknownFields()

	var req dto.CalculateRequest
	if err := decoder.Decode(&req); err != nil {
		return nil, problemFromDecodeError(err)
	}
	if _, err := decoder.Token(); !errors.Is(err, io.EOF) {
		return nil, problemFromTrailingData(err)
	}
	if req.Operands == nil {
		return nil, newProblem(http.StatusBadRequest, problem.CodeMissingOperands, `the "operands" field is required`)
	}

	operands := make([]decimal.Decimal, len(*req.Operands))
	for i, raw := range *req.Operands {
		operand, err := parseOperand(raw)
		if err != nil {
			return nil, newProblem(http.StatusBadRequest, problem.CodeInvalidOperand, fmt.Sprintf("operand %d %v", i+1, err))
		}
		operands[i] = operand
	}
	return operands, nil
}

func checkContentType(r *http.Request) *problem.Details {
	mediaType, _, err := mime.ParseMediaType(r.Header.Get("Content-Type"))
	if err != nil || mediaType != "application/json" {
		return newProblem(http.StatusUnsupportedMediaType, problem.CodeUnsupportedMediaType,
			"the Content-Type must be application/json")
	}
	return nil
}

// parseOperand accepts JSON numbers only: a string such as "5" is rejected
// instead of converted, so a client bug shows up as an error.
func parseOperand(raw json.RawMessage) (decimal.Decimal, error) {
	value := bytes.TrimSpace(raw)
	if len(value) == 0 || !(value[0] == '-' || (value[0] >= '0' && value[0] <= '9')) {
		return decimal.Zero, errors.New("must be a number")
	}
	operand, err := decimal.NewFromString(string(value))
	if err != nil {
		return decimal.Zero, errors.New("is too large or too small to represent")
	}
	return operand, nil
}

func problemFromDecodeError(err error) *problem.Details {
	if p := problemFromBodyLimit(err); p != nil {
		return p
	}

	var typeErr *json.UnmarshalTypeError
	switch {
	case errors.Is(err, io.EOF):
		return newProblem(http.StatusBadRequest, problem.CodeEmptyBody, "the request body is empty")
	case errors.As(err, &typeErr) && typeErr.Field == "operands":
		return newProblem(http.StatusBadRequest, problem.CodeInvalidJSON, `"operands" must be an array of numbers`)
	case strings.HasPrefix(err.Error(), "json: unknown field "):
		field := strings.TrimPrefix(err.Error(), "json: unknown field ")
		return newProblem(http.StatusBadRequest, problem.CodeUnknownField, "unknown field "+field)
	default:
		return newProblem(http.StatusBadRequest, problem.CodeInvalidJSON, "the request body must be a valid JSON object")
	}
}

func problemFromTrailingData(err error) *problem.Details {
	if p := problemFromBodyLimit(err); p != nil {
		return p
	}
	return newProblem(http.StatusBadRequest, problem.CodeInvalidJSON, "the request body must contain a single JSON object")
}

func problemFromBodyLimit(err error) *problem.Details {
	var tooLarge *http.MaxBytesError
	if errors.As(err, &tooLarge) {
		return newProblem(http.StatusRequestEntityTooLarge, problem.CodeBodyTooLarge,
			fmt.Sprintf("the request body must not exceed %d bytes", maxBodyBytes))
	}
	return nil
}

func newProblem(status int, code, detail string) *problem.Details {
	p := problem.New(status, code, detail)
	return &p
}
