# Image für die THA-Plattform. Basis-Images kommen über den Docker-Hub-Proxy der Registry.
ARG BASE_REGISTRY=registry.bpm.ai.tha.de

FROM ${BASE_REGISTRY}/proxy-dockerhub/library/node:22-alpine AS web
WORKDIR /web
COPY package.json package-lock.json ./
RUN npm ci
COPY index.html vite.config.js ./
COPY src ./src
RUN npm run build

FROM ${BASE_REGISTRY}/proxy-dockerhub/library/golang:1.25-alpine AS server
WORKDIR /server
COPY server/ ./
COPY --from=web /web/dist ./dist
RUN CGO_ENABLED=0 go build -trimpath -ldflags="-s -w" -o /app .

FROM scratch
COPY --from=server /app /app
USER 65532:65532
EXPOSE 8080
ENTRYPOINT ["/app"]
