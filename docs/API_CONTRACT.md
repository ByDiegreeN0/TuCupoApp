# Contrato de la API

Lo que la app espera del backend. El servidor simulado (`src/mock-server/server.ts`) ya cumple estas mismas reglas y sirve como referencia ejecutable.

## Convenciones

| Tema | Regla |
| --- | --- |
| Base | `EXPO_PUBLIC_API_URL`, por ejemplo `https://api.ejemplo.com/v1` |
| Formato | JSON en UTF-8, salvo la subida de imágenes (`multipart/form-data`) |
| Sesión | `Authorization: Bearer <token>` en todo, menos iniciar sesión, registro y consultar un negocio por su código |
| Instantes | ISO 8601 en UTC con milisegundos: `2026-12-28T21:00:00.000Z` |
| Días sueltos | `AAAA-MM-DD`, en hora de Bogotá |
| Dinero y duración | Enteros: pesos colombianos y minutos |
| Sin valor | `null`, nunca un campo ausente. Los textos vacíos son `""` |
| Tiempo máximo | La app espera 15 segundos por respuesta |

**El backend valida en cada petición el token, el permiso y a quién pertenece el dato.** Lo que oculta la app no es seguridad. Ver [ROLES_AND_PERMISSIONS.md](ROLES_AND_PERMISSIONS.md).

## Varios negocios

Una sola app y un solo backend atienden a varios negocios.

- Cada cuenta pertenece a **un** negocio, el del código que escribió al registrarse. El correo es único en todo el sistema.
- **El negocio sale de la sesión, nunca de la petición.** Todas las rutas con sesión ven solo los datos de ese negocio: servicios, citas, clientes, horario, panel y preguntas.
- Pedir algo de otro negocio responde `NOT_FOUND`, igual que si no existiera.
- Cada negocio tiene su propia agenda: las citas de uno no ocupan las horas de otro.

El negocio siempre tiene esta forma:

```json
{
  "id": "7c9e…",
  "code": "SPA-ROSA",
  "name": "Spa Rosa",
  "tagline": "Un rato para ti",
  "logo": "https://…",
  "theme": { "mode": "LIGHT", "primary": "#db2777", "onPrimary": "#ffffff" }
}
```

| Campo | Regla |
| --- | --- |
| `tagline` | Puede ser `""` |
| `logo` | URL o `null`. Sin logo, la app muestra las iniciales |
| `theme.mode` | `LIGHT` o `DARK` |
| `theme.primary`, `theme.onPrimary` | Siempre `#rrggbb` en minúsculas |

El backend garantiza que los colores se lean: `onPrimary` sobre `primary` tiene un contraste de 4,5 o más, y `primary` de 3 o más contra cualquier fondo entre `#f5f5f5` y `#ffffff` (`LIGHT`) o entre `#000000` y `#1f1f1f` (`DARK`). La app calcula el resto de los tonos a partir de `primary`.

## Paginación

Las listas de citas y de clientes reciben `page` (desde 1; si falta, 1) y responden:

```json
{ "items": [], "page": 1, "pageSize": 20, "total": 46 }
```

La app pide la página siguiente mientras `page × pageSize < total`. Servicios y preguntas frecuentes responden un arreglo simple.

## Errores

```json
{ "error": { "code": "SCHEDULE_CONFLICT", "message": "Texto para quien programa" } }
```

La app muestra su propio texto según `code` (`src/shared/texts/es.ts`). `message` es solo para depurar.

