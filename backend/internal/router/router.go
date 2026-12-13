// Package router maps URLs and methods to handlers.
package router

import "net/http"

// Handlers are the endpoints the router serves.
type Handlers struct {
	Health     http.Handler
	Operations http.Handler
	Calculate  http.Handler
	// Static, when set, serves every path outside /api and /healthz (the
	// frontend). Without it those paths are 404 problems.
	Static http.Handler
}

// New returns the API's routes. Unknown API paths get a 404 and wrong
// methods a 405, both as problem details.
func New(h Handlers) http.Handler {
	mux := http.NewServeMux()
	mux.Handle("/healthz", allowMethod(http.MethodGet, h.Health))
	mux.Handle("/api/v1/operations", allowMethod(http.MethodGet, h.Operations))
	mux.Handle("/api/v1/operations/{name}", allowMethod(http.MethodPost, h.Calculate))
	mux.Handle("/api", notFoundHandler())
	mux.Handle("/api/", notFoundHandler())
	if h.Static != nil {
		mux.Handle("/", h.Static)
	} else {
		mux.Handle("/", notFoundHandler())
	}
	return mux
}
