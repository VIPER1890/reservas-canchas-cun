#!/usr/bin/env bash
# Paso 2: guarda las credenciales de la API en Secret Manager (nunca en Git ni en el chat).
#
#   - mongodb-uri: cadena de conexión de MongoDB Atlas. El script la pide sin mostrarla en pantalla.
#   - jwt-secret: se genera al azar la primera vez (o con --rotar-jwt).
#
# Solo la cuenta de ejecución de Cloud Run puede leer estos secretos.
#
# Uso:
#   bash infra/gcp/02-secretos.sh                # pide la URI de Atlas y crea el JWT si no existe
#   bash infra/gcp/02-secretos.sh --rotar-jwt    # además genera un JWT_SECRET nuevo (cierra sesiones)
#   bash infra/gcp/02-secretos.sh --solo-jwt     # no toca la URI de Atlas
source "$(dirname "$0")/_comun.sh"

ROTAR_JWT=false
PEDIR_MONGO=true
for arg in "$@"; do
  case "$arg" in
    --rotar-jwt) ROTAR_JWT=true ;;
    --solo-jwt) PEDIR_MONGO=false ;;
    *) error "Opción desconocida: $arg" ;;
  esac
done

validar_proyecto
requerir_comando openssl "Viene instalado en Cloud Shell."

crear_secreto() {
  if ! gcloud secrets describe "$1" >/dev/null 2>&1; then
    gcloud secrets create "$1" --replication-policy automatic --labels app=canchaya >/dev/null
    echo "Secreto '$1' creado."
  fi
}

tiene_versiones() {
  [[ -n "$(gcloud secrets versions list "$1" --filter='state=ENABLED' --limit 1 --format='value(name)')" ]]
}

# Destruye las versiones anteriores: la capa gratuita incluye 6 versiones activas por mes.
dejar_solo_la_ultima() {
  local versiones
  versiones="$(gcloud secrets versions list "$1" --filter='state!=DESTROYED' --sort-by='~createTime' --format='value(name)' | tail -n +2)"
  for v in $versiones; do
    gcloud secrets versions destroy "$v" --secret "$1" --quiet >/dev/null
  done
}

paso "Secretos en Secret Manager"
crear_secreto "${SECRETO_MONGO}"
crear_secreto "${SECRETO_JWT}"

if $PEDIR_MONGO; then
  echo
  echo "Pegue la cadena de conexión de Atlas (no se mostrará en pantalla) y presione Enter."
  echo "Formato: mongodb+srv://USUARIO:CONTRASEÑA@CLUSTER.xxxxx.mongodb.net/canchaya?retryWrites=true&w=majority"
  read -r -s -p "MONGODB_URI: " MONGODB_URI
  echo
  [[ "${MONGODB_URI}" == mongodb+srv://* || "${MONGODB_URI}" == mongodb://* ]] \
    || error "La cadena debe empezar por mongodb+srv://"
  [[ "${MONGODB_URI}" == *"/canchaya"* ]] \
    || error "Incluya el nombre de la base de datos: ...mongodb.net/canchaya?retryWrites=true&w=majority"
  [[ "${MONGODB_URI}" != *"<password>"* && "${MONGODB_URI}" != *"<db_password>"* ]] \
    || error "Reemplace <db_password> por la contraseña real del usuario de base de datos."
  printf '%s' "${MONGODB_URI}" | gcloud secrets versions add "${SECRETO_MONGO}" --data-file=- >/dev/null
  unset MONGODB_URI
  dejar_solo_la_ultima "${SECRETO_MONGO}"
  verde "MONGODB_URI guardada."
fi

if $ROTAR_JWT || ! tiene_versiones "${SECRETO_JWT}"; then
  openssl rand -hex 48 | tr -d '\n' | gcloud secrets versions add "${SECRETO_JWT}" --data-file=- >/dev/null
  dejar_solo_la_ultima "${SECRETO_JWT}"
  verde "JWT_SECRET generado al azar (96 caracteres hexadecimales)."
else
  echo "JWT_SECRET ya existe; se conserva (use --rotar-jwt para cambiarlo)."
fi

paso "Permiso de lectura solo para la cuenta de ejecución de la API"
for s in "${SECRETO_MONGO}" "${SECRETO_JWT}"; do
  gcloud secrets add-iam-policy-binding "$s" \
    --member "serviceAccount:${SA_RUNTIME}" --role roles/secretmanager.secretAccessor >/dev/null
done
verde "Listo."
amarillo "Siguiente paso: bash infra/gcp/03-desplegar-backend.sh"
