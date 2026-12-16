# CanchaYa · Reservas de canchas deportivas

Sitio web full-stack para reservar canchas deportivas (fútbol 5, microfútbol, baloncesto, voleibol), desarrollado para la **Actividad de Conocimiento Aplicado (ACA)** de la asignatura **Ingeniería Web** de la CUN.

| | |
|---|---|
| **Asignatura** | Ingeniería Web |
| **Docente** | Pedro Daniel Ospina Arias |
| **Integrantes** | Camilo ([@VIPER1890](https://github.com/VIPER1890)) · Yesid Puentes ([@yesidpuentes-lang](https://github.com/yesidpuentes-lang)) |
| **Nube** | Google Cloud Platform (Free Tier) |

## Caso de negocio

En muchos establecimientos deportivos, la administración de las canchas y sus reservas se realiza mediante llamadas, mensajes de WhatsApp o registros manuales. Esta forma de organización puede generar dificultades para controlar los horarios, consultar la disponibilidad de los espacios y llevar un seguimiento de las reservas.

A partir de esta situación, se plantea el desarrollo de CanchaYa, una plataforma web orientada a facilitar la gestión de canchas deportivas y sus reservas. El sistema permitirá a los usuarios consultar los espacios disponibles, conocer sus características y realizar reservas en línea. Asimismo, contará con herramientas para que los administradores puedan gestionar las canchas y supervisar las reservas registradas.

El propósito es centralizar la información y ofrecer una forma más organizada de administrar y consultar las reservas deportivas.

## Alcance funcional

**Entidades (mínimo 2 relacionadas, con CRUD completo):**

- **Cancha**: nombre, deporte, ubicación, precio por hora y estado (activa/inactiva).
- **Reserva**: cancha (relación 1:N), nombre y teléfono del cliente, fecha, hora de inicio y fin, y estado.
- *(Opcional)* **Usuario**: para autenticación del administrador.

**Vistas del frontend (mínimo 4):**

1. Inicio / Dashboard: resumen de reservas del día y canchas disponibles.
2. Catálogo de canchas: listado con filtros por deporte.
3. Formulario de reserva o cancha: crear y editar, con validaciones en el cliente.
4. Detalle de cancha: horarios ocupados y reservas asociadas.

## Stack tecnológico (propuesta)

| Capa | Tecnología | Despliegue (GCP Free Tier) |
|---|---|---|
| Frontend | React + Vite + Tailwind CSS | Firebase Hosting |
| Backend | Node.js + Express (API REST) | Cloud Run |
| Base de datos | MongoDB con Mongoose | MongoDB Atlas M0 (gratuito) alojado en región de Google Cloud |
| Pruebas | Jest + Supertest, colección Postman | Ejecución local y en CI |
| Control de versiones | Git + GitHub | Repositorio compartido |

> La propuesta de stack se valida y justifica en la Actividad 1 (`docs/arquitectura.md`). Si el equipo prefiere una base de datos relacional, la alternativa es PostgreSQL en una VM `e2-micro` Always Free de Compute Engine.

## Estructura del repositorio

```
.
├── frontend/          # Aplicación React + Tailwind (Actividad 2)
├── backend/           # API REST Express + persistencia (Actividad 3)
├── tests/postman/     # Colección de pruebas de endpoints (Actividad 5)
└── docs/
    ├── matriz-roles.md    # Matriz de asignación de roles (RACI)
    ├── arquitectura.md    # Documento de arquitectura (Actividad 1)
    ├── nube.md            # Propuesta y despliegue en GCP (Actividad 4)
    ├── pruebas.md         # Matriz de casos de prueba (Actividad 5)
    ├── diagramas/         # C4 / componentes, MER
    └── evidencias/        # Capturas de pantalla
```

## Equipo y roles

Consulta la [matriz de asignación de roles](docs/matriz-roles.md).

## Forma de trabajo

Para que el historial de commits demuestre la participación de ambos integrantes, revisa [CONTRIBUTING.md](CONTRIBUTING.md).

## Enlaces del proyecto

- Sitio desplegado: *pendiente*
- API desplegada: *pendiente*
- Video de sustentación (YouTube): *pendiente*
