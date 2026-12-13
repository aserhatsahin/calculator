package static

import (
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
	"testing/fstest"
)

var site = fstest.MapFS{
	"index.html":         {Data: []byte("<!doctype html><title>app</title>")},
	"assets/app-Ab12.js": {Data: []byte("console.log('app')")},
	"favicon.svg":        {Data: []byte("<svg/>")},
}

func newTestSPA(t *testing.T) http.Handler {
	t.Helper()
	h, err := NewSPA(site)
	if err != nil {
		t.Fatalf("NewSPA() error = %v", err)
	}
	return h
}

func serve(h http.Handler, method, path string) *httptest.ResponseRecorder {
	rec := httptest.NewRecorder()
	h.ServeHTTP(rec, httptest.NewRequest(method, path, nil))
	return rec
}

func TestNewSPARequiresAnIndex(t *testing.T) {
	if _, err := NewSPA(fstest.MapFS{"app.js": {}}); err == nil {
		t.Error("NewSPA() without index.html = nil error")
	}
}

func TestServesFiles(t *testing.T) {
	tests := []struct {
		path      string
		wantBody  string
		wantCache string
	}{
		{"/", "<title>app</title>", "no-cache"},
		{"/assets/app-Ab12.js", "console.log", "immutable"},
		{"/favicon.svg", "<svg/>", "no-cache"},
	}
	h := newTestSPA(t)
	for _, tt := range tests {
		rec := serve(h, http.MethodGet, tt.path)
		if rec.Code != http.StatusOK || !strings.Contains(rec.Body.String(), tt.wantBody) {
			t.Errorf("GET %s = %d %q", tt.path, rec.Code, rec.Body)
		}
		if got := rec.Header().Get("Cache-Control"); !strings.Contains(got, tt.wantCache) {
			t.Errorf("GET %s: Cache-Control = %q, want %q", tt.path, got, tt.wantCache)
		}
	}
}

func TestFallsBackToIndexForAppRoutes(t *testing.T) {
	h := newTestSPA(t)
	for _, path := range []string{"/history", "/assets", "/a/b/c"} {
		rec := serve(h, http.MethodGet, path)
		if rec.Code != http.StatusOK || !strings.Contains(rec.Body.String(), "<title>app</title>") {
			t.Errorf("GET %s = %d %q, want index.html", path, rec.Code, rec.Body)
		}
	}
}

func TestMissingFilesAreNotFound(t *testing.T) {
	rec := serve(newTestSPA(t), http.MethodGet, "/assets/gone-Zz99.js")
	if rec.Code != http.StatusNotFound || !strings.Contains(rec.Body.String(), `"code":"not_found"`) {
		t.Errorf("GET a missing asset = %d %s, want a not_found problem", rec.Code, rec.Body)
	}
}

func TestOnlyReadMethodsAreAllowed(t *testing.T) {
	h := newTestSPA(t)
	if rec := serve(h, http.MethodHead, "/"); rec.Code != http.StatusOK {
		t.Errorf("HEAD / = %d, want 200", rec.Code)
	}
	rec := serve(h, http.MethodPost, "/")
	if rec.Code != http.StatusMethodNotAllowed || rec.Header().Get("Allow") != "GET, HEAD" {
		t.Errorf("POST / = %d, Allow %q", rec.Code, rec.Header().Get("Allow"))
	}
}
