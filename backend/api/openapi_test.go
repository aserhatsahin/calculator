// Package api holds the OpenAPI specification of the service.
package api

import (
	"os"
	"strings"
	"testing"

	"github.com/aserhatsahin/calculator/backend/internal/problem"
	"github.com/aserhatsahin/calculator/backend/internal/service"
)

// TestSpecMatchesTheCode keeps openapi.yaml in step with the code: every
// problem code and every operation must be documented.
func TestSpecMatchesTheCode(t *testing.T) {
	spec, err := os.ReadFile("openapi.yaml")
	if err != nil {
		t.Fatalf("read the spec: %v", err)
	}
	doc := string(spec)

	for _, code := range problem.AllCodes {
		if !strings.Contains(doc, "- "+code+"\n") {
			t.Errorf("problem code %q is missing from the Problem.code enum", code)
		}
	}
	for _, op := range service.NewCalculator().Operations() {
		if !strings.Contains(doc, "`"+op.Name+"`") {
			t.Errorf("operation %q is missing from the calculate description", op.Name)
		}
	}
}
