# Guía paso a paso: desplegar CanchaYa en Google Cloud

Esta guía es para Camilo (responsable de la Actividad 4). Lleva de una cuenta de Google Cloud vacía a un sitio público funcionando, con las capturas que pide la rúbrica. Tiempo estimado: **60 a 90 minutos** la primera vez.

> **Regla de oro:** ninguna contraseña, cadena de conexión o llave se pega en el chat, en un commit, en un issue ni en el informe. Las credenciales viven solo en tu gestor de contraseñas, en MongoDB Atlas y en Secret Manager. Los scripts las piden sin mostrarlas en pantalla.

Las secciones técnicas para el informe están en [nube.md](nube.md).

## Índice

0. [Antes de empezar](#0-antes-de-empezar)
1. [Crear el proyecto de Google Cloud](#1-crear-el-proyecto-de-google-cloud)
2. [Vincular la facturación (prueba gratuita)](#2-vincular-la-facturación-prueba-gratuita)
3. [Crear el presupuesto con alertas](#3-crear-el-presupuesto-con-alertas)
4. [Crear la base de datos en MongoDB Atlas](#4-crear-la-base-de-datos-en-mongodb-atlas)
5. [Agregar Firebase al proyecto](#5-agregar-firebase-al-proyecto)
6. [Preparar el proyecto desde Cloud Shell](#6-preparar-el-proyecto-desde-cloud-shell)
7. [Guardar los secretos](#7-guardar-los-secretos)
8. [Desplegar la API, los datos y el frontend](#8-desplegar-la-api-los-datos-y-el-frontend)
9. [Activar el despliegue continuo con GitHub Actions](#9-activar-el-despliegue-continuo-con-github-actions)
10. [Tomar las capturas de evidencia](#10-tomar-las-capturas-de-evidencia)
11. [Actualizar los enlaces del informe](#11-actualizar-los-enlaces-del-informe)
12. [Problemas frecuentes](#12-problemas-frecuentes)

## 0. Antes de empezar

- Cuenta de Google con acceso a <https://console.cloud.google.com>.
- Tarjeta de crédito o débito para activar la prueba gratuita (Google no cobra durante la prueba; solo verifica la identidad).
- Que en `develop` ya estén unidos el backend (PR de la rama `backend`) y esta configuración (PR de la rama `qa-cloud`). Los scripts necesitan las carpetas `backend/`, `frontend/` e `infra/gcp/`.
- Un gestor de contraseñas (el de Google Chrome sirve) para guardar la contraseña de Atlas.

Abre un documento aparte donde irás anotando **solo datos no secretos**: el ID del proyecto, la URL de la API y la URL del sitio.

## 1. Crear el proyecto de Google Cloud

1. Entra a <https://console.cloud.google.com/projectcreate>.
2. **Nombre del proyecto:** `CanchaYa`.
3. Debajo del nombre aparece el **ID del proyecto** (por ejemplo `canchaya-123456`). Haz clic en *Editar* si quieres uno más legible, por ejemplo `canchaya-cun`. Debe ser único en todo Google Cloud.
4. **Ubicación:** *Sin organización*.
5. Clic en **Crear** y, cuando termine, selecciónalo en el selector de proyectos de la barra superior.

Anota el **ID del proyecto**: lo usarás en todos los pasos (en esta guía aparece como `TU_PROYECTO`).

## 2. Vincular la facturación (prueba gratuita)

Google Cloud exige una cuenta de facturación incluso para la capa gratuita.

1. Menú ☰ > **Facturación**.
2. Si es tu primera vez, clic en **Comenzar la prueba gratuita** (crédito de USD 300 por 90 días). Si ya tenías una cuenta de facturación, clic en **Vincular una cuenta de facturación** y elígela.
3. Confirma que en *Facturación > Administración de cuentas* el proyecto `CanchaYa` aparece vinculado.

Al terminar la prueba, si no actualizas a cuenta pagada, Google detiene los recursos en lugar de cobrar.

## 3. Crear el presupuesto con alertas

1. Menú ☰ > **Facturación** > **Presupuestos y alertas** > **Crear presupuesto**.
2. **Nombre:** `CanchaYa USD 1`. **Proyectos:** `CanchaYa`. **Servicios:** todos.
3. **Importe:** tipo *Importe especificado*, **1 USD** (o el equivalente en tu moneda).
4. **Umbrales:** 50 %, 90 % y 100 % del gasto real. Activa *Enviar alertas por correo a administradores y usuarios de facturación*.
5. **Finalizar**.
6. 📸 **Captura `act4-01-facturacion-presupuesto.png`**: la lista de presupuestos con `CanchaYa USD 1`.

## 4. Crear la base de datos en MongoDB Atlas

1. Crea una cuenta gratuita en <https://www.mongodb.com/cloud/atlas/register> (puedes entrar con tu cuenta de Google). No pide tarjeta.
2. Si te lo pregunta, crea la organización y un proyecto llamado `CanchaYa`.
3. **Crear el clúster:** botón **Create** (o *Build a Database*) >
   - Tipo: **Free** (M0).
   - Proveedor: **Google Cloud**.
   - Región: **Iowa (us-central1)**. Si no aparece disponible para el plan gratuito, elige la región de Google en EE. UU. más cercana que ofrezca *Free* y anótala para el informe.
   - Nombre: `canchaya-cluster`.
   - Desmarca *Preload sample dataset*.
   - Clic en **Create Deployment**.
4. **Usuario de la base de datos.** Atlas ofrece crear uno en la ventana siguiente. Si la cierras, ve a *Security > Database Access > Add New Database User*:
   - Método: **Password**. Usuario: `canchaya-app`.
   - Clic en **Autogenerate Secure Password**, luego en **Copy**, y guárdala de inmediato en tu gestor de contraseñas. No la pegues en ningún chat.
   - *Database User Privileges* > **Specific Privileges** > rol `readWrite`, base de datos `canchaya` (déjala sin colección).
   - **Add User**.
5. **Acceso de red:** *Security > Network Access > Add IP Address* > **Allow access from anywhere** (`0.0.0.0/0`). Comentario: `Cloud Run (sin IP fija en capa gratuita)`. **Confirm**.
   La razón y las mitigaciones están en [nube.md, sección 11](nube.md#11-riesgos-y-decisiones).
6. **Cadena de conexión:** *Database > Clusters > Connect > Drivers*. Copia la cadena, que se ve así:
   ```
   mongodb+srv://canchaya-app:<db_password>@canchaya-cluster.abcde.mongodb.net/?retryWrites=true&w=majority&appName=canchaya-cluster
   ```
   Arma la versión final **en tu gestor de contraseñas o en un bloc de notas local** (no en el chat):
   - Reemplaza `<db_password>` por la contraseña real.
   - Agrega el nombre de la base `canchaya` justo antes del `?`: `...mongodb.net/canchaya?retryWrites=true&w=majority&appName=canchaya-cluster`.
   - Si la contraseña tuviera símbolos como `@ : / ? # %`, codifícalos (o genera otra solo con letras y números).
7. 📸 **Captura `act4-02-atlas-cluster.png`**: la página *Clusters* mostrando `canchaya-cluster`, etiqueta **FREE**, **GCP / Iowa (us-central1)**.
8. 📸 **Captura `act4-03-atlas-red-usuario.png`**: *Database Access* con `canchaya-app` y `readWrite@canchaya` (si prefieres, junta en una misma imagen *Network Access*). Asegúrate de que no se vea ninguna contraseña.

## 5. Agregar Firebase al proyecto

1. Entra a <https://console.firebase.google.com> con la misma cuenta de Google.
2. **Crear un proyecto** > en el campo de nombre, abajo, elige **Agregar Firebase a un proyecto de Google Cloud** (o escribe y selecciona `CanchaYa` de la lista de proyectos existentes).
3. Acepta las condiciones. **Desactiva Google Analytics** (no se necesita). **Continuar**.
4. Firebase dirá que el proyecto usa el plan **Blaze** porque ya tiene facturación: es normal. Las cuotas gratuitas de Hosting son las mismas del plan gratuito (ver [nube.md, sección 4.3](nube.md#43-políticas-de-facturación)).
5. En el menú izquierdo: **Compilación > Hosting > Comenzar**. Puedes cerrar el asistente sin seguir sus pasos: el script del paso 8 hace el despliegue.
6. En *Hosting* fíjate en el dominio que muestra: normalmente `TU_PROYECTO.web.app`. **Si es distinto** (por ejemplo `TU_PROYECTO-1a2b3.web.app`), anota la parte antes de `.web.app`: la usarás como `SITIO_FIREBASE` en el paso 6.

## 6. Preparar el proyecto desde Cloud Shell

Cloud Shell es una terminal en el navegador que ya trae `gcloud`, `docker`, `git` y `node`. No necesitas instalar nada en tu computador.

1. En <https://console.cloud.google.com>, con el proyecto `CanchaYa` seleccionado, haz clic en el ícono **Activar Cloud Shell** (`>_`, arriba a la derecha). Si pregunta, **Autorizar**.
2. Copia y ejecuta (cambia `TU_PROYECTO` por tu ID):
   ```bash
   git clone https://github.com/VIPER1890/reservas-canchas-cun.git
   cd reservas-canchas-cun
   git checkout develop

   export PROJECT_ID=TU_PROYECTO
   # Solo si en el paso 5 el sitio de Firebase tenía otro nombre:
   # export SITIO_FIREBASE=nombre-del-sitio

   nvm install 22        # Node 22, que exige el backend
   gcloud config set project "$PROJECT_ID"
   ```
3. Ejecuta la preparación:
   ```bash
   bash infra/gcp/01-preparar-proyecto.sh
   ```
   Tarda de 2 a 4 minutos. Activa las API, crea Artifact Registry, las cuentas de servicio con permisos mínimos y la federación con GitHub. Al final imprime **cuatro variables** (`GCP_PROJECT_ID`, `GCP_REGION`, `GCP_WIF_PROVIDER`, `GCP_DEPLOYER_SA`). Cópialas a tu documento de notas: no son secretas y las usarás en el paso 9. Si no las ves, ejecútalo así para mostrarlas de nuevo: `bash infra/gcp/mostrar-variables.sh`.

> Si cierras Cloud Shell, al volver ejecuta de nuevo `cd reservas-canchas-cun && export PROJECT_ID=TU_PROYECTO && nvm use 22` antes de seguir.

## 7. Guardar los secretos

```bash
bash infra/gcp/02-secretos.sh
```

El script pide `MONGODB_URI:`. **Pega la cadena final del paso 4.6** y presiona Enter. No se verá nada en pantalla: es a propósito. El script revisa que tenga el formato correcto y que incluya `/canchaya`, la guarda en Secret Manager y genera un `JWT_SECRET` aleatorio.

Si te equivocaste, vuelve a ejecutarlo: reemplaza el valor y destruye la versión anterior.

📸 **Captura `act4-04-secret-manager.png`**: Menú ☰ > **Seguridad > Secret Manager**, con `mongodb-uri` y `jwt-secret` en la lista (no abras el valor).

## 8. Desplegar la API, los datos y el frontend

```bash
bash infra/gcp/03-desplegar-backend.sh
```

Construye la imagen Docker, la sube a Artifact Registry y despliega `canchaya-api` en Cloud Run. Al final prueba `/api/health` y muestra la **URL de la API**. Anótala.

```bash
bash infra/gcp/04-sembrar-datos.sh
```

Pide una **contraseña para el administrador** del sitio (`admin@canchaya.co`). Inventa una nueva de al menos 8 caracteres, guárdala en tu gestor y compártela con Yesid por un canal privado, no por el grupo ni por el repositorio. El script carga 5 canchas y reservas de ejemplo. Solo se ejecuta una vez (si lo repites, no duplica nada).

```bash
bash infra/gcp/05-desplegar-frontend.sh
```

Compila React apuntando a tu API y publica en Firebase Hosting. Muestra la **URL del sitio** (`https://TU_PROYECTO.web.app`). Anótala.

Por último, la prueba de conectividad, guardando el resultado como evidencia:

```bash
bash infra/gcp/verificar.sh | tee docs/evidencias/act4-verificacion.txt
```

Deben salir **16 correctas, 0 fallidas**. Abre el archivo con el editor de Cloud Shell (botón *Abrir editor*) y descárgalo (clic derecho > *Download*), o súbelo desde tu computador al repositorio en `docs/evidencias/` en la rama `qa-cloud`.

Abre el sitio en el navegador, entra a una cancha, crea una reserva e inicia sesión como administrador para confirmar que todo funciona.

## 9. Activar el despliegue continuo con GitHub Actions

1. En GitHub: repositorio > **Settings > Secrets and variables > Actions** > pestaña **Variables** > **New repository variable**.
2. Crea las cuatro variables que imprimió el paso 6, con el mismo nombre y valor:
   `GCP_PROJECT_ID`, `GCP_REGION`, `GCP_WIF_PROVIDER`, `GCP_DEPLOYER_SA`.
   (Son *Variables*, no *Secrets*: no contienen credenciales. El acceso se controla con la federación de identidades, que solo acepta este repositorio.)
3. Pestaña **Actions** > **Despliegue · Google Cloud** > **Run workflow** > rama `develop` (o `main`) > componente `todo` > **Run workflow**.
4. Espera a que los dos trabajos queden en verde (4 a 6 minutos). En el resumen de la ejecución aparece la URL de la API y el resultado de `verificar.sh`.
5. 📸 **Captura `act4-09-github-actions.png`**: la ejecución en verde con su resumen.

Desde ahora, cada vez que se una un PR de `develop` a `main` con cambios en `backend/`, `frontend/` o `infra/gcp/`, se vuelve a desplegar solo.

## 10. Tomar las capturas de evidencia

Guárdalas en `docs/evidencias/` con estos nombres exactos (ya están referenciados en [nube.md](nube.md#10-evidencias-de-aprovisionamiento-en-consola)). Antes de cada captura revisa que no se vea ninguna contraseña ni la cadena de conexión.

| Archivo | Dónde tomarla |
|---|---|
| `act4-01-facturacion-presupuesto.png` | Facturación > Presupuestos y alertas (paso 3) |
| `act4-02-atlas-cluster.png` | Atlas > Clusters (paso 4) |
| `act4-03-atlas-red-usuario.png` | Atlas > Database Access / Network Access (paso 4) |
| `act4-04-secret-manager.png` | Seguridad > Secret Manager (paso 7) |
| `act4-05-cloud-run-servicio.png` | Cloud Run > `canchaya-api`: cabecera con la URL y la región, pestaña *Métricas* |
| `act4-06-cloud-run-variables.png` | Cloud Run > `canchaya-api` > *Revisiones* > revisión activa > *Contenedores*: variables y secretos referenciados, escalado mín. 0 / máx. 2 |
| `act4-07-artifact-registry.png` | Artifact Registry > `canchaya` > `canchaya-api` (lista de imágenes) |
| `act4-08-firebase-hosting.png` | Consola de Firebase > Hosting: dominios y historial de versiones |
| `act4-09-github-actions.png` | GitHub > Actions (paso 9) |
| `act4-10-sitio-en-produccion.png` | Navegador en `https://TU_PROYECTO.web.app` mostrando el catálogo con datos, con la barra de direcciones visible |
| `act4-11-swagger-produccion.png` | Navegador en `https://…run.app/api/docs` con un `GET /canchas` ejecutado (*Try it out*) |
| `act4-12-iam-cuentas-servicio.png` | IAM y administración > Cuentas de servicio (se ven `canchaya-api-run` y `github-deployer`) |

Súbelas a la rama `qa-cloud` desde tu cuenta (así quedan como tus commits):

```bash
git checkout qa-cloud && git pull
# copia las imágenes a docs/evidencias/
git add docs/evidencias/act4-*
git commit -m "docs(nube): evidencias de aprovisionamiento en Google Cloud"
git push
```

## 11. Actualizar los enlaces del informe

Las URL públicas no son secretas. Reemplaza los marcadores en:

- [`README.md`](../README.md), sección *Enlaces del proyecto*: sitio desplegado y API.
- [`docs/nube.md`](nube.md), sección 1: tabla de URL públicas.

También puedes pasarle las dos URL a Claude para que lo haga.

## 12. Problemas frecuentes

| Síntoma | Causa probable | Solución |
|---|---|---|
| `El proyecto no tiene facturación activa` | Paso 2 incompleto | Vincula la cuenta de facturación y vuelve a ejecutar el script 1. |
| `03-desplegar-backend.sh` termina con `La API no respondió 200` | La API no pudo conectarse a Atlas | `gcloud run services logs read canchaya-api --region us-central1 --limit 50`. Si dice `bad auth`, la contraseña de la URI es incorrecta: repite el paso 7. Si dice `timed out`, revisa *Network Access* en Atlas (`0.0.0.0/0`). Después vuelve a ejecutar el script 3. |
| El sitio carga pero dice que no puede conectar con la API, y la consola del navegador muestra un error de CORS | El dominio de Firebase no es `TU_PROYECTO.web.app` | `export SITIO_FIREBASE=nombre-real` y repite los scripts 3 y 5. |
| `Failed to authenticate` en el script 5 | Firebase no está agregado al proyecto | Completa el paso 5. En tu propio computador (no en Cloud Shell) ejecuta antes `npx firebase-tools login`. |
| `Permission denied` o `iam.serviceAccounts.actAs` en GitHub Actions | Faltan variables o el script 1 no terminó | Revisa las cuatro variables del paso 9 y vuelve a ejecutar el script 1 (es seguro repetirlo). |
| La primera petición tarda 2 o 3 segundos | Arranque en frío (escala a cero) | Es esperado. Abre `/api/health` un minuto antes de la demo. |
| `nvm: command not found` | Cloud Shell nuevo | Cierra y abre Cloud Shell, o usa `source ~/.nvm/nvm.sh`. |

Para borrar todo al final del semestre: Consola > IAM y administración > Configuración > **Cerrar** el proyecto `CanchaYa`, y en Atlas *Terminate* el clúster.
