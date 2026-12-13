package router

import (
	"net/http"

	"github.com/aserhatsahin/calculator/backend/internal/problem"
	"github.com/aserhatsahin/calculator/backend/internal/response"
)

// allowMethod passes requests with the given method to next and answers any
// other method with a 405 problem and an Allow header.
func allowMethod(method string, next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if r.Method != method {
			w.Header().Set("Allow", method)
			response.Problem(w, r, problem.New(http.StatusMethodNotAllowed, problem.CodeMethodNotAllowed,
				r.Method+" is not supported here; use "+method))
			return
		}
		next.ServeHTTP(w, r)
	})
}
