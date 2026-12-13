package static

import (
	"net/http"
	"strings"
)

// setCacheControl lets browsers keep fingerprinted build assets for a year
// and makes them revalidate everything else, index.html included, so a new
// deploy is picked up on the next load.
func setCacheControl(w http.ResponseWriter, name string) {
	if strings.HasPrefix(name, "assets/") {
		w.Header().Set("Cache-Control", "public, max-age=31536000, immutable")
		return
	}
	w.Header().Set("Cache-Control", "no-cache")
}
