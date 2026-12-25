// public-bafoeg-app: Backend der Fach-App bafoeg von Team public (Go, nur Standardbibliothek).
// Die Oberfläche (Prozesswerkstatt mit Menü, Anmeldung und Studio) liefert die Plattform unter https://app.public.bpm.ai.tha.de;
// ihr BFF reicht Aufrufe auf /api/bafoeg/** mit der Sitzung des Benutzers an diesen Dienst weiter (Port aus PORT, Standard 8080).
// Hier baut ihr weiter: Routen unter /api/bafoeg/ ergänzen, Fachlogik in eigene Pakete auslagern.
package main

import (
	"encoding/json"
	"fmt"
	"log"
	"net/http"
	"os"
)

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
	// Erster Platzhalter zum Use Case: Kennung und Version des Backends.
	mux.HandleFunc("/api/bafoeg/info", func(w http.ResponseWriter, _ *http.Request) {
		w.Header().Set("Content-Type", "application/json")
		_ = json.NewEncoder(w).Encode(map[string]string{"app": "public-bafoeg-app", "team": "public", "usecase": "bafoeg", "version": version})
	})
	// Klick-Prototyp (React) unter /api/bafoeg/app/, siehe web.go.
	web, err := webHandler()
	if err != nil {
		log.Fatal(err)
	}
	mux.Handle(webPath, web)
	log.Printf("public-bafoeg-app hoert auf :%s", port)
	log.Fatal(http.ListenAndServe(":"+port, mux))
}
