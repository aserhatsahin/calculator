// Package problem defines the API's error body: RFC 9457 problem details.
package problem

import "net/http"

// Details is an RFC 9457 problem details object. Code is an extension
// member: a stable, machine-readable cause that clients can switch on.
type Details struct {
	Type     string `json:"type"`
	Title    string `json:"title"`
	Status   int    `json:"status"`
	Detail   string `json:"detail,omitempty"`
	Instance string `json:"instance,omitempty"`
	Code     string `json:"code"`
}

// New returns problem details of the "about:blank" type, whose title is by
// definition the HTTP status text; code carries the specific cause.
func New(status int, code, detail string) Details {
	return Details{
		Type:   "about:blank",
		Title:  http.StatusText(status),
		Status: status,
		Detail: detail,
		Code:   code,
	}
}
