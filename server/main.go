// Kleiner Webserver für die gebaute React-App (THA-Plattform).
// Die Dateien aus dist/ stecken im Programm, deshalb braucht der Container kein beschreibbares Dateisystem.
package main

import (
	"embed"
	"io/fs"
	"log"
	"net/http"
	"path"
	"strings"
	"time"
)

//go:embed all:dist
var files embed.FS

func handler(dist fs.FS) http.Handler {
	static := http.FileServerFS(dist)
	mux := http.NewServeMux()
	mux.HandleFunc("GET /healthz", func(w http.ResponseWriter, _ *http.Request) {
		w.Write([]byte("ok\n"))
	})
	mux.HandleFunc("GET /", func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("X-Content-Type-Options", "nosniff")
		name := strings.TrimPrefix(path.Clean(r.URL.Path), "/")
		if strings.HasPrefix(name, "assets/") {
			info, err := fs.Stat(dist, name)
			if err != nil || info.IsDir() {
				http.NotFound(w, r)
				return
			}
			// Vite hängt einen Hash an die Dateinamen, daher dauerhaft cachebar.
			w.Header().Set("Cache-Control", "public, max-age=31536000, immutable")
			static.ServeHTTP(w, r)
			return
		}
		w.Header().Set("Cache-Control", "no-cache")
		if name != "" {
			if info, err := fs.Stat(dist, name); err != nil || info.IsDir() {
				r.URL.Path = "/" // unbekannte Pfade landen in der App
			}
		}
		static.ServeHTTP(w, r)
	})
	return mux
}

func main() {
	dist, err := fs.Sub(files, "dist")
	if err != nil {
		log.Fatal(err)
	}
	if _, err := fs.Stat(dist, "index.html"); err != nil {
		log.Fatal("index.html fehlt: erst npm run build ausführen und dist/ nach server/dist kopieren")
	}
	srv := &http.Server{Addr: ":8080", Handler: handler(dist), ReadHeaderTimeout: 5 * time.Second}
	log.Println("BAföG-Prototyp läuft auf :8080")
	log.Fatal(srv.ListenAndServe())
}