| HTTP | `code` | Cuándo |
| --- | --- | --- |
| 401 | `UNAUTHENTICATED` | Falta el token, venció o se cerró la sesión. La app vuelve al inicio de sesión |
| 401 | `INVALID_CREDENTIALS` | Correo o contraseña incorrectos. No digas cuál de los dos |
| 403 | `FORBIDDEN` | La cuenta no tiene el permiso |
| 404 | `NOT_FOUND` | No existe, **o existe pero es de otra persona o de otro negocio** |
| 409 | `EMAIL_IN_USE` | Ya hay una cuenta con ese correo |
| 409 | `SCHEDULE_CONFLICT` | Se cruza con otra cita |
| 409 | `APPOINTMENT_NOT_PENDING` | La cita ya está completada o cancelada |
| 409 | `SERVICE_INACTIVE` | El servicio no se puede reservar |
| 422 | `VALIDATION` | Un dato falta o tiene mal formato, o la hora no cae en un turno |
| 422 | `PAST_DATE` | La hora ya pasó |
| 422 | `TOO_FAR_AHEAD` | El día supera el límite `maxBookingDays` |
| 422 | `OUTSIDE_BUSINESS_HOURS` | No cabe en el horario de atención |
| 429 | `RATE_LIMITED` | Demasiados intentos seguidos, por ejemplo al iniciar sesión o al probar códigos de negocio. Incluye `Retry-After` |

Si la respuesta no trae un `code` conocido, la app lo deduce del estado HTTP; si tampoco puede, usa `UNKNOWN`. Sin conexión o sin respuesta a tiempo es `NETWORK`.

## Resumen de endpoints

| Método | Ruta | Permiso |
| --- | --- | --- |
| GET | `/businesses/:code` | Público |
| POST | `/auth/sign-in` | Público |
| POST | `/auth/sign-up` | Público |
| GET | `/auth/permissions` | Sesión |
| POST | `/auth/sign-out` | Sesión |
| GET | `/services` | `services.read` |
| GET | `/services/:id` | `services.read` |
| POST | `/services` | `services.write` |
| PUT | `/services/:id` | `services.write` |
| DELETE | `/services/:id` | `services.write` |
| GET | `/appointments` | `appointments.read` o `appointments.own.read` |
| GET | `/appointments/:id` | `appointments.read` o `appointments.own.read` |
| POST | `/appointments` | `appointments.own.create` |
| PATCH | `/appointments/:id` | `appointments.write` |
| POST | `/appointments/:id/complete` | `appointments.write` |
| POST | `/appointments/:id/cancel` | `appointments.write` o `appointments.own.cancel` |
| GET | `/business-hours` | Sesión |
| GET | `/availability` | `appointments.own.create` o `appointments.write` |
| GET | `/clients` | `clients.read` |
| GET | `/clients/:id` | `clients.read` |
| GET | `/dashboard` | `dashboard.read` |
| GET | `/account` | `account.read` |
| PUT | `/account` | `account.write` |
| GET | `/faq` | `faq.read` |
| POST | `/images` | `services.write` o `account.write` |

Todos los que exigen sesión pueden responder `UNAUTHENTICATED`; los que exigen permiso, también `FORBIDDEN`. Abajo solo se listan los errores adicionales.

---

## Negocio

### GET `/businesses/:code`

Para mostrar el negocio antes de crear la cuenta. No distingue mayúsculas e ignora los espacios de los lados. Respuesta `200`: el negocio.

Errores: `NOT_FOUND`, `RATE_LIMITED`.

---

## Autenticación

### POST `/auth/sign-in`

```json
{ "email": "cliente@demo.co", "password": "Cliente123" }
```

Respuesta `200`:

```json
{
  "token": "eyJhbGciOi…",
  "user": { "id": "client-1", "name": "Andrés Molina", "email": "cliente@demo.co", "phone": "3066311418", "photo": null },
  "roles": ["CLIENT"],
  "permissions": ["services.read", "appointments.own.read", "appointments.own.create", "appointments.own.cancel", "account.read", "account.write", "faq.read"],
  "business": {
    "id": "b1f0…",
    "code": "BARBERIA-CENTRAL",
    "name": "Barbería Central",
    "tagline": "Tu corte, a la hora que elijas",
    "logo": null,
    "theme": { "mode": "DARK", "primary": "#d9202b", "onPrimary": "#ffffff" }
  }
}
```

