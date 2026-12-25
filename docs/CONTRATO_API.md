# Contrato de la API

Lo que la app espera del backend. El servidor simulado (`src/servidor-simulado/servidor.ts`) ya cumple estas mismas reglas y sirve como referencia ejecutable.

## Convenciones

| Tema | Regla |
| --- | --- |
| Base | `EXPO_PUBLIC_API_URL`, por ejemplo `https://api.ejemplo.com/v1` |
| Formato | JSON en UTF-8, salvo la subida de imágenes (`multipart/form-data`) |
| Sesión | `Authorization: Bearer <token>` en todo, menos iniciar sesión y registro |
| Instantes | ISO 8601 en UTC con milisegundos: `2026-12-28T21:00:00.000Z` |
| Días sueltos | `AAAA-MM-DD`, en hora de Bogotá |
| Dinero y duración | Enteros: pesos colombianos y minutos |
| Sin valor | `null`, nunca un campo ausente. Los textos vacíos son `""` |
| Tiempo máximo | La app espera 15 segundos por respuesta |

**El backend valida en cada petición el token, el permiso y a quién pertenece el dato.** Lo que oculta la app no es seguridad. Ver [ROLES_Y_PERMISOS.md](ROLES_Y_PERMISOS.md).

## Paginación

Las listas de citas y de clientes reciben `pagina` (desde 1; si falta, 1) y responden:

```json
{ "datos": [], "pagina": 1, "porPagina": 20, "total": 46 }
```

La app pide la página siguiente mientras `pagina × porPagina < total`. Servicios y preguntas frecuentes responden un arreglo simple.

## Errores

```json
{ "error": { "codigo": "CONFLICTO_HORARIO", "mensaje": "Texto para quien programa" } }
```

La app muestra su propio texto según `codigo` (`src/compartido/textos/es.ts`). `mensaje` es solo para depurar.

| HTTP | `codigo` | Cuándo |
| --- | --- | --- |
| 401 | `NO_AUTENTICADO` | Falta el token, venció o se cerró la sesión. La app vuelve al inicio de sesión |
| 401 | `CREDENCIALES_INVALIDAS` | Correo o contraseña incorrectos. No digas cuál de los dos |
| 403 | `SIN_PERMISO` | La cuenta no tiene el permiso |
| 404 | `NO_ENCONTRADO` | No existe, **o existe pero es de otra persona** |
| 409 | `CORREO_EN_USO` | Ya hay una cuenta con ese correo |
| 409 | `CONFLICTO_HORARIO` | Se cruza con otra cita |
| 409 | `CITA_NO_PENDIENTE` | La cita ya está completada o cancelada |
| 409 | `SERVICIO_INACTIVO` | El servicio no se puede reservar |
| 422 | `VALIDACION` | Un dato falta o tiene mal formato |
| 422 | `FECHA_PASADA` | La hora ya pasó |
| 422 | `FUERA_DE_HORARIO` | No cabe en el horario de atención |

Si la respuesta no trae un `codigo` conocido, la app lo deduce del estado HTTP; si tampoco puede, usa `DESCONOCIDO`. Sin conexión o sin respuesta a tiempo es `RED`.

## Resumen de endpoints

| Método | Ruta | Permiso |
| --- | --- | --- |
| POST | `/auth/iniciar-sesion` | Público |
| POST | `/auth/registro` | Público |
| GET | `/auth/permisos` | Sesión |
| POST | `/auth/cerrar-sesion` | Sesión |
| GET | `/servicios` | `services.read` |
| GET | `/servicios/:id` | `services.read` |
| POST | `/servicios` | `services.write` |
| PUT | `/servicios/:id` | `services.write` |
| DELETE | `/servicios/:id` | `services.write` |
| GET | `/citas` | `appointments.read` o `appointments.own.read` |
| GET | `/citas/:id` | `appointments.read` o `appointments.own.read` |
| POST | `/citas` | `appointments.own.create` |
| PATCH | `/citas/:id` | `appointments.write` |
| POST | `/citas/:id/completar` | `appointments.write` |
| POST | `/citas/:id/cancelar` | `appointments.write` o `appointments.own.cancel` |
| GET | `/horario` | Sesión |
| GET | `/disponibilidad` | `appointments.own.create` o `appointments.write` |
| GET | `/clientes` | `clients.read` |
| GET | `/clientes/:id` | `clients.read` |
| GET | `/dashboard` | `dashboard.read` |
| GET | `/cuenta` | `account.read` |
| PUT | `/cuenta` | `account.write` |
| GET | `/preguntas-frecuentes` | `faq.read` |
| POST | `/imagenes` | `services.write` o `account.write` |

Todos los que exigen sesión pueden responder `NO_AUTENTICADO`; los que exigen permiso, también `SIN_PERMISO`. Abajo solo se listan los errores adicionales.

---

## Autenticación

### POST `/auth/iniciar-sesion`

```json
{ "correo": "cliente@demo.co", "clave": "Cliente123" }
```

Respuesta `200`:

