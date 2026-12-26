# Conectar el backend

Cómo pasar de los datos simulados a un backend real. No se toca ninguna pantalla ni ningún hook.

```text
Pantalla ──▶ hook ──▶ interfaz de repositorio ──▶ Mock   (datos simulados)
                                              └─▶ Http   (backend real)
```

La elección se hace en el archivo `repository.ts` de cada módulo, según `EXPO_PUBLIC_DATA_SOURCE`.

## Lo que ya está hecho

- **Cliente HTTP.** `src/shared/infrastructure/httpClient.ts` agrega el token, espera máximo 15 segundos, arma los parámetros y convierte cualquier falla en un `AppError` con código. Si el backend responde `UNAUTHENTICATED`, la app cierra la sesión sola.
- **Implementaciones HTTP.** Una por cada interfaz, junto a su versión `Mock` y registradas en su fábrica:

| Implementación | Fábrica |
| --- | --- |
| `AuthServiceHttp`, `PermissionsServiceHttp` | `src/auth/infrastructure/services.ts` |
| `BusinessRepositoryHttp` | `src/business/infrastructure/repository.ts` |
| `ServiceRepositoryHttp` | `src/services/infrastructure/repository.ts` |
| `AppointmentRepositoryHttp` | `src/appointments/infrastructure/repository.ts` |
| `ClientRepositoryHttp` | `src/clients/infrastructure/repository.ts` |
| `DashboardRepositoryHttp` | `src/dashboard/infrastructure/repository.ts` |
| `AccountRepositoryHttp` | `src/account/infrastructure/repository.ts` |
| `FaqRepositoryHttp` | `src/faq/infrastructure/repository.ts` |
| `ImageServiceHttp` | `src/shared/infrastructure/imageService.ts` |

`src/http-implementations.test.ts` comprueba que cada método llame a su ruta de [API_CONTRACT.md](API_CONTRACT.md).

**Al agregar un repositorio nuevo**, crea también su versión `Http` y agrega la línea `api` en la fábrica. Si falta, la app lo dice al abrir: `Missing HTTP implementation of …`.

```ts
export const serviceRepository = chooseSource<ServiceRepository>('ServiceRepository', {
  mock: () => new ServiceRepositoryMock(),
  api: () => new ServiceRepositoryHttp(),
});
```

> **Imágenes.** El `fetch` de Expo no acepta el formato `{ uri, name, type }` de React Native. Por eso `ImageServiceHttp` envía un `File` de `expo-file-system`.

## Paso 1. Backend

Ya existe uno que cumple [API_CONTRACT.md](API_CONTRACT.md), en Django, en el proyecto `MobileIA Backend`. Su `docs/CONNECT_APP.md` explica cómo encenderlo y qué dirección usar.

Con otro backend, implementa el contrato. Si usa otros nombres o formatos, la traducción se escribe en las clases `…Http`, nunca en las pantallas.

## Paso 2. Cambiar la variable

Crea `.env` a partir de `.env.example`:

```bash
EXPO_PUBLIC_DATA_SOURCE=api
EXPO_PUBLIC_API_URL=https://api.ejemplo.com/v1
```

Reinicia con `npx expo start --clear`: Expo lee las variables al arrancar.

- Con el backend en tu computador, usa su dirección en la red (`http://192.168.…`) desde un teléfono, o `http://10.0.2.2:PUERTO` desde el emulador de Android. `localhost` sería el propio teléfono.
- Las variables `EXPO_PUBLIC_` quedan visibles dentro de la app. **Nunca pongas ahí claves secretas.**
- En producción usa siempre `https`.
- Una app compilada sin `EXPO_PUBLIC_DATA_SOURCE` da error al abrir, para no publicar datos simulados por accidente. En desarrollo, si falta, usa `mock`.

## Paso 3. Comprobar

1. `npm run typecheck && npm run lint && npm test`. Las pruebas siguen usando el servidor simulado.
2. Con cada tipo de usuario: iniciar sesión, cerrar la app y volver a abrirla (la sesión debe seguir), y cerrar sesión.
3. Como cliente: agendar, ver y cancelar una cita. Intenta agendar una hora que otra persona acaba de tomar: debe aparecer el aviso y las horas actualizadas.
4. Como administración: panel, clientes, editar y completar una cita, crear un servicio con foto y eliminar uno que tenga citas.
5. Llama al backend directamente con el token de un cliente a `GET /clients`: debe responder `403`.
6. Con cuentas de dos negocios en el mismo teléfono: al cambiar de una a otra deben cambiar los colores, el nombre y todos los datos. Pide con el token de un negocio la cita de otro: debe responder `404`.
7. Crea una cuenta con el código de un negocio, y prueba también un código que no existe.

## Qué pasa con el servidor simulado

Con `api` no se ejecuta y el panel de herramientas de desarrollo desaparece. Conviene conservarlo: las pruebas y el desarrollo sin conexión lo usan.

Si prefieres retirarlo, borra `src/mock-server/`, los archivos `*Mock.ts`, `auth/infrastructure/devTools.ts` con el panel que lo usa, y las pruebas que dependen de él. Luego deja en cada fábrica solo la versión HTTP.

## Traducir nombres distintos

Si el backend responde, por ejemplo, `startsAt` en lugar de `start`, convierte en el repositorio:

```ts
interface ApiAppointment { id: string; startsAt: string /* … */ }

const toAppointment = (appointment: ApiAppointment): AppointmentWithDetails => ({ id: appointment.id, start: appointment.startsAt /* … */ });

get = async (id: string) => toAppointment(await httpClient.get<ApiAppointment>(`/appointments/${id}`));
```

El dominio y las pantallas no cambian.
