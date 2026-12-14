#!/usr/bin/env bash
# Funciones compartidas por los scripts de despliegue. No se ejecuta solo: se carga con "source".
set -euo pipefail

DIR_GCP="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
RAIZ_REPO="$(cd "${DIR_GCP}/../.." && pwd)"
# shellcheck source=config.env
source "${DIR_GCP}/config.env"

verde() { printf '\033[32m%s\033[0m\n' "$*"; }
amarillo() { printf '\033[33m%s\033[0m\n' "$*"; }
paso() { printf '\n\033[1;34m==> %s\033[0m\n' "$*"; }
error() { printf '\033[31mERROR: %s\033[0m\n' "$*" >&2; exit 1; }

requerir_comando() {
  command -v "$1" >/dev/null 2>&1 || error "Falta el comando '$1'. $2"
}

validar_proyecto() {
  requerir_comando gcloud "Use Google Cloud Shell o instale Google Cloud CLI."
  if [[ "${PROJECT_ID}" == "ID-DEL-PROYECTO" || -z "${PROJECT_ID}" ]]; then
    error "Defina el proyecto: export PROJECT_ID=su-proyecto (o edite infra/gcp/config.env)."
  fi
  # En GitHub Actions la cuenta de despliegue no tiene permiso para leer el proyecto: se omite la verificación.
  if [[ "${GITHUB_ACTIONS:-}" != "true" ]]; then
    gcloud projects describe "${PROJECT_ID}" --format='value(projectId)' >/dev/null 2>&1 \
      || error "No se encontró el proyecto '${PROJECT_ID}' o su cuenta no tiene acceso."
  fi
  gcloud config set project "${PROJECT_ID}" >/dev/null 2>&1
}

numero_proyecto() {
  gcloud projects describe "${PROJECT_ID}" --format='value(projectNumber)'
}

url_servicio() {
  gcloud run services describe "${SERVICIO}" --region "${REGION}" --format='value(status.url)' 2>/dev/null || true
}