```json
{
  "token": "eyJhbGciOi…",
  "user": { "id": "cliente-1", "nombre": "Andrés Molina", "correo": "cliente@demo.co", "telefono": "3066311418", "foto": null },
  "roles": ["CLIENTE"],
  "permissions": ["services.read", "appointments.own.read", "appointments.own.create", "appointments.own.cancel", "account.read", "account.write", "faq.read"]
}
```

Errores: `CREDENCIALES_INVALIDAS`, `VALIDACION`. Compara el correo en minúsculas y sin espacios. Limita los intentos.

### POST `/auth/registro`

```json
{ "nombre": "Laura Gómez", "correo": "laura@correo.co", "telefono": "3001234567", "clave": "Segura123" }
```

Respuesta `201`: igual que iniciar sesión. Siempre crea una cuenta de cliente; ignora cualquier rol que llegue en la petición.

Errores: `CORREO_EN_USO`, `VALIDACION`. La clave exige 8 caracteres con letras y números; el teléfono, 10 dígitos.

### GET `/auth/permisos`

La app lo llama al abrirse con una sesión guardada. Respuesta `200`: igual que iniciar sesión, sin `token`.

### POST `/auth/cerrar-sesion`

Sin cuerpo. Respuesta `204`. El token deja de servir.

---

## Servicios

### GET `/servicios`

| Parámetro | Uso |
| --- | --- |
| `incluirInactivos` | `true` para verlos todos. Se ignora sin `services.write` |

Respuesta `200`:

```json
[
  {
    "id": "servicio-1",
    "nombre": "Corte clásico",
    "descripcion": "Corte a tijera o máquina, lavado y peinado.",
    "imagen": "https://cdn.ejemplo.com/corte.jpg",
    "duracion": 45,
    "precio": 35000,
    "activo": true
  }
]
```

### GET `/servicios/:id`

Respuesta `200`: un servicio. Error: `NO_ENCONTRADO`, también si está inactivo y quien pregunta no tiene `services.write`.

### POST `/servicios` y PUT `/servicios/:id`

```json
{ "nombre": "Mascarilla negra", "descripcion": "", "imagen": null, "duracion": 30, "precio": 20000, "activo": true }
```

Respuesta `201` al crear y `200` al reemplazar: el servicio guardado. Errores: `VALIDACION`, `NO_ENCONTRADO`.

Cambiar precio o duración no altera las citas que ya existen.

### DELETE `/servicios/:id`

Si tiene citas en cualquier estado, se desactiva en lugar de borrarse. Respuesta `200`:

```json
{ "resultado": "DESACTIVADO" }
```

`resultado` es `ELIMINADO` o `DESACTIVADO`. Error: `NO_ENCONTRADO`.

---

## Citas

Toda respuesta con una cita tiene esta forma:

```json
{
  "id": "cita-120",
  "clienteId": "cliente-1",
  "servicioId": "servicio-1",
  "inicio": "2026-12-28T21:00:00.000Z",
  "duracion": 45,
  "precio": 35000,
  "estado": "PENDIENTE",
  "descripcion": "Degradado bajo.",
  "motivoCancelacion": null,
  "creada": "2026-12-20T16:30:00.000Z",
  "actualizada": "2026-12-20T16:30:00.000Z",
  "historial": [
    { "fecha": "2026-12-20T16:30:00.000Z", "accion": "CREADA", "autor": "Andrés Molina", "detalle": null }
  ],
  "cliente": { "id": "cliente-1", "nombre": "Andrés Molina", "telefono": "3066311418", "foto": null },
  "servicio": { "id": "servicio-1", "nombre": "Corte clásico", "imagen": "https://cdn.ejemplo.com/corte.jpg" }
}
```

`accion` es `CREADA`, `EDITADA`, `COMPLETADA` o `CANCELADA`. El historial va del más antiguo al más reciente.

### GET `/citas`

| Parámetro | Uso |
| --- | --- |
| `clienteId` | Solo con `appointments.read`. Sin ese permiso se ignora y se devuelven las propias |
| `estado` | `PENDIENTE`, `COMPLETADA` o `CANCELADA` |
| `desde`, `hasta` | Instantes. `desde` se incluye y `hasta` no |
| `vista` | `PROXIMAS`: pendientes que no han terminado. `HISTORICO`: todas las demás |
| `orden` | `asc` o `desc` (por defecto) según `inicio` |
| `pagina` | Ver paginación |

Respuesta `200`: página de citas.

### GET `/citas/:id`

Respuesta `200`: la cita. Error: `NO_ENCONTRADO`, también si es de otra persona.

### POST `/citas`

```json
{ "servicioId": "servicio-1", "inicio": "2026-12-28T21:00:00.000Z", "descripcion": "Degradado bajo." }
```

Respuesta `201`: la cita creada. El cliente sale del token, y el precio y la duración salen del servicio: **no los aceptes de la petición**.

Errores: `FECHA_PASADA`, `FUERA_DE_HORARIO`, `CONFLICTO_HORARIO`, `SERVICIO_INACTIVO`, `NO_ENCONTRADO`, `VALIDACION`.

