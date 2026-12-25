# Roles y permisos

> **Ocultar una pantalla no es seguridad.** Lo que hace la app solo mejora la experiencia. Cualquiera puede llamar al backend sin pasar por ella, así que **el backend debe validar el token, el permiso y la propiedad del dato en cada petición**. El servidor simulado ya se comporta así y sirve de referencia (`src/servidor-simulado/servidor.ts`).

## Cómo funciona

1. Al iniciar sesión, o al abrir la app con una sesión guardada, el backend devuelve usuario, roles y permisos:

   ```json
   {
     "user": { "id": "admin-1", "nombre": "Carolina Duarte", "correo": "admin@demo.co", "telefono": "3105550101", "foto": null },
     "roles": ["ADMIN"],
     "permissions": ["dashboard.read", "clients.read", "services.read", "services.write", "appointments.read", "appointments.write", "account.read", "account.write"]
   }
   ```

2. La app descarta los permisos que no conoce y guarda el resto en la sesión.
3. La interfaz pregunta por **permisos**, nunca por el nombre del rol.
4. Permisos sin cargar, lista vacía o permiso desconocido = **acceso denegado**.

Los permisos no se heredan: `services.write` no incluye `services.read`. El backend debe enviar ambos.

## Permisos por rol

| Permiso | Permite | ADMIN | CLIENTE |
| --- | --- | :---: | :---: |
| `dashboard.read` | Ver totales y gráfica | ✅ | |
| `clients.read` | Ver clientes y su historial | ✅ | |
| `services.read` | Ver servicios | ✅ | ✅ |
| `services.write` | Crear, editar y eliminar servicios; ver los inactivos | ✅ | |
| `appointments.read` | Ver las citas de todos | ✅ | |
| `appointments.write` | Editar, completar y cancelar cualquier cita | ✅ | |
| `appointments.own.read` | Ver sus propias citas | | ✅ |
| `appointments.own.create` | Agendar para sí mismo | | ✅ |
| `appointments.own.cancel` | Cancelar sus citas pendientes | | ✅ |
| `account.read` | Ver su cuenta | ✅ | ✅ |
| `account.write` | Editar su cuenta | ✅ | ✅ |
| `faq.read` | Ver preguntas frecuentes | | ✅ |

## Permisos por pantalla

| Pantalla | Ruta | Permiso |
| --- | --- | --- |
| Iniciar sesión | `/iniciar-sesion` | Sin sesión |
| Registro | `/registro` | Sin sesión |
| Panel | `/panel` | `dashboard.read` |
| Clientes | `/clientes` | `clients.read` |
| Detalle de cliente | `/clientes/[id]` | `clients.read` |
| Inicio del cliente | `/inicio` | `appointments.own.read` |
| Agendar | `/agendar` | `appointments.own.create` |
| Detalle de cita | `/citas/[id]` | `appointments.read` o `appointments.own.read` |
| Editar cita | `/citas/[id]/editar` | `appointments.write` |
| Servicios | `/servicios` | `services.read` |
| Crear y editar servicio | `/servicios/nuevo`, `/servicios/[id]` | `services.write` |
| Preguntas frecuentes | `/preguntas` | `faq.read` |
| Cuenta | `/cuenta` | `account.read` |
| Editar cuenta | `/cuenta/editar` | `account.write` |

Sin el permiso, la pestaña no aparece y la ruta no se abre ni con un enlace directo: la app muestra la primera pantalla disponible. Lo comprueba `src/app-rutas.test.tsx`.

## En el código

```tsx
import { Can, usePermissions } from '@/autenticacion';

const { puede } = usePermissions();
if (puede('services.write')) { /* … */ }

<Can permission="appointments.write">
  <BotonEditar />
</Can>
```

Las rutas se protegen en `src/app/_layout.tsx` y `src/app/(app)/`.

## Agregar un permiso

1. Agrégalo a `PERMISOS` en `src/autenticacion/dominio/permisos.ts`.
2. Asígnalo a los roles en `src/servidor-simulado/roles.ts` (y en el backend).
3. Úsalo en la ruta o con `<Can>`.
4. Actualiza las tablas de este documento.
