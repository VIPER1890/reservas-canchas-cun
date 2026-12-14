# Cómo trabajamos en el repositorio

La rúbrica evalúa la **trazabilidad de commits individuales**, así que cada integrante debe subir su propio trabajo desde su cuenta de GitHub.

## Configuración inicial (una sola vez)

```bash
git clone https://github.com/VIPER1890/reservas-canchas-cun.git
cd reservas-canchas-cun
git config user.name "Tu Nombre"
git config user.email "el-correo-de-tu-cuenta-de-github"
```

## Flujo de trabajo

1. Actualiza `main` antes de empezar: `git checkout main && git pull`.
2. Crea una rama por tarea: `git checkout -b feature/frontend-catalogo`.
3. Haz commits pequeños y descriptivos: `git commit -m "feat(frontend): vista de catálogo de canchas"`.
4. Sube la rama: `git push -u origin feature/frontend-catalogo`.
5. Abre un Pull Request hacia `main` y pide revisión a tu compañero.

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
