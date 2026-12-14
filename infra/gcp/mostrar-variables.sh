#!/usr/bin/env bash
# Muestra las cuatro variables que GitHub Actions necesita, leídas del proyecto real.
# Se puede ejecutar en cualquier momento después de 01-preparar-proyecto.sh.
#
# Uso:  bash infra/gcp/mostrar-variables.sh
source "$(dirname "$0")/_comun.sh"

validar_proyecto
PROVEEDOR="$(gcloud iam workload-identity-pools providers describe "${PROVEEDOR_WIF}" \
  --location global --workload-identity-pool "${POOL_WIF}" --format='value(name)' 2>/dev/null || true)"
[[ -n "${PROVEEDOR}" ]] || error "No existe el proveedor de identidades. Ejecute primero 01-preparar-proyecto.sh"
gcloud iam service-accounts describe "${SA_DESPLIEGUE}" --format='value(email)' >/dev/null 2>&1 \
  || error "No existe la cuenta ${SA_DESPLIEGUE}. Ejecute primero 01-preparar-proyecto.sh"

paso "Cree estas VARIABLES (no secretos) en GitHub:"
echo "    Repositorio > Settings > Secrets and variables > Actions > pestaña Variables > New repository variable"
echo
printf '    %-18s %s\n' GCP_PROJECT_ID "${PROJECT_ID}"
printf '    %-18s %s\n' GCP_REGION "${REGION}"
printf '    %-18s %s\n' GCP_WIF_PROVIDER "${PROVEEDOR}"
printf '    %-18s %s\n' GCP_DEPLOYER_SA "${SA_DESPLIEGUE}"
echo
