// Package middleware provides HTTP middleware for cross-cutting concerns:
// request IDs, access logs, panic recovery, security headers and CORS.
package middleware

import (
	"net/http"
	"slices"
)

// Middleware wraps a handler with extra behaviour.
type Middleware func(http.Handler) http.Handler

// Chain wraps h in the middlewares; the first one is the outermost.
func Chain(h http.Handler, middlewares ...Middleware) http.Handler {
	for _, m := range slices.Backward(middlewares) {
		h = m(h)
	}
	return h
}