Errores: `INVALID_CREDENTIALS`, `VALIDATION`. Compara el correo en minúsculas y sin espacios. Limita los intentos.

### POST `/auth/sign-up`

```json
{ "name": "Laura Gómez", "email": "laura@correo.co", "phone": "3001234567", "password": "Segura123", "businessCode": "SPA-ROSA" }
```

Respuesta `201`: igual que iniciar sesión. Siempre crea una cuenta de cliente; ignora cualquier rol que llegue en la petición.

`businessCode` es obligatorio y decide para siempre a qué negocio pertenece la cuenta.

Errores: `VALIDATION`, `NOT_FOUND` (el código no existe; se revisa antes que el correo) y `EMAIL_IN_USE`. La clave exige 8 caracteres con letras y números; el teléfono, 10 dígitos.

### GET `/auth/permissions`

La app lo llama al abrirse con una sesión guardada y cada vez que vuelve del segundo plano, así que debe ser una consulta ligera. Respuesta `200`: igual que iniciar sesión, sin `token`. Si el negocio cambió de nombre o de colores, la app los toma de aquí.

### POST `/auth/sign-out`

Sin cuerpo. Respuesta `204`. El token deja de servir.

---

## Servicios

### GET `/services`

| Parámetro | Uso |
| --- | --- |
| `includeInactive` | `true` para verlos todos. Se ignora sin `services.write` |

Respuesta `200`:

```json
[
  {
    "id": "service-1",
    "name": "Corte clásico",
    "description": "Corte a tijera o máquina, lavado y peinado.",
    "image": "https://cdn.ejemplo.com/corte.jpg",
    "duration": 45,
    "price": 35000,
    "active": true
  }
]
```

### GET `/services/:id`

Respuesta `200`: un servicio. Error: `NOT_FOUND`, también si está inactivo y quien pregunta no tiene `services.write`.

### POST `/services` y PUT `/services/:id`

```json
{ "name": "Mascarilla negra", "description": "", "image": null, "duration": 30, "price": 20000, "active": true }
```

Respuesta `201` al crear y `200` al reemplazar: el servicio guardado. Errores: `VALIDATION`, `NOT_FOUND`.

Cambiar precio o duración no altera las citas que ya existen.

### DELETE `/services/:id`

Si tiene citas en cualquier estado, se desactiva en lugar de borrarse. Respuesta `200`:

```json
{ "result": "DEACTIVATED" }
```

`result` es `DELETED` o `DEACTIVATED`. Error: `NOT_FOUND`.

---

## Citas

Toda respuesta con una cita tiene esta forma:

```json
{
  "id": "appointment-120",
  "clientId": "client-1",
  "serviceId": "service-1",
  "start": "2026-12-28T21:00:00.000Z",
  "duration": 45,
  "price": 35000,
  "status": "PENDING",
  "description": "Degradado bajo.",
  "cancellationReason": null,
  "createdAt": "2026-12-20T16:30:00.000Z",
  "updatedAt": "2026-12-20T16:30:00.000Z",
  "history": [
    { "date": "2026-12-20T16:30:00.000Z", "action": "CREATED", "author": "Andrés Molina", "detail": null }
  ],
  "client": { "id": "client-1", "name": "Andrés Molina", "phone": "3066311418", "photo": null },
  "service": { "id": "service-1", "name": "Corte clásico", "image": "https://cdn.ejemplo.com/corte.jpg" }
}
```

`action` es `CREATED`, `EDITED`, `COMPLETED` o `CANCELED`. El historial va del más antiguo al más reciente.

`detail` es un texto en español que la app muestra tal cual. Al editar junta lo que cambió: `Nuevo servicio. Nueva fecha: mié 30 dic, 4:00 p. m. Nuevo comentario`. No lleva doble punto después de la hora.

### GET `/appointments`

