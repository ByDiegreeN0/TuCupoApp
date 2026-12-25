# Modelos y reglas de negocio

Convenciones: los instantes son ISO 8601 en UTC (`2026-12-25T20:30:00.000Z`) y se muestran en `America/Bogota`. Los días sueltos son `AAAA-MM-DD`. Los precios son enteros en pesos colombianos (COP). Las duraciones son minutos.

## Cita

`src/citas/dominio/cita.ts`

| Campo | Tipo | Nota |
| --- | --- | --- |
| `id` | texto | |
| `clienteId`, `servicioId` | texto | |
| `inicio` | instante | |
| `duracion` | minutos | Copiada del servicio al reservar |
| `precio` | COP | El vigente al reservar: no cambia si luego sube el servicio |
| `estado` | `PENDIENTE` \| `COMPLETADA` \| `CANCELADA` | |
| `descripcion` | texto | Comentario del cliente. Puede estar vacío |
| `motivoCancelacion` | texto o nulo | |
| `creada`, `actualizada` | instante | |
| `historial` | lista de cambios | `fecha`, `accion`, `autor`, `detalle` |

Al consultarla, el backend agrega `cliente` (`id`, `nombre`, `telefono`, `foto`) y `servicio` (`id`, `nombre`, `imagen`) para no hacer una petición extra por cada cita.

### Estados

```text
              completar
PENDIENTE ───────────────▶ COMPLETADA   (final)
    │
    └──── cancelar ──────▶ CANCELADA    (final)
```

### Reglas

1. No se agenda en el pasado.
2. La cita completa debe caber en el horario de atención.
3. Dos citas no se cruzan. Hay **una sola agenda** para todo el negocio. Que una empiece justo cuando termina otra no es un cruce.
4. Una cita cancelada libera su hora.
5. Solo una cita `PENDIENTE` se puede editar, completar o cancelar.
6. Cancelar pide confirmación. El motivo es opcional.
7. Al editar, la fecha solo se vuelve a validar si cambió la hora o la duración. Así se puede corregir el comentario de una cita que ya empezó.
8. Cambiar el servicio de una cita aplica su precio y duración actuales.
9. Cada cambio agrega una entrada al historial.

Código: `reglas.ts`, `cruces.ts` y `horario.ts`. El backend debe volver a validarlas todas.

## Horario de atención

`dias` (0 = domingo … 6 = sábado), `apertura`, `cierre` (`HH:mm` local) e `intervaloMinutos` (cada cuánto se ofrece una hora). Por defecto: lunes a sábado, 08:00 a 18:00, cada 30 minutos. Se configura en `src/compartido/configuracion/negocio.ts`.

## Cliente

`src/clientes/dominio/cliente.ts`

`id`, `nombre`, `correo`, `telefono`, `foto`, `fechaNacimiento`, `notas`, `fechaRegistro`.

- `notas` son internas del negocio. El cliente nunca las recibe: su propia cuenta usa el modelo `Perfil`, que no las incluye.
- El detalle agrega `totalVisitas` y `ultimaVisita`, que cuentan solo citas **completadas**.
- El `id` del cliente es el mismo de su usuario.

## Servicio

`src/servicios/dominio/servicio.ts`

`id`, `nombre`, `descripcion`, `imagen`, `duracion`, `precio`, `activo`.

- Un servicio con citas (en cualquier estado) no se borra: se desactiva.
- Un servicio inactivo no se ve ni se puede reservar como cliente. Sus citas se conservan.

## Perfil

`src/cuenta/dominio/perfil.ts`

`id`, `nombre`, `correo`, `telefono`, `foto`, `fechaNacimiento`. El correo no se edita porque identifica la cuenta.

## Usuario y sesión

`src/autenticacion/dominio/`

`user` (`id`, `nombre`, `correo`, `telefono`, `foto`), `roles`, `permissions` y `token`. Ver [ROLES_Y_PERMISOS.md](ROLES_Y_PERMISOS.md).

## Resumen del dashboard

`src/dashboard/dominio/resumen.ts`

`totales` (`agendadas`, `completadas`, `pendientes`, `canceladas`) y `serie` (los mismos conteos por hora, día o mes). Se cuenta por la fecha de **inicio** de la cita. `agendadas` es la suma de los tres estados.

## Pregunta frecuente

`id`, `pregunta`, `respuesta`.
