#!/usr/bin/env bash
# Paso 5: compila el frontend apuntando a la API de Cloud Run y lo publica en Firebase Hosting.
# Requiere que Firebase esté agregado al proyecto (consola de Firebase, ver la guía, paso 6).
# Lo usan tanto Camilo desde Cloud Shell como GitHub Actions.
#
# Uso:
#   bash infra/gcp/05-desplegar-frontend.sh
#   API_URL=https://otra-url.run.app/api bash infra/gcp/05-desplegar-frontend.sh
source "$(dirname "$0")/_comun.sh"

validar_proyecto
requerir_comando npm "En Cloud Shell ejecute: nvm install 22"

if [[ -z "${API_URL:-}" ]]; then
  URL="$(url_servicio)"
  [[ -n "${URL}" ]] || error "No existe el servicio ${SERVICIO}. Ejecute primero 03-desplegar-backend.sh"
  API_URL="${URL}/api"
fi

paso "Compilando el frontend con VITE_API_URL=${API_URL}"
cd "${RAIZ_REPO}/frontend" || exit 1
npm ci --no-audit --no-fund
VITE_API_URL="${API_URL}" npm run build

paso "Publicando en Firebase Hosting (proyecto ${PROJECT_ID})"
# firebase-tools usa las credenciales de gcloud (Cloud Shell) o de la federación (GitHub Actions).
# Si en su equipo pide iniciar sesión, ejecute antes: npx firebase-tools login
npx --yes firebase-tools@15 deploy --only hosting --project "${PROJECT_ID}" --non-interactive \
  --message "CanchaYa $(git -C "${RAIZ_REPO}" rev-parse --short HEAD 2>/dev/null || echo manual)"

SITIO="https://${SITIO_FIREBASE}.web.app"
verde "Sitio publicado: ${SITIO}"
[[ -n "${GITHUB_OUTPUT:-}" ]] && echo "url=${SITIO}" >> "${GITHUB_OUTPUT}"
amarillo "Siguiente paso: bash infra/gcp/verificar.sh"
