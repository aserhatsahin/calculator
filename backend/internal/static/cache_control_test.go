package static

import (
	"net/http/httptest"
	"testing"
)

func TestSetCacheControl(t *testing.T) {
	tests := map[string]string{
		"assets/index-Ab12.js": "public, max-age=31536000, immutable",
		"index.html":           "no-cache",
		"favicon.svg":          "no-cache",
	}
	for name, want := range tests {
		rec := httptest.NewRecorder()
		setCacheControl(rec, name)
		if got := rec.Header().Get("Cache-Control"); got != want {
			t.Errorf("setCacheControl(%q) = %q, want %q", name, got, want)
		}
	}
}
