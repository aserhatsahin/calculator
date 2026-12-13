package router

import (
	"net/http"

	"github.com/aserhatsahin/calculator/backend/internal/problem"
	"github.com/aserhatsahin/calculator/backend/internal/response"
)

// notFoundHandler answers requests for paths the API does not have.
func notFoundHandler() http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		response.Problem(w, r, problem.New(http.StatusNotFound, problem.CodeNotFound,
			"no endpoint matches "+r.URL.Path))
	})
}
