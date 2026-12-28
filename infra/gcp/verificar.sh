#!/usr/bin/env bash
# Prueba de conectividad en la nube (evidencia para las actividades 4 y 5).
# Comprueba HTTPS, salud de la API y de la base de datos, CORS, cabeceras de seguridad,
# manejo de errores y que el frontend esté publicado. No modifica datos.
#
# Uso:
#   bash infra/gcp/verificar.sh                         # toma las URL del proyecto configurado
#   API=https://xxx.run.app SITIO=https://yyy.web.app bash infra/gcp/verificar.sh
#   bash infra/gcp/verificar.sh | tee docs/evidencias/act4-verificacion.txt
set -uo pipefail
DIR="$(cd "$(dirname "$0")" && pwd)"
# shellcheck source=config.env
source "${DIR}/config.env"

if [[ -z "${API:-}" ]]; then
  API="$(gcloud run services describe "${SERVICIO}" --region "${REGION}" --project "${PROJECT_ID}" --format='value(status.url)' 2>/dev/null)"
fi
SITIO="${SITIO:-https://${SITIO_FIREBASE}.web.app}"
[[ -n "${API}" ]] || { echo "No se pudo obtener la URL de la API. Defina API=https://..." >&2; exit 2; }

ok=0; fallas=0
comprobar() { # descripción, condición (comando)
  local desc="$1"; shift
  if "$@"; then printf '  [OK]    %s\n' "$desc"; ok=$((ok+1)); else printf '  [FALLA] %s\n' "$desc"; fallas=$((fallas+1)); fi
}
codigo() { curl -s -o /dev/null -w '%{http_code}' "$@"; }
cabecera() { curl -s -D - -o /dev/null "${@:2}" | tr -d '\r' | grep -i "^$1:" | head -1 | cut -d' ' -f2-; }

echo "Verificación de CanchaYa en Google Cloud · $(date -u '+%Y-%m-%d %H:%M UTC')"
echo "API:   ${API}/api"
echo "Sitio: ${SITIO}"
echo

echo "1. API en Cloud Run"
SALUD="$(curl -s "${API}/api/health")"
echo "     GET /api/health -> ${SALUD}"
comprobar "GET /api/health responde 200" test "$(codigo "${API}/api/health")" = 200
comprobar "La API está conectada a MongoDB Atlas" grep -q '"baseDeDatos":"conectada"' <<<"${SALUD}"
N_CANCHAS="$(curl -s "${API}/api/canchas" | grep -o '"_id"' | wc -l | tr -d ' ')"
comprobar "GET /api/canchas devuelve datos (${N_CANCHAS} canchas)" test "${N_CANCHAS}" -gt 0
comprobar "Swagger UI publicado en /api/docs (200)" test "$(codigo -L "${API}/api/docs")" = 200
comprobar "HTTP se redirige o rechaza (solo HTTPS)" test "$(codigo "${API/https:/http:}/api/health")" != 200

echo
echo "2. Seguridad y manejo de errores"
comprobar "Cabecera Strict-Transport-Security (helmet)" test -n "$(cabecera strict-transport-security "${API}/api/health")"
comprobar "Cabecera X-Content-Type-Options: nosniff" test "$(cabecera x-content-type-options "${API}/api/health")" = nosniff
comprobar "No expone X-Powered-By" test -z "$(cabecera x-powered-by "${API}/api/health")"
comprobar "Ruta inexistente responde 404" test "$(codigo "${API}/api/no-existe")" = 404
comprobar "Pedir código con un celular inválido responde 400" \
  test "$(codigo -X POST -H 'Content-Type: application/json' -d '{}' "${API}/api/auth/cliente/solicitar-codigo")" = 400
comprobar "POST /api/reservas sin token responde 401" \
  test "$(codigo -X POST -H 'Content-Type: application/json' -d '{}' "${API}/api/reservas")" = 401
comprobar "POST /api/canchas sin token responde 401" \
  test "$(codigo -X POST -H 'Content-Type: application/json' -d '{}' "${API}/api/canchas")" = 401

echo
echo "3. CORS entre Firebase Hosting y Cloud Run"
PERMITIDO="$(cabecera access-control-allow-origin -X OPTIONS -H "Origin: ${SITIO}" -H 'Access-Control-Request-Method: POST' "${API}/api/reservas")"
echo "     Preflight desde ${SITIO} -> Access-Control-Allow-Origin: ${PERMITIDO:-<ninguno>}"
comprobar "El origen del frontend está permitido" test "${PERMITIDO}" = "${SITIO}"
comprobar "Un origen desconocido es rechazado (403)" \
  test "$(codigo -H 'Origin: https://sitio-malicioso.example' "${API}/api/canchas")" = 403

echo
echo "4. Frontend en Firebase Hosting"
comprobar "GET ${SITIO} responde 200" test "$(codigo "${SITIO}")" = 200
comprobar "Ruta interna /canchas también carga (rewrite de la SPA)" test "$(codigo "${SITIO}/canchas")" = 200
JS="$(curl -s "${SITIO}" | grep -o 'assets/[^"]*\.js' | head -1)"
comprobar "El build apunta a la API de Cloud Run" bash -c "curl -s '${SITIO}/${JS}' | grep -q '${API#https://}'"

echo
echo "Resultado: ${ok} correctas, ${fallas} fallidas."
[[ ${fallas} -eq 0 ]]
