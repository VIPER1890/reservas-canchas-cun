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


CanchaYa contará con funcionalidades para administrar las canchas deportivas y gestionar las reservas realizadas por los clientes. El sistema permitirá consultar la información de cada cancha, registrar nuevas reservas y mantener actualizados los datos correspondientes.

Entidades principales

El sistema manejará las siguientes entidades:

Cancha: almacenará información como el nombre, tipo de deporte, ubicación, precio por hora y estado de disponibilidad (activa o inactiva).

Reserva: permitirá registrar las solicitudes de los clientes, incluyendo la cancha seleccionada, nombre y teléfono del cliente, fecha, hora de inicio, hora de finalización y estado de la reserva.

Usuario: gestiona el acceso de los administradores encargados de mantener la información del sistema.

Inasistencia: registra que un cliente no llegó a su reserva. Con 2 inasistencias en 12 meses su celular queda bloqueado 7 días.

Código OTP: guarda, cifrado y por poco tiempo, el código de 6 dígitos con el que el cliente verifica su celular.

Las entidades Cancha y Reserva estarán relacionadas, ya que una cancha podrá tener varias reservas, mientras que cada reserva corresponderá a una cancha.

Vistas principales del sitio web

La aplicación contará con las siguientes vistas:

Inicio o Dashboard: mostrará un resumen de la actividad del sistema, incluyendo las reservas del día y las canchas registradas.

Catálogo de canchas: permitirá consultar las canchas disponibles y filtrar los resultados según el deporte.

Formulario de registro y edición: permitirá crear y modificar la información de las canchas y las reservas, incluyendo las validaciones necesarias.

Detalle de cancha: presentará la información de cada cancha, sus horarios y las reservas asociadas.

Mis reservas: el cliente que verificó su celular consulta, modifica o cancela sus propias reservas.

Historial de reservas: el administrador revisa todas las reservas registradas.

Reglas generales de funcionamiento

El sistema deberá validar que las reservas correspondan a canchas activas, que los horarios sean válidos y que no existan otras reservas para la misma cancha en el mismo intervalo de tiempo. También permitirá modificar o cancelar las reservas registradas. Cada celular puede tener máximo 2 reservas futuras confirmadas.

La verificación del celular es una simulación: no hay envío real de SMS y el código se muestra en pantalla.

## Stack tecnológico

| Capa | Tecnología | Despliegue (GCP Free Tier) |
|---|---|---|
| Frontend | React + Vite + Tailwind CSS | Firebase Hosting |
| Backend | Node.js + Express (API REST) | Cloud Run |
| Base de datos | MongoDB con Mongoose | MongoDB Atlas M0 (gratuito) alojado en región de Google Cloud |
| Pruebas | Jest + Supertest, Vitest, Postman/Newman, Playwright | Ejecución local y en CI |
| Control de versiones | Git + GitHub | Repositorio compartido |

> La justificación del stack, los diagramas C4 y el MER están en el [documento de arquitectura](docs/arquitectura.md).

## Estructura del repositorio

```
.
├── frontend/          # Aplicación React + Tailwind (Actividad 2)
├── backend/           # API REST Express + persistencia (Actividad 3)
├── infra/gcp/         # Scripts de despliegue en Google Cloud (Actividad 4)
├── tests/             # QA (Actividad 5): colección Postman, Newman y pruebas de interfaz con Playwright
└── docs/
    ├── matriz-roles.md    # Matriz de asignación de roles (RACI)
    ├── arquitectura.md    # Documento de arquitectura (Actividad 1)
    ├── nube.md            # Propuesta y despliegue en GCP (Actividad 4)
    ├── guia-despliegue-gcp.md  # Guía paso a paso del despliegue
    ├── pruebas.md         # Matriz de casos de prueba (Actividad 5)
    ├── mejoras-pendientes.md  # Pulido pendiente antes de la entrega
    ├── diagramas/         # C4 / componentes, MER
    └── evidencias/        # Capturas de pantalla
```

## Equipo y roles

Consulta la [matriz de asignación de roles](docs/matriz-roles.md).

## Forma de trabajo

Para que el historial de commits demuestre la participación de ambos integrantes, revisa [CONTRIBUTING.md](CONTRIBUTING.md).

El repositorio usa una rama por área (`frontend`, `backend`, `qa-cloud`) que se integra en `develop` y, al cerrar cada entrega, en `main`. El detalle está en [CONTRIBUTING.md](CONTRIBUTING.md#ramas-del-repositorio).

## Enlaces del proyecto

- Sitio desplegado (Firebase Hosting): <https://canchaya-cun1890.web.app>
- API desplegada (Cloud Run): <https://canchaya-api-7eani7e7ha-uc.a.run.app/api> · documentación Swagger: <https://canchaya-api-7eani7e7ha-uc.a.run.app/api/docs>
- Cómo se desplegó: [docs/nube.md](docs/nube.md) y [guía paso a paso](docs/guia-despliegue-gcp.md)
- Video de sustentación (YouTube): *pendiente*