| Parámetro | Uso |
| --- | --- |
| `clientId` | Solo con `appointments.read`. Sin ese permiso se ignora y se devuelven las propias |
| `status` | `PENDING`, `COMPLETED` o `CANCELED` |
| `from`, `to` | Instantes. `from` se incluye y `to` no |
| `view` | `UPCOMING`: pendientes que no han terminado. `HISTORY`: todas las demás |
| `order` | `asc` o `desc` (por defecto) según `start` |
| `page` | Ver paginación |

Respuesta `200`: página de citas.

### GET `/appointments/:id`

Respuesta `200`: la cita. Error: `NOT_FOUND`, también si es de otra persona.

### POST `/appointments`

```json
{ "serviceId": "service-1", "start": "2026-12-28T21:00:00.000Z", "description": "Degradado bajo." }
```

Respuesta `201`: la cita creada. El cliente sale del token, y el precio y la duración salen del servicio: **no los aceptes de la petición**.

Errores: `PAST_DATE`, `TOO_FAR_AHEAD`, `OUTSIDE_BUSINESS_HOURS`, `VALIDATION`, `SCHEDULE_CONFLICT`, `SERVICE_INACTIVE`, `NOT_FOUND`.

La hora se valida en este orden y se responde el primer error:

1. Ya pasó: `PAST_DATE`.
2. Su día en Bogotá es posterior a hoy más `maxBookingDays`: `TOO_FAR_AHEAD`. El último día sí se acepta.
3. No cabe en el horario: `OUTSIDE_BUSINESS_HOURS`.
4. No cae en un turno, contando cada `slotMinutes` desde `opensAt`, con segundos y milisegundos en cero: `VALIDATION`.
5. Se cruza con otra cita: `SCHEDULE_CONFLICT`.

**Reserva repetida.** Si la misma persona ya tiene una cita `PENDING` con el mismo `serviceId` y el mismo `start`, responde `200` con esa cita, sin crear otra. Se comprueba antes que todo lo demás. Así, quien reintenta porque se perdió la respuesta no ve que "alguien" tomó su hora.

> Dos personas pueden confirmar la misma hora a la vez. Comprueba el cruce y guarda dentro de la misma transacción, o usa una restricción de la base de datos (en PostgreSQL, `EXCLUDE USING gist`).

### PATCH `/appointments/:id`

Solo los campos que cambian: `serviceId`, `start` y `description`. El comentario se guarda sin espacios al inicio ni al final; si queda igual al que había, no cuenta como cambio.

```json
{ "start": "2026-12-28T22:00:00.000Z" }
```

Respuesta `200`: la cita. Cambiar el servicio aplica su precio y duración actuales. La hora se valida, con las mismas reglas de crear, solo si cambió la hora o la duración. Errores: los de crear y `APPOINTMENT_NOT_PENDING`.

### POST `/appointments/:id/complete`

Sin cuerpo. Respuesta `200`: la cita. Errores: `APPOINTMENT_NOT_PENDING`, `NOT_FOUND`.

### POST `/appointments/:id/cancel`

```json
{ "reason": "Me surgió un viaje" }
```

`reason` puede ser `""`. Respuesta `200`: la cita. Errores: `APPOINTMENT_NOT_PENDING`, `NOT_FOUND`.

### GET `/business-hours`

```json
{ "days": [1, 2, 3, 4, 5, 6], "opensAt": "08:00", "closesAt": "18:00", "slotMinutes": 30, "maxBookingDays": 90 }
```

`days`: 0 es domingo y 6 es sábado. Las horas son de Bogotá. `maxBookingDays`: hasta cuántos días después de hoy se puede agendar.

### GET `/availability`

| Parámetro | Uso |
| --- | --- |
| `day` | `AAAA-MM-DD`, obligatorio |
| `serviceId` | Obligatorio: su duración define qué horas caben |
| `excludeAppointmentId` | Al editar, para que la cita no bloquee su propia hora |

Respuesta `200`: horas de inicio libres, en orden. Un día cerrado, lleno o posterior al límite responde `[]`.

