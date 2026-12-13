package router

import (
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
)

// named returns a handler that writes its name and the {name} path value,
// so a test can see which route answered.
func named(name string) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		_, _ = w.Write([]byte(name + ":" + r.PathValue("name")))
	})
}

func newTestRouter() http.Handler {
	return New(Handlers{
		Health:     named("health"),
		Operations: named("operations"),
		Calculate:  named("calculate"),
	})
}

func serve(h http.Handler, method, path string) *httptest.ResponseRecorder {
	rec := httptest.NewRecorder()
	h.ServeHTTP(rec, httptest.NewRequest(method, path, nil))
	return rec
}

func TestRoutes(t *testing.T) {
	tests := []struct {
		method string
		path   string
		want   string
	}{
		{http.MethodGet, "/healthz", "health:"},
		{http.MethodGet, "/api/v1/operations", "operations:"},
		{http.MethodPost, "/api/v1/operations/divide", "calculate:divide"},
	}
	h := newTestRouter()
	for _, tt := range tests {
		rec := serve(h, tt.method, tt.path)
		if rec.Code != http.StatusOK || rec.Body.String() != tt.want {
			t.Errorf("%s %s = %d %q, want 200 %q", tt.method, tt.path, rec.Code, rec.Body, tt.want)
		}
	}
}

func TestUnknownPathsAreNotFound(t *testing.T) {
	h := newTestRouter()
	for _, path := range []string{"/", "/api", "/api/v2/operations", "/api/v1/operations/add/now"} {
		rec := serve(h, http.MethodGet, path)
		if rec.Code != http.StatusNotFound || !strings.Contains(rec.Body.String(), `"code":"not_found"`) {
			t.Errorf("GET %s = %d %s, want a not_found problem", path, rec.Code, rec.Body)
		}
	}
}

func TestWrongMethodsAreNotAllowed(t *testing.T) {
	tests := []struct {
		method string
		path   string
		allow  string
	}{
		{http.MethodGet, "/api/v1/operations/add", http.MethodPost},
		{http.MethodPost, "/api/v1/operations", http.MethodGet},
		{http.MethodDelete, "/healthz", http.MethodGet},
	}
	h := newTestRouter()
	for _, tt := range tests {
		rec := serve(h, tt.method, tt.path)
		if rec.Code != http.StatusMethodNotAllowed {
			t.Errorf("%s %s = %d, want 405", tt.method, tt.path, rec.Code)
		}
		if got := rec.Header().Get("Allow"); got != tt.allow {
			t.Errorf("%s %s: Allow = %q, want %q", tt.method, tt.path, got, tt.allow)
		}
		if !strings.Contains(rec.Body.String(), `"code":"method_not_allowed"`) {
			t.Errorf("%s %s: body = %s", tt.method, tt.path, rec.Body)
		}
	}
}

func TestStaticServesEverythingOutsideTheAPI(t *testing.T) {
	h := New(Handlers{
		Health:     named("health"),
		Operations: named("operations"),
		Calculate:  named("calculate"),
		Static:     named("static"),
	})
	for _, path := range []string{"/", "/index.html", "/assets/app.js", "/history"} {
		if rec := serve(h, http.MethodGet, path); rec.Body.String() != "static:" {
			t.Errorf("GET %s = %d %q, want the static handler", path, rec.Code, rec.Body)
		}
	}
	for _, path := range []string{"/api", "/api/", "/api/v2/operations", "/api/v1/operations/add/now"} {
		rec := serve(h, http.MethodGet, path)
		if rec.Code != http.StatusNotFound || !strings.Contains(rec.Body.String(), `"code":"not_found"`) {
			t.Errorf("GET %s = %d %s, want a not_found problem", path, rec.Code, rec.Body)
		}
	}
	if rec := serve(h, http.MethodPost, "/healthz"); rec.Code != http.StatusMethodNotAllowed {
		t.Errorf("POST /healthz = %d, want 405", rec.Code)
	}
}
