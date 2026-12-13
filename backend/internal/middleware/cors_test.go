package middleware

import (
	"net/http"
	"net/http/httptest"
	"testing"
)

func corsRequest(h http.Handler, method, origin string, preflight bool) *httptest.ResponseRecorder {
	req := httptest.NewRequest(method, "/api/v1/operations/add", nil)
	if origin != "" {
		req.Header.Set("Origin", origin)
	}
	if preflight {
		req.Header.Set("Access-Control-Request-Method", http.MethodPost)
	}
	rec := httptest.NewRecorder()
	h.ServeHTTP(rec, req)
	return rec
}

func TestCORSAllowsListedOrigins(t *testing.T) {
	h := CORS([]string{"https://calc.example"})(http.HandlerFunc(okHandler))

	rec := corsRequest(h, http.MethodPost, "https://calc.example", false)
	if rec.Header().Get("Access-Control-Allow-Origin") != "https://calc.example" || rec.Header().Get("Vary") != "Origin" {
		t.Errorf("headers = %v", rec.Header())
	}
	if rec.Header().Get("Access-Control-Expose-Headers") != RequestIDHeader {
		t.Errorf("the request ID header is not exposed: %v", rec.Header())
	}
}

func TestCORSAnswersPreflightRequests(t *testing.T) {
	h := CORS([]string{"https://calc.example"})(http.HandlerFunc(okHandler))

	rec := corsRequest(h, http.MethodOptions, "https://calc.example", true)
	if rec.Code != http.StatusNoContent {
		t.Errorf("status = %d, want 204", rec.Code)
	}
	if rec.Header().Get("Access-Control-Allow-Methods") != "GET, POST" ||
		rec.Header().Get("Access-Control-Allow-Headers") != "Content-Type, "+RequestIDHeader {
		t.Errorf("headers = %v", rec.Header())
	}
}

func TestCORSIgnoresOtherOrigins(t *testing.T) {
	h := CORS([]string{"https://calc.example"})(http.HandlerFunc(okHandler))
	for _, origin := range []string{"https://evil.example", ""} {
		rec := corsRequest(h, http.MethodPost, origin, false)
		if rec.Header().Get("Access-Control-Allow-Origin") != "" {
			t.Errorf("origin %q got CORS headers: %v", origin, rec.Header())
		}
	}
}

func TestCORSWildcardAllowsAnyOrigin(t *testing.T) {
	h := CORS([]string{"*"})(http.HandlerFunc(okHandler))
	rec := corsRequest(h, http.MethodGet, "http://localhost:5173", false)
	if rec.Header().Get("Access-Control-Allow-Origin") != "http://localhost:5173" {
		t.Errorf("headers = %v", rec.Header())
	}
}

func TestCORSWithoutOriginsAddsNothing(t *testing.T) {
	h := CORS(nil)(http.HandlerFunc(okHandler))
	rec := corsRequest(h, http.MethodPost, "https://calc.example", false)
	if rec.Header().Get("Access-Control-Allow-Origin") != "" {
		t.Errorf("headers = %v", rec.Header())
	}
}
