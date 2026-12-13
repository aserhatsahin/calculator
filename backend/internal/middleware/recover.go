package middleware

import (
	"log/slog"
	"net/http"
	"runtime/debug"

	"github.com/aserhatsahin/calculator/backend/internal/problem"
	"github.com/aserhatsahin/calculator/backend/internal/response"
)

// Recover turns a panic in a handler into a logged error and, if nothing was
// written yet, a 500 problem, so one bad request cannot crash the server.
func Recover(logger *slog.Logger) Middleware {
	return func(next http.Handler) http.Handler {
		return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			rec := &statusRecorder{ResponseWriter: w}
			defer func() {
				v := recover()
				if v == nil {
					return
				}
				if v == http.ErrAbortHandler {
					panic(v) // net/http's own signal to abort the response
				}
				logger.ErrorContext(r.Context(), "panic", "value", v, "stack", string(debug.Stack()))
				if !rec.written() {
					response.Problem(rec, r, problem.New(http.StatusInternalServerError, problem.CodeInternal,
						"the server hit an unexpected error"))
				}
			}()
			next.ServeHTTP(rec, r)
		})
	}
}
