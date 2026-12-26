# Modelos y reglas de negocio

Convenciones: los instantes son ISO 8601 en UTC (`2026-12-25T20:30:00.000Z`) y se muestran en `America/Bogota`. Los días sueltos son `AAAA-MM-DD`. Los precios son enteros en pesos colombianos (COP). Las duraciones son minutos.

## Negocio

`src/business/domain/business.ts`

`id`, `code`, `name`, `tagline`, `logo` y `theme` (`mode`, `primary`, `onPrimary`).

- Cada cuenta pertenece a un solo negocio y solo ve lo de ese negocio.
- El `code` es público: el negocio lo comparte para que sus clientes se registren. No da acceso a ningún dato.
- La app guarda en el teléfono el último negocio visto para abrir con sus colores. Al cerrar sesión se conserva; los datos de la persona, no.

## Cita

`src/appointments/domain/appointment.ts`

| Campo | Tipo | Nota |
| --- | --- | --- |
| `id` | texto | |
| `clientId`, `serviceId` | texto | |
| `start` | instante | |
| `duration` | minutos | Copiada del servicio al reservar |
| `price` | COP | El vigente al reservar: no cambia si luego sube el servicio |
| `status` | `PENDING` \| `COMPLETED` \| `CANCELED` | |
| `description` | texto | Comentario del cliente, sin espacios sobrantes. Puede estar vacío |
| `cancellationReason` | texto o nulo | |
| `createdAt`, `updatedAt` | instante | |
| `history` | lista de cambios | `date`, `action`, `author`, `detail` |

Al consultarla, el backend agrega `client` (`id`, `name`, `phone`, `photo`) y `service` (`id`, `name`, `image`) para no hacer una petición extra por cada cita.

### Estados

```text
           complete
PENDING ───────────────▶ COMPLETED   (final)
    │
    └──── cancel ──────▶ CANCELED    (final)
```

### Reglas

1. No se agenda en el pasado ni más allá de `maxBookingDays`.
2. La cita completa debe caber en el horario de atención y empezar en un turno (cada `slotMinutes` desde la apertura).
3. Dos citas no se cruzan. Hay **una sola agenda** por negocio. Que una empiece justo cuando termina otra no es un cruce.
4. Una cita cancelada libera su hora.
5. Solo una cita `PENDING` se puede editar, completar o cancelar.
6. Cancelar pide confirmación. El motivo es opcional.
7. Al editar, la fecha solo se vuelve a validar si cambió la hora o la duración. Así se puede corregir el comentario de una cita que ya empezó.
8. Cambiar el servicio de una cita aplica su precio y duración actuales.
9. Cada cambio agrega una entrada al historial.
10. Repetir la misma reserva (persona, servicio y hora) devuelve la cita que ya existe.

Código: `rules.ts`, `overlaps.ts` y `businessHours.ts`. El backend debe volver a validarlas todas.

## Horario de atención

`days` (0 = domingo … 6 = sábado), `opensAt`, `closesAt` (`HH:mm` local), `slotMinutes` (cada cuánto se ofrece una hora) y `maxBookingDays` (con cuántos días de anticipación se puede agendar). Cada negocio tiene el suyo y lo entrega el backend. Los de ejemplo están en `src/mock-server/seeds/businesses.ts`.

## Cliente

`src/clients/domain/client.ts`

`id`, `name`, `email`, `phone`, `photo`, `birthDate`, `notes`, `registeredAt`.

- `notes` son internas del negocio. El cliente nunca las recibe: su propia cuenta usa el modelo `Profile`, que no las incluye.
- El detalle agrega `totalVisits` y `lastVisit`, que cuentan solo citas **completadas** cuya hora ya llegó. Una cita completada antes de tiempo empieza a contar a su hora.
- El `id` del cliente es el mismo de su usuario.

## Servicio

`src/services/domain/service.ts`

`id`, `name`, `description`, `image`, `duration`, `price`, `active`.

- Un servicio con citas (en cualquier estado) no se borra: se desactiva.
- Un servicio inactivo no se ve ni se puede reservar como cliente, y no ofrece horas libres. Sus citas se conservan y se pueden mover.

## Perfil

`src/account/domain/profile.ts`

`id`, `name`, `email`, `phone`, `photo`, `birthDate`. El correo no se edita porque identifica la cuenta.

## Usuario y sesión

`src/auth/domain/`

`user` (`id`, `name`, `email`, `phone`, `photo`), `roles`, `permissions`, `business` y `token`. Ver [ROLES_AND_PERMISSIONS.md](ROLES_AND_PERMISSIONS.md).

## Resumen del dashboard

`src/dashboard/domain/summary.ts`

`totals` (`booked`, `completed`, `pending`, `canceled`) y `series` (los mismos conteos por hora, día o mes). Se cuenta por la fecha de **inicio** de la cita. `booked` es la suma de los tres estados.

## Pregunta frecuente

`id`, `question`, `answer`.
