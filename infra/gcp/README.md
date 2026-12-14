# Infraestructura en Google Cloud

Scripts para desplegar CanchaYa en la capa gratuita de Google Cloud (Actividad 4). Se ejecutan desde **Google Cloud Shell**, en la raíz del repositorio, en este orden. Todos se pueden repetir sin duplicar recursos.

| Script | Qué hace |
|---|---|
| `config.env` | Nombres y opciones (sin secretos). Defina `PROJECT_ID` antes de empezar. |
| `01-preparar-proyecto.sh` | APIs, Artifact Registry con limpieza, cuentas de servicio y federación con GitHub. |
| `02-secretos.sh` | Guarda `MONGODB_URI` (pedida sin mostrarla) y genera `JWT_SECRET` en Secret Manager. |
| `03-desplegar-backend.sh` | Imagen Docker → Artifact Registry → Cloud Run. |
| `04-sembrar-datos.sh` | Datos iniciales en Atlas (solo la primera vez). |
| `05-desplegar-frontend.sh` | Build de React con la URL de la API → Firebase Hosting. |
| `verificar.sh` | 16 comprobaciones de conectividad, CORS y seguridad. |
| `mostrar-variables.sh` | Vuelve a mostrar las 4 variables de GitHub Actions (por si se perdió la salida del paso 1). |

```bash
export PROJECT_ID=su-proyecto
nvm install 22
bash infra/gcp/01-preparar-proyecto.sh
bash infra/gcp/02-secretos.sh
bash infra/gcp/03-desplegar-backend.sh
bash infra/gcp/04-sembrar-datos.sh
bash infra/gcp/05-desplegar-frontend.sh
bash infra/gcp/verificar.sh
```

Los scripts 3 y 5 también los usa el flujo [`deploy-gcp.yml`](../../.github/workflows/deploy-gcp.yml).

Guía completa: [docs/guia-despliegue-gcp.md](../../docs/guia-despliegue-gcp.md) · Sección del informe: [docs/nube.md](../../docs/nube.md).
