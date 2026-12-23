// public-bafoeg-app: Startgerüst der Fach-App bafoeg von Team public (Go, nur Standardbibliothek).
// Liefert eine Startseite auf / und einen Gesundheitstest auf /healthz, Port aus PORT (Standard 8080).
// Hier baut ihr weiter: Routen und Seiten ergänzen, Fachlogik in eigene Pakete auslagern.
package main

import (
	"fmt"
	"log"
	"net/http"
	"os"
)

const page = `<!doctype html>
<html lang="de"><head><meta charset="utf-8"><title>public-bafoeg-app</title></head>
<body><h1>Fach-App bafoeg von Team public – Startgerüst, hier baut ihr weiter</h1>
<p>Gebaut mit Go, Image im Harbor der Plattform, ausgerollt per DeliverySource.</p>
<p>Version: %s</p></body></html>
`

func main() {
	version := os.Getenv("APP_VERSION")
	if version == "" {
		version = "dev"
	}
	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}
	mux := http.NewServeMux()
	mux.HandleFunc("/healthz", func(w http.ResponseWriter, _ *http.Request) { fmt.Fprintln(w, "ok") })
	mux.HandleFunc("/", func(w http.ResponseWriter, r *http.Request) {
		if r.URL.Path != "/" {
			http.NotFound(w, r)
			return
		}
		w.Header().Set("Content-Type", "text/html; charset=utf-8")
		fmt.Fprintf(w, page, version)
	})
	log.Printf("public-bafoeg-app hoert auf :%s", port)
	log.Fatal(http.ListenAndServe(":"+port, mux))
}