Con `excludeAppointmentId` y el mismo servicio que ya tiene la cita, usa la duración guardada **en la cita**, no la actual del servicio: es la que conservará al moverla. Si la cita es de otra persona y quien pregunta no tiene `appointments.read`, responde `NOT_FOUND`.

Si el servicio está inactivo responde `SERVICE_INACTIVE`, aunque ese día esté cerrado o lleno. La única excepción es mover con `excludeAppointmentId` una cita que ya tiene ese servicio. Primero se revisa `NOT_FOUND`.

```json
["2026-12-28T13:00:00.000Z", "2026-12-28T13:30:00.000Z"]
```

---

## Clientes (solo lectura)

### GET `/clients`

`search` compara nombre, correo y teléfono, sin distinguir tildes ni mayúsculas. También recibe `page`. Respuesta `200`: página ordenada por nombre.

```json
{
  "items": [
    {
      "id": "client-1",
      "name": "Andrés Molina",
      "email": "cliente@demo.co",
      "phone": "3066311418",
      "photo": null,
      "birthDate": "2001-07-15",
      "notes": "Alergia a productos con fragancia.",
      "registeredAt": "2025-11-24T15:00:00.000Z"
    }
  ],
  "page": 1,
  "pageSize": 20,
  "total": 24
}
```

### GET `/clients/:id`

Respuesta `200`: el cliente con dos campos más, `totalVisits` y `lastVisit`. Los dos cuentan solo citas completadas cuya hora de inicio ya llegó (`start` ≤ ahora):

```json
{ "id": "client-1", "name": "Andrés Molina", "…": "…", "totalVisits": 25, "lastVisit": "2026-12-12T13:00:00.000Z" }
```

Una cita se puede completar antes de su hora. En ese caso empieza a contar como visita cuando la hora llega, así `lastVisit` nunca es una fecha futura.

Error: `NOT_FOUND`. Su historial se pide con `GET /appointments?clientId=…`.

---

## Dashboard

### GET `/dashboard`

| Parámetro | Uso |
| --- | --- |
| `from`, `to` | Instantes. `from` se incluye y `to` no |
| `grouping` | `HOUR` (vista de día), `DAY` (vista de mes) o `MONTH` (vista de año) |

Respuesta `200`:

```json
{
  "totals": { "booked": 9, "completed": 5, "pending": 3, "canceled": 1 },
  "series": [
    { "position": 8, "completed": 1, "pending": 0, "canceled": 0 },
    { "position": 16, "completed": 0, "pending": 1, "canceled": 0 }
  ]
}
```

- `position` es la hora (0 a 23), el día del mes (1 a 31) o el mes (1 a 12), **calculada en hora de Bogotá**.
- Los puntos sin citas se pueden omitir.
- `booked` es la suma de los otros tres.

---

## Cuenta

### GET `/account`

```json
{ "id": "client-1", "name": "Andrés Molina", "email": "cliente@demo.co", "phone": "3066311418", "photo": null, "birthDate": "2001-07-15" }
```

No incluye `notes`: son internas del negocio.

### PUT `/account`

```json
{ "name": "Andrés Molina", "phone": "3066311418", "photo": null, "birthDate": "2001-07-15" }
```

Respuesta `200`: la cuenta. Error: `VALIDATION`. El correo no se cambia por aquí.

---

## Preguntas frecuentes

### GET `/faq`

```json
[{ "id": "faq-1", "question": "¿Puedo cancelar mi cita?", "answer": "Sí, desde el detalle de la cita." }]
```

La búsqueda se hace en el teléfono.

---

## Imágenes

### POST `/images`

`multipart/form-data` con un solo campo, `file`. Respuesta `201`:

```json
{ "url": "https://cdn.ejemplo.com/a1b2.jpg" }
```

La app sube la imagen primero y luego envía esa `url` en `image` (servicio) o `photo` (cuenta). Error: `VALIDATION` si no es una imagen o pesa demasiado.
