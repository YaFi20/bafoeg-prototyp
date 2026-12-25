package main

import (
	"embed"
	"io/fs"
	"net/http"
	"strings"
)

// Unter diesem Pfad liegt der Klick-Prototyp. Er muss unter /api/bafoeg/ bleiben,
// weil die Plattform nur diese Aufrufe an unser Backend weiterreicht.
const webPath = "/api/bafoeg/app/"

// dist/ entsteht durch npm run build (im Dockerfile automatisch).
//
//go:embed dist
var webFiles embed.FS

func webHandler() (http.Handler, error) {
	dist, err := fs.Sub(webFiles, "dist")
	if err != nil {
		return nil, err
	}
	files := http.FileServerFS(dist)
	return http.StripPrefix(webPath, http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if r.URL.Path != "" && strings.HasSuffix(r.URL.Path, "/") {
			http.NotFound(w, r) // keine Verzeichnislisten
			return
		}
		w.Header().Set("X-Content-Type-Options", "nosniff")
		w.Header().Set("Cache-Control", "no-cache")
		files.ServeHTTP(w, r)
	})), nil
}
