#!/usr/bin/env bash
# Paso 1: prepara el proyecto de Google Cloud para CanchaYa. Se puede ejecutar varias veces.
#
#   - Activa las APIs necesarias.
#   - Crea el repositorio de imágenes (Artifact Registry) con limpieza automática para no pasar de 0,5 GB.
#   - Crea las cuentas de servicio de ejecución y de despliegue con permisos mínimos.
#   - Configura la federación de identidades para que GitHub Actions despliegue SIN llaves JSON.
#
# Uso (en Cloud Shell, desde la raíz del repositorio):
#   export PROJECT_ID=su-proyecto
#   bash infra/gcp/01-preparar-proyecto.sh
source "$(dirname "$0")/_comun.sh"

validar_proyecto

paso "Verificando que el proyecto tenga una cuenta de facturación vinculada"
if [[ "$(gcloud billing projects describe "${PROJECT_ID}" --format='value(billingEnabled)' 2>/dev/null)" != "True" ]]; then
  error "El proyecto no tiene facturación activa. Vincule la cuenta de prueba gratuita en Consola > Facturación (ver docs/guia-despliegue-gcp.md, paso 2)."
fi
verde "Facturación activa."

paso "Activando APIs (puede tardar 1 o 2 minutos)"
gcloud services enable \
  run.googleapis.com \
  artifactregistry.googleapis.com \
  secretmanager.googleapis.com \
  iam.googleapis.com \
  iamcredentials.googleapis.com \
  sts.googleapis.com \
  cloudresourcemanager.googleapis.com \
  serviceusage.googleapis.com \
  firebase.googleapis.com \
  firebasehosting.googleapis.com

paso "Repositorio de imágenes Docker '${REPOSITORIO_IMAGENES}' en ${REGION}"
if ! gcloud artifacts repositories describe "${REPOSITORIO_IMAGENES}" --location "${REGION}" >/dev/null 2>&1; then
  gcloud artifacts repositories create "${REPOSITORIO_IMAGENES}" \
    --repository-format=docker --location "${REGION}" \
    --description="Imágenes de la API de CanchaYa"
fi
# Conserva solo las 3 imágenes más recientes: la capa gratuita incluye 0,5 GB de almacenamiento.
gcloud artifacts repositories set-cleanup-policies "${REPOSITORIO_IMAGENES}" \
  --location "${REGION}" --policy "${DIR_GCP}/limpieza-imagenes.json" --no-dry-run >/dev/null
verde "Repositorio listo con política de limpieza."

crear_sa() {
  local correo="$1" nombre="$2" descripcion="$3"
  local id="${correo%%@*}"
  if ! gcloud iam service-accounts describe "${correo}" >/dev/null 2>&1; then
    gcloud iam service-accounts create "${id}" --display-name "${nombre}" --description "${descripcion}"
  fi
}

paso "Cuentas de servicio"
crear_sa "${SA_RUNTIME}" "CanchaYa API (ejecución)" "Identidad del servicio de Cloud Run: solo lee sus secretos."
crear_sa "${SA_DESPLIEGUE}" "GitHub Actions (despliegue)" "Publica imágenes, despliega Cloud Run y Firebase Hosting."

# Permisos de la cuenta de despliegue (a nivel de proyecto).
for rol in roles/run.admin roles/firebasehosting.admin roles/firebase.viewer roles/serviceusage.serviceUsageConsumer; do
  reintentar gcloud projects add-iam-policy-binding "${PROJECT_ID}" \
    --member "serviceAccount:${SA_DESPLIEGUE}" --role "${rol}" --condition=None
done
# Solo puede escribir en el repositorio de imágenes de CanchaYa.
reintentar gcloud artifacts repositories add-iam-policy-binding "${REPOSITORIO_IMAGENES}" --location "${REGION}" \
  --member "serviceAccount:${SA_DESPLIEGUE}" --role roles/artifactregistry.writer
# Puede desplegar servicios que corren con la cuenta de ejecución (y solo con esa).
reintentar gcloud iam service-accounts add-iam-policy-binding "${SA_RUNTIME}" \
  --member "serviceAccount:${SA_DESPLIEGUE}" --role roles/iam.serviceAccountUser
verde "Cuentas y permisos listos."

paso "Federación de identidades para GitHub Actions (sin llaves)"
NUMERO="$(numero_proyecto)"
if ! gcloud iam workload-identity-pools describe "${POOL_WIF}" --location global >/dev/null 2>&1; then
  gcloud iam workload-identity-pools create "${POOL_WIF}" --location global --display-name "GitHub Actions"
fi
if ! gcloud iam workload-identity-pools providers describe "${PROVEEDOR_WIF}" \
    --location global --workload-identity-pool "${POOL_WIF}" >/dev/null 2>&1; then
  gcloud iam workload-identity-pools providers create-oidc "${PROVEEDOR_WIF}" \
    --location global --workload-identity-pool "${POOL_WIF}" \
    --display-name "Repo reservas-canchas-cun" \
    --issuer-uri "https://token.actions.githubusercontent.com" \
    --attribute-mapping "google.subject=assertion.sub,attribute.repository=assertion.repository,attribute.repository_id=assertion.repository_id,attribute.ref=assertion.ref" \
    --attribute-condition "assertion.repository_id == '${REPO_GITHUB_ID}'"
fi
# Solo los flujos de este repositorio pueden actuar como la cuenta de despliegue.
reintentar gcloud iam service-accounts add-iam-policy-binding "${SA_DESPLIEGUE}" \
  --role roles/iam.workloadIdentityUser \
  --member "principalSet://iam.googleapis.com/projects/${NUMERO}/locations/global/workloadIdentityPools/${POOL_WIF}/attribute.repository_id/${REPO_GITHUB_ID}"
PROVEEDOR="projects/${NUMERO}/locations/global/workloadIdentityPools/${POOL_WIF}/providers/${PROVEEDOR_WIF}"
verde "Federación lista."

paso "Listo. Cree estas VARIABLES (no secretos) en GitHub:"
echo "    Repositorio > Settings > Secrets and variables > Actions > pestaña Variables > New repository variable"
echo
printf '    %-18s %s\n' GCP_PROJECT_ID "${PROJECT_ID}"
printf '    %-18s %s\n' GCP_REGION "${REGION}"
printf '    %-18s %s\n' GCP_WIF_PROVIDER "${PROVEEDOR}"
printf '    %-18s %s\n' GCP_DEPLOYER_SA "${SA_DESPLIEGUE}"
echo
amarillo "Siguiente paso: bash infra/gcp/02-secretos.sh"
