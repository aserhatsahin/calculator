// Package response writes the API's HTTP responses.
package response

import (
	"encoding/json"
	"net/http"
)

// JSON writes body as a JSON response with the given status.
func JSON(w http.ResponseWriter, status int, body any) {
	write(w, status, "application/json", body)
}

func write(w http.ResponseWriter, status int, contentType string, body any) {
	w.Header().Set("Content-Type", contentType)
	w.Header().Set("Cache-Control", "no-store") // responses depend on the request alone
	w.WriteHeader(status)
	// The status is already sent; an encoding error here means the client
	// went away, and there is nothing left to tell it.
	_ = json.NewEncoder(w).Encode(body)
}
