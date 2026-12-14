#!/usr/bin/env bash
# Paso 4 (solo la primera vez): carga en Atlas el administrador, 5 canchas y reservas de ejemplo.
# Lee MONGODB_URI desde Secret Manager y pide la contraseña del administrador sin mostrarla.
#
# Uso:
#   bash infra/gcp/04-sembrar-datos.sh            # agrega lo que falte, no borra nada
#   bash infra/gcp/04-sembrar-datos.sh --reset    # vacía las colecciones y vuelve a cargar
source "$(dirname "$0")/_comun.sh"

validar_proyecto
requerir_comando node "En Cloud Shell ejecute: nvm install 22"
[[ "$(node -p 'process.versions.node.split(".")[0]')" -ge 22 ]] || error "Se requiere Node 22 o superior. En Cloud Shell: nvm install 22"

ADMIN_EMAIL="${ADMIN_EMAIL:-admin@canchaya.co}"
echo "Se creará (si no existe) el administrador ${ADMIN_EMAIL}."
read -r -s -p "Contraseña para el administrador (mínimo 8 caracteres, no se muestra): " ADMIN_PASSWORD
echo
[[ ${#ADMIN_PASSWORD} -ge 8 ]] || error "La contraseña debe tener al menos 8 caracteres."

paso "Instalando dependencias del backend"
(cd "${RAIZ_REPO}/backend" && npm ci --omit=dev --no-audit --no-fund >/dev/null)

paso "Cargando datos semilla en Atlas"
MONGODB_URI="$(gcloud secrets versions access latest --secret "${SECRETO_MONGO}")" \
JWT_SECRET="no-se-usa-en-la-semilla" \
ADMIN_EMAIL="${ADMIN_EMAIL}" ADMIN_PASSWORD="${ADMIN_PASSWORD}" \
  node "${RAIZ_REPO}/backend/database/seed.js" "$@"
unset ADMIN_PASSWORD
verde "Datos cargados. Inicie sesión en el sitio con ${ADMIN_EMAIL} y la contraseña que acaba de escribir."
