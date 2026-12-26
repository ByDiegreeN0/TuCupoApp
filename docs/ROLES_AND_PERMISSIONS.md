# Roles y permisos

> **Ocultar una pantalla no es seguridad.** Lo que hace la app solo mejora la experiencia. Cualquiera puede llamar al backend sin pasar por ella, así que **el backend debe validar el token, el permiso, el negocio y la propiedad del dato en cada petición**. El servidor simulado ya se comporta así y sirve de referencia (`src/mock-server/server.ts`).

## Cómo funciona

1. Al iniciar sesión, al abrir la app con una sesión guardada y al volver del segundo plano, el backend devuelve usuario, roles, permisos y negocio:

   ```json
   {
     "user": { "id": "admin-1", "name": "Carolina Duarte", "email": "admin@demo.co", "phone": "3105550101", "photo": null },
     "roles": ["ADMIN"],
     "permissions": ["dashboard.read", "clients.read", "services.read", "services.write", "appointments.read", "appointments.write", "account.read", "account.write"],
     "business": { "id": "b1f0…", "code": "BARBERIA-CENTRAL", "name": "Barbería Central", "…": "…" }
   }
   ```

2. La app descarta los permisos que no conoce y guarda el resto en la sesión.
3. La interfaz pregunta por **permisos**, nunca por el nombre del rol.
4. Permisos sin cargar, lista vacía o permiso desconocido = **acceso denegado**.

**Un permiso vale solo dentro del negocio de la cuenta.** `clients.read` permite ver los clientes de ese negocio, no los de otro.

Los permisos no se heredan: `services.write` no incluye `services.read`. El backend debe enviar ambos.

## Permisos por rol

| Permiso | Permite | ADMIN | CLIENTE |
| --- | --- | :---: | :---: |
| `dashboard.read` | Ver totales y gráfica | ✅ | |
| `clients.read` | Ver clientes y su historial, y el código del negocio para invitarlos | ✅ | |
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
| Iniciar sesión | `/sign-in` | Sin sesión |
| Registro | `/sign-up` | Sin sesión |
| Panel | `/dashboard` | `dashboard.read` |
| Clientes | `/clients` | `clients.read` |
| Detalle de cliente | `/clients/[id]` | `clients.read` |
| Inicio del cliente | `/home` | `appointments.own.read` |
| Agendar | `/book` | `appointments.own.create` |
| Detalle de cita | `/appointments/[id]` | `appointments.read` o `appointments.own.read` |
| Editar cita | `/appointments/[id]/edit` | `appointments.write` |
| Servicios | `/services` | `services.read` |
| Crear y editar servicio | `/services/new`, `/services/[id]` | `services.write` |
| Preguntas frecuentes | `/questions` | `faq.read` |
| Cuenta | `/account` | `account.read` |
| Editar cuenta | `/account/edit` | `account.write` |

Sin el permiso, la pestaña no aparece y la ruta no se abre ni con un enlace directo: la app muestra la primera pantalla disponible. Lo comprueba `src/app-routes.test.tsx`.

## En el código

```tsx
import { Can, usePermissions } from '@/auth';

const { can } = usePermissions();
if (can('services.write')) { /* … */ }

<Can permission="appointments.write">
  <EditButton />
</Can>
```

Las rutas se protegen en `src/app/_layout.tsx` y `src/app/(app)/`.

## Agregar un permiso

1. Agrégalo a `PERMISSIONS` en `src/auth/domain/permissions.ts`.
2. Asígnalo a los roles en `src/mock-server/roles.ts` (y en el backend).
3. Úsalo en la ruta o con `<Can>`.
4. Actualiza las tablas de este documento.