> Dos personas pueden confirmar la misma hora a la vez. Comprueba el cruce y guarda dentro de la misma transacción, o usa una restricción de la base de datos (en PostgreSQL, `EXCLUDE USING gist`).

### PATCH `/citas/:id`

Solo los campos que cambian: `servicioId`, `inicio` y `descripcion`.

```json
{ "inicio": "2026-12-28T22:00:00.000Z" }
```

Respuesta `200`: la cita. Cambiar el servicio aplica su precio y duración actuales. La hora se valida solo si cambió la hora o la duración. Errores: los de crear y `CITA_NO_PENDIENTE`.

### POST `/citas/:id/completar`

Sin cuerpo. Respuesta `200`: la cita. Errores: `CITA_NO_PENDIENTE`, `NO_ENCONTRADO`.

### POST `/citas/:id/cancelar`

```json
{ "motivo": "Me surgió un viaje" }
```

`motivo` puede ser `""`. Respuesta `200`: la cita. Errores: `CITA_NO_PENDIENTE`, `NO_ENCONTRADO`.

### GET `/horario`

```json
{ "dias": [1, 2, 3, 4, 5, 6], "apertura": "08:00", "cierre": "18:00", "intervaloMinutos": 30 }
```

`dias`: 0 es domingo y 6 es sábado. Las horas son de Bogotá.

### GET `/disponibilidad`

| Parámetro | Uso |
| --- | --- |
| `dia` | `AAAA-MM-DD`, obligatorio |
| `servicioId` | Obligatorio: su duración define qué horas caben |
| `excluirCitaId` | Al editar, para que la cita no bloquee su propia hora |

Respuesta `200`: horas de inicio libres, en orden. Un día cerrado o lleno responde `[]`.

```json
["2026-12-28T13:00:00.000Z", "2026-12-28T13:30:00.000Z"]
```

---

## Clientes (solo lectura)

### GET `/clientes`

`busqueda` compara nombre, correo y teléfono, sin distinguir tildes ni mayúsculas. También recibe `pagina`. Respuesta `200`: página ordenada por nombre.

```json
{
  "datos": [
    {
      "id": "cliente-1",
      "nombre": "Andrés Molina",
      "correo": "cliente@demo.co",
      "telefono": "3066311418",
      "foto": null,
      "fechaNacimiento": "2001-07-15",
      "notas": "Alergia a productos con fragancia.",
      "fechaRegistro": "2025-11-24T15:00:00.000Z"
    }
  ],
  "pagina": 1,
  "porPagina": 20,
  "total": 24
}
```

### GET `/clientes/:id`

Respuesta `200`: el cliente con dos campos más, que cuentan solo citas completadas:

```json
{ "id": "cliente-1", "nombre": "Andrés Molina", "…": "…", "totalVisitas": 25, "ultimaVisita": "2026-12-12T13:00:00.000Z" }
```

Error: `NO_ENCONTRADO`. Su historial se pide con `GET /citas?clienteId=…`.

---

## Dashboard

### GET `/dashboard`

| Parámetro | Uso |
| --- | --- |
| `desde`, `hasta` | Instantes. `desde` se incluye y `hasta` no |
| `agrupacion` | `HORA` (vista de día), `DIA` (vista de mes) o `MES` (vista de año) |

Respuesta `200`:

```json
{
  "totales": { "agendadas": 9, "completadas": 5, "pendientes": 3, "canceladas": 1 },
  "serie": [
    { "posicion": 8, "completadas": 1, "pendientes": 0, "canceladas": 0 },
    { "posicion": 16, "completadas": 0, "pendientes": 1, "canceladas": 0 }
  ]
}
```

- `posicion` es la hora (0 a 23), el día del mes (1 a 31) o el mes (1 a 12), **calculada en hora de Bogotá**.
- Los puntos sin citas se pueden omitir.
- `agendadas` es la suma de los otros tres.

---

## Cuenta

### GET `/cuenta`

```json
{ "id": "cliente-1", "nombre": "Andrés Molina", "correo": "cliente@demo.co", "telefono": "3066311418", "foto": null, "fechaNacimiento": "2001-07-15" }
```

No incluye `notas`: son internas del negocio.

### PUT `/cuenta`

```json
{ "nombre": "Andrés Molina", "telefono": "3066311418", "foto": null, "fechaNacimiento": "2001-07-15" }
```

Respuesta `200`: la cuenta. Error: `VALIDACION`. El correo no se cambia por aquí.

---

## Preguntas frecuentes

### GET `/preguntas-frecuentes`

```json
[{ "id": "pregunta-1", "pregunta": "¿Puedo cancelar mi cita?", "respuesta": "Sí, desde el detalle de la cita." }]
```

La búsqueda se hace en el teléfono.

---

## Imágenes

### POST `/imagenes`

`multipart/form-data` con un solo campo, `archivo`. Respuesta `201`:

```json
{ "url": "https://cdn.ejemplo.com/a1b2.jpg" }
```

La app sube la imagen primero y luego envía esa `url` en `imagen` (servicio) o `foto` (cuenta). Error: `VALIDACION` si no es una imagen o pesa demasiado.
