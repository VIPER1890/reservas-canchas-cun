# Backend · CanchaYa

API REST con Node.js + Express (Actividad 3). Responsable: Camilo.

## Endpoints previstos

| Método | Ruta | Descripción |
|---|---|---|
| GET | `/api/canchas` | Listar canchas |
| GET | `/api/canchas/:id` | Detalle de una cancha |
| POST | `/api/canchas` | Crear cancha |
| PUT | `/api/canchas/:id` | Actualizar cancha |
| DELETE | `/api/canchas/:id` | Eliminar cancha |
| GET | `/api/reservas` | Listar reservas (filtro por cancha o fecha) |
| GET | `/api/reservas/:id` | Detalle de una reserva |
| POST | `/api/reservas` | Crear reserva (409 si el horario está ocupado) |
| PUT | `/api/reservas/:id` | Actualizar reserva |
| DELETE | `/api/reservas/:id` | Cancelar reserva |
