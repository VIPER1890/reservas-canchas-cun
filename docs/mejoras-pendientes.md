# Mejoras pendientes (pulido antes de la entrega)

Lista de mejoras pequeñas e independientes para las semanas que quedan. Cada una cabe en una rama corta desde `develop` y un PR propio, siguiendo [CONTRIBUTING.md](../CONTRIBUTING.md). Responsable sugerido: **Yesid** (frontend, QA y video).

| # | Mejora | Dónde | Cómo saber que quedó |
|---|---|---|---|
| 1 | Quitar la advertencia de lint de `AuthContext.jsx`: mover el hook `useAuth` a su propio archivo (`src/context/useAuth.js`) | `frontend/src/context/` | `npm run lint` sin advertencias |
| 2 | Pruebas de componentes con React Testing Library para `Campo`, `SelectorHorario` y `TarjetaCancha` (añadir `@testing-library/react` y `jsdom` a Vitest) | `frontend/src/components/*.test.jsx` | `npm test` con las nuevas pruebas en verde y filas nuevas en la matriz de `docs/pruebas.md` |
| 3 | Página **Consultar mi reserva**: el cliente pega el código de su reserva y ve el detalle, con botones para modificar o cancelar (la API ya tiene `GET /api/reservas/:id` y `PATCH /cancelar`) | `frontend/src/pages/` | Nuevo caso E2E en `tests/e2e/` |
| 4 | Buscador y filtro por precio en el catálogo, además del filtro por deporte | `frontend/src/pages/Catalogo.jsx` | Captura en móvil y escritorio |
| 5 | Auditoría de accesibilidad y rendimiento con Lighthouse sobre el sitio en producción, corregir lo que salga en rojo y guardar el reporte | `docs/evidencias/act5-lighthouse.png` | Puntaje de Accesibilidad de 90 o más |
| 6 | Más casos en la colección Postman: actualizar una cancha que no existe (404), reactivar una reserva cancelada que ya choca (409) y listar reservas con un filtro inválido (400) | `tests/postman/` | La colección sigue en verde en local y en producción |
| 7 | Guion y grabación del video de sustentación (Actividad 6): arquitectura y roles, demo de punta a punta y ejecución en vivo de Postman y de las pruebas | `docs/guion-video.md` | Enlace de YouTube (público o no listado) en el README |
