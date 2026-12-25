# Basis-Images kommen aus dem Docker-Hub-Cache der Plattform (Harbor-Projekt proxy-dockerhub), nie direkt von Docker Hub.
ARG BASE_REGISTRY=registry.bpm.ai.tha.de
FROM ${BASE_REGISTRY}/proxy-dockerhub/library/golang:1.25-alpine AS build
WORKDIR /src
COPY go.mod main.go web.go ./
# Fertig gebaute Oberfläche (npm run build:tha), der Runner lädt keine npm-Pakete.
COPY webdist ./webdist
RUN CGO_ENABLED=0 go build -trimpath -ldflags="-s -w" -o /out/app .

FROM scratch
COPY --from=build /out/app /app
USER 65532:65532
EXPOSE 8080
ENTRYPOINT ["/app"]
