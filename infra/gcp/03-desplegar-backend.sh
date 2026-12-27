#!/usr/bin/env bash
# Paso 3: construye la imagen Docker de la API, la publica en Artifact Registry y la despliega en Cloud Run.
# Lo usan tanto Camilo desde Cloud Shell como el flujo de GitHub Actions (.github/workflows/deploy-gcp.yml).
#
# Uso:
#   bash infra/gcp/03-desplegar-backend.sh
source "$(dirname "$0")/_comun.sh"

validar_proyecto
requerir_comando docker "Viene instalado en Cloud Shell y en los runners de GitHub."

ETIQUETA="$(git -C "${RAIZ_REPO}" rev-parse --short HEAD 2>/dev/null || date +%Y%m%d%H%M%S)"
if [[ -n "$(git -C "${RAIZ_REPO}" status --porcelain -- backend 2>/dev/null)" ]]; then
  ETIQUETA="${ETIQUETA}-local$(date +%H%M%S)"
fi

paso "Construyendo la imagen ${IMAGEN}:${ETIQUETA}"
gcloud auth configure-docker "${REGION}-docker.pkg.dev" --quiet >/dev/null 2>&1
docker build --platform linux/amd64 -t "${IMAGEN}:${ETIQUETA}" "${RAIZ_REPO}/backend"
docker push "${IMAGEN}:${ETIQUETA}"

paso "Desplegando el servicio ${SERVICIO} en Cloud Run (${REGION})"
mostrar_registros() {
  amarillo "Últimos registros del servicio (busque líneas con 'MongoDB' o 'Error'):"
  gcloud logging read \
    "resource.type=\"cloud_run_revision\" AND resource.labels.service_name=\"${SERVICIO}\"" \
    --project "${PROJECT_ID}" --limit 25 --freshness 30m --format 'value(timestamp,textPayload)' || true
}

# OTP_MODO_DEMO=true: no hay proveedor de SMS, así que el código de verificación se muestra en pantalla.
# Sin él ningún cliente podría reservar en el sitio publicado. Al conectar un SMS real, use OTP_MODO_DEMO=false.
# ^@^ cambia el separador de variables a "@" porque CORS_ORIGIN lleva comas.
if ! gcloud run deploy "${SERVICIO}" \
  --image "${IMAGEN}:${ETIQUETA}" \
  --region "${REGION}" \
  --platform managed \
  --service-account "${SA_RUNTIME}" \
  --allow-unauthenticated \
  --port 8080 \
  --cpu "${CPU}" \
  --memory "${MEMORIA}" \
  --min-instances "${MIN_INSTANCIAS}" \
  --max-instances "${MAX_INSTANCIAS}" \
  --concurrency 80 \
  --timeout 60 \
  --cpu-throttling \
  --set-env-vars "^@^NODE_ENV=production@CORS_ORIGIN=${CORS_ORIGIN}@TZ_NEGOCIO=America/Bogota@JWT_EXPIRES_IN=8h@OTP_MODO_DEMO=${OTP_MODO_DEMO:-true}" \
  --set-secrets "MONGODB_URI=${SECRETO_MONGO}:latest,JWT_SECRET=${SECRETO_JWT}:latest" \
  --labels app=canchaya,componente=api \
  --quiet; then
  mostrar_registros
  error "Cloud Run no pudo arrancar el contenedor. Revise los registros de arriba."
fi

URL="$(url_servicio)"
paso "Comprobando ${URL}/api/health"
for intento in 1 2 3 4 5; do
  if curl -fsS "${URL}/api/health"; then
    echo
    verde "API desplegada: ${URL}/api  ·  Swagger: ${URL}/api/docs"
    [[ -n "${GITHUB_OUTPUT:-}" ]] && echo "url=${URL}" >> "${GITHUB_OUTPUT}"
    amarillo "Siguiente paso: bash infra/gcp/04-sembrar-datos.sh (solo la primera vez) y 05-desplegar-frontend.sh"
    exit 0
  fi
  echo " (intento ${intento}: aún no responde, reintentando en 5 s)"
  sleep 5
done
curl -sS "${URL}/api/health"; echo
mostrar_registros
error "La API está publicada pero /api/health no responde 200. Si dice \"desconectada\", la API no llega a Atlas: revise Network Access (0.0.0.0/0), el usuario y la contraseña de la URI (repita 02-secretos.sh) y vuelva a ejecutar este script."
