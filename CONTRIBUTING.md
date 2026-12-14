# Cómo trabajamos en el repositorio

La rúbrica evalúa la **trazabilidad de commits individuales**, así que cada integrante debe subir su propio trabajo desde su cuenta de GitHub.

## Configuración inicial (una sola vez)

```bash
git clone https://github.com/VIPER1890/reservas-canchas-cun.git
cd reservas-canchas-cun
git config user.name "Tu Nombre"
git config user.email "el-correo-de-tu-cuenta-de-github"
```

## Ramas del repositorio

Trabajamos con una rama por área. Todo entra a `develop` mediante Pull Request y, al cierre de cada entrega, `develop` pasa a `main`.

```
main ──────────────────────────────────────────●──  (versión entregada)
  └── develop ──●──────●──────●────────────────┘     (integración)
        ├── frontend ─┘      │      │                Actividad 2
        ├── backend ─────────┘      │                Actividad 3
        └── qa-cloud ───────────────┘                Actividades 4 y 5
```

| Rama | Contenido | Responsable (A) | Apoyo |
|---|---|---|---|
| `main` | Versión estable que se entrega y se despliega | Ambos | — |
| `develop` | Integración de todas las áreas; base de las demás ramas | Ambos | — |
| `frontend` | `frontend/` (React + Vite + Tailwind) | Yesid | Camilo |
| `backend` | `backend/`, `.github/workflows/backend.yml` | Camilo | Yesid |
| `qa-cloud` | `tests/postman/`, `docs/pruebas.md`, `docs/nube.md`, configuración de despliegue en GCP | Camilo (nube) · Yesid (QA) | — |

La documentación general (`docs/arquitectura.md`, `README.md`) entra a `develop` con su propio Pull Request.

### Reglas

1. Nadie hace commits directos en `main` ni en `develop`: solo se actualizan por Pull Request.
2. Cada PR de área va hacia `develop` y lo revisa el compañero antes de unirlo.
3. Cuando `develop` está estable (por ejemplo, al terminar una actividad), se abre un PR `develop → main`.
4. Si `develop` avanzó, trae esos cambios a tu rama antes de seguir: `git merge origin/develop`.

## Flujo de trabajo diario

```bash
git fetch origin
git checkout frontend            # o backend, o qa-cloud
git pull                         # trae lo último de tu rama
git merge origin/develop         # opcional: trae lo que ya se integró
# ... cambios ...
git add .
git commit -m "feat(frontend): vista de catálogo de canchas"
git push
```

Luego abre (o actualiza) el Pull Request de tu rama hacia `develop` y pide revisión a tu compañero. Si prefieres aislar una tarea concreta, crea una rama corta desde la de tu área (`git checkout -b frontend/catalogo frontend`) y ábrele un PR hacia esa rama de área.

## Convención de commits

| Prefijo | Uso |
|---|---|
| `feat:` | Nueva funcionalidad |
| `fix:` | Corrección de errores |
| `docs:` | Documentación |
| `test:` | Pruebas |
| `chore:` | Configuración, dependencias |

## Variables de entorno

Nunca subas archivos `.env` con credenciales. Usa `.env.example` como plantilla.
