// Package static serves the built frontend as a single-page application.
package static

import (
	"fmt"
	"io/fs"
	"net/http"
	"path"
	"strings"

	"github.com/aserhatsahin/calculator/backend/internal/problem"
	"github.com/aserhatsahin/calculator/backend/internal/response"
)

// NewSPA serves the files in fsys. Paths without a file extension that match
// no file get index.html, so client-side routes load the app; a missing file
// with an extension is a 404 problem. fsys must contain index.html.
func NewSPA(fsys fs.FS) (http.Handler, error) {
	if _, err := fs.Stat(fsys, "index.html"); err != nil {
		return nil, fmt.Errorf("static files: %w", err)
	}
	files := http.FileServerFS(fsys)

	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if r.Method != http.MethodGet && r.Method != http.MethodHead {
			w.Header().Set("Allow", "GET, HEAD")
			response.Problem(w, r, problem.New(http.StatusMethodNotAllowed, problem.CodeMethodNotAllowed,
				r.Method+" is not supported here; use GET or HEAD"))
			return
		}

		name := strings.TrimPrefix(path.Clean("/"+r.URL.Path), "/")
		if name == "" {
			name = "index.html"
		}
		info, err := fs.Stat(fsys, name)
		switch {
		case err == nil && !info.IsDir():
			setCacheControl(w, name)
			files.ServeHTTP(w, r)
		case path.Ext(name) != "":
			response.Problem(w, r, problem.New(http.StatusNotFound, problem.CodeNotFound,
				"no file matches "+r.URL.Path))
		default:
			setCacheControl(w, "index.html")
			http.ServeFileFS(w, r, fsys, "index.html")
		}
	}), nil
}
