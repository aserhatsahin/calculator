package response

import (
	"net/http"

	"github.com/aserhatsahin/calculator/backend/internal/problem"
)

// Problem writes p as an application/problem+json response. The instance is
// set to the request path.
func Problem(w http.ResponseWriter, r *http.Request, p problem.Details) {
	p.Instance = r.URL.Path
	write(w, p.Status, "application/problem+json", p)
}
