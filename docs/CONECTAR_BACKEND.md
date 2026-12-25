# Conectar el backend

Pasos exactos para pasar de los datos simulados a un backend real. No se toca ninguna pantalla ni ningún hook.

```text
Pantalla ──▶ hook ──▶ interfaz de repositorio ──▶ Mock   (hoy)
                                              └─▶ Http   (lo que vas a crear)
```

La elección se hace en el archivo `repositorio.ts` de cada módulo, según `EXPO_PUBLIC_DATA_SOURCE`.

## Lo que ya está hecho

`src/compartido/infraestructura/clienteHttp.ts` agrega el token, espera máximo 15 segundos, arma los parámetros y convierte cualquier falla en un `ErrorApp` con código. Tiene pruebas. Si el backend responde `NO_AUTENTICADO`, la app cierra la sesión sola.

## Paso 1. Backend

Implementa [CONTRATO_API.md](CONTRATO_API.md). Si tu backend usa otros nombres o formatos, la traducción se escribe en las clases `…Http` del paso 2, nunca en las pantallas.

## Paso 2. Crear las implementaciones HTTP

La subida de imágenes usa `expo-file-system`. Agrégalo como dependencia directa:

```bash
npx expo install expo-file-system
```

Crea estos archivos. Cada uno queda junto a su versión `Mock`.

**`src/autenticacion/infraestructura/AuthServiceHttp.ts`**

```ts
import { clienteHttp } from '@/compartido/infraestructura/clienteHttp';

import type { AuthService } from '../dominio/AuthService';
import type { Credenciales, DatosRegistro, RespuestaAcceso } from '../dominio/sesion';

export class AuthServiceHttp implements AuthService {
  iniciarSesion = (credenciales: Credenciales) =>
    clienteHttp.post<RespuestaAcceso>('/auth/iniciar-sesion', credenciales);
  registrar = (datos: DatosRegistro) => clienteHttp.post<RespuestaAcceso>('/auth/registro', datos);
  cerrarSesion = () => clienteHttp.post<void>('/auth/cerrar-sesion');
}
```

**`src/autenticacion/infraestructura/PermissionsServiceHttp.ts`**

```ts
import { clienteHttp } from '@/compartido/infraestructura/clienteHttp';

import type { PermissionsService } from '../dominio/PermissionsService';
import type { RespuestaPermisos } from '../dominio/sesion';

export class PermissionsServiceHttp implements PermissionsService {
  obtener = () => clienteHttp.get<RespuestaPermisos>('/auth/permisos');
}
```

**`src/servicios/infraestructura/RepositorioServiciosHttp.ts`**

```ts
import { clienteHttp } from '@/compartido/infraestructura/clienteHttp';

import type { FiltrosServicios, RepositorioServicios } from '../dominio/RepositorioServicios';
import type { DatosServicio, ResultadoEliminacion, Servicio } from '../dominio/servicio';

export class RepositorioServiciosHttp implements RepositorioServicios {
  listar = (filtros: FiltrosServicios) => clienteHttp.get<Servicio[]>('/servicios', { ...filtros });
  obtener = (id: string) => clienteHttp.get<Servicio>(`/servicios/${id}`);
  crear = (datos: DatosServicio) => clienteHttp.post<Servicio>('/servicios', datos);
  actualizar = (id: string, datos: DatosServicio) =>
    clienteHttp.put<Servicio>(`/servicios/${id}`, datos);
  eliminar = (id: string) =>
    clienteHttp.delete<{ resultado: ResultadoEliminacion }>(`/servicios/${id}`);
}
```

**`src/citas/infraestructura/RepositorioCitasHttp.ts`**

```ts
import type { Pagina } from '@/compartido/dominio/pagina';
import { clienteHttp } from '@/compartido/infraestructura/clienteHttp';

import type { CitaConDetalle } from '../dominio/cita';
import type { HorarioAtencion } from '../dominio/horario';
import type {
  ConsultaDisponibilidad,
  FiltrosCitas,
  NuevaCita,
  RepositorioCitas,
} from '../dominio/RepositorioCitas';

export class RepositorioCitasHttp implements RepositorioCitas {
  listar = (filtros: FiltrosCitas) =>
    clienteHttp.get<Pagina<CitaConDetalle>>('/citas', { ...filtros });
  obtener = (id: string) => clienteHttp.get<CitaConDetalle>(`/citas/${id}`);
  crear = (datos: NuevaCita) => clienteHttp.post<CitaConDetalle>('/citas', datos);
  editar = (id: string, cambios: Partial<NuevaCita>) =>
    clienteHttp.patch<CitaConDetalle>(`/citas/${id}`, cambios);
  completar = (id: string) => clienteHttp.post<CitaConDetalle>(`/citas/${id}/completar`);
  cancelar = (id: string, motivo: string) =>
    clienteHttp.post<CitaConDetalle>(`/citas/${id}/cancelar`, { motivo });
  horario = () => clienteHttp.get<HorarioAtencion>('/horario');
  disponibilidad = (consulta: ConsultaDisponibilidad) =>
    clienteHttp.get<string[]>('/disponibilidad', { ...consulta });
}
```

**`src/clientes/infraestructura/RepositorioClientesHttp.ts`**

```ts
import type { Pagina } from '@/compartido/dominio/pagina';
import { clienteHttp } from '@/compartido/infraestructura/clienteHttp';

import type { Cliente, ClienteDetalle } from '../dominio/cliente';
import type { FiltrosClientes, RepositorioClientes } from '../dominio/RepositorioClientes';

export class RepositorioClientesHttp implements RepositorioClientes {
  listar = (filtros: FiltrosClientes) =>
    clienteHttp.get<Pagina<Cliente>>('/clientes', { ...filtros });
  obtener = (id: string) => clienteHttp.get<ClienteDetalle>(`/clientes/${id}`);
}
```

**`src/dashboard/infraestructura/RepositorioDashboardHttp.ts`**

```ts
import { clienteHttp } from '@/compartido/infraestructura/clienteHttp';

import type { ConsultaResumen, RepositorioDashboard, ResumenCitas } from '../dominio/resumen';

export class RepositorioDashboardHttp implements RepositorioDashboard {
  obtener = (consulta: ConsultaResumen) =>
    clienteHttp.get<ResumenCitas>('/dashboard', { ...consulta });
}
```

**`src/cuenta/infraestructura/RepositorioCuentaHttp.ts`**

```ts
import { clienteHttp } from '@/compartido/infraestructura/clienteHttp';

import type { DatosPerfil, Perfil } from '../dominio/perfil';
import type { RepositorioCuenta } from '../dominio/RepositorioCuenta';

export class RepositorioCuentaHttp implements RepositorioCuenta {
  obtener = () => clienteHttp.get<Perfil>('/cuenta');
  actualizar = (datos: DatosPerfil) => clienteHttp.put<Perfil>('/cuenta', datos);
}
```

**`src/preguntas-frecuentes/infraestructura/RepositorioPreguntasHttp.ts`**

```ts
import { clienteHttp } from '@/compartido/infraestructura/clienteHttp';

import type { PreguntaFrecuente, RepositorioPreguntas } from '../dominio/preguntaFrecuente';

export class RepositorioPreguntasHttp implements RepositorioPreguntas {
  listar = () => clienteHttp.get<PreguntaFrecuente[]>('/preguntas-frecuentes');
}
```

**`src/compartido/infraestructura/ServicioImagenesHttp.ts`**

```ts
import { File } from 'expo-file-system';

import type { ServicioImagenes } from '../dominio/ServicioImagenes';
import { clienteHttp } from './clienteHttp';

export class ServicioImagenesHttp implements ServicioImagenes {
  subir = async (uriLocal: string) => {
    const formulario = new FormData();
    // El fetch de Expo no acepta el formato { uri, name, type } de React Native: pide un File.
    formulario.append('archivo', new File(uriLocal));
    const { url } = await clienteHttp.post<{ url: string }>('/imagenes', formulario);
    return url;
  };
}
```

## Paso 3. Registrarlas

En cada fábrica, agrega la línea `api`. Ejemplo en `src/servicios/infraestructura/repositorio.ts`:

```ts
import { RepositorioServiciosHttp } from './RepositorioServiciosHttp';

export const repositorioServicios = elegirFuente<RepositorioServicios>('RepositorioServicios', {
  mock: () => new RepositorioServiciosMock(),
  api: () => new RepositorioServiciosHttp(),
});
```

| Archivo | Línea que se agrega |
| --- | --- |
| `src/autenticacion/infraestructura/servicios.ts` | `api: () => new AuthServiceHttp()` y `api: () => new PermissionsServiceHttp()` |
| `src/servicios/infraestructura/repositorio.ts` | `api: () => new RepositorioServiciosHttp()` |
| `src/citas/infraestructura/repositorio.ts` | `api: () => new RepositorioCitasHttp()` |
| `src/clientes/infraestructura/repositorio.ts` | `api: () => new RepositorioClientesHttp()` |
| `src/dashboard/infraestructura/repositorio.ts` | `api: () => new RepositorioDashboardHttp()` |
| `src/cuenta/infraestructura/repositorio.ts` | `api: () => new RepositorioCuentaHttp()` |
| `src/preguntas-frecuentes/infraestructura/repositorio.ts` | `api: () => new RepositorioPreguntasHttp()` |
| `src/compartido/infraestructura/servicioImagenes.ts` | `api: () => new ServicioImagenesHttp()` |

Si falta alguna, la app lo dice al abrir: `Falta la implementación HTTP de …`.

## Paso 4. Cambiar la variable

Crea `.env` a partir de `.env.example`:

```bash
EXPO_PUBLIC_DATA_SOURCE=api
EXPO_PUBLIC_API_URL=https://api.ejemplo.com/v1
```

Reinicia con `npx expo start --clear`: Expo lee las variables al arrancar.

- Con el backend en tu computador, usa su dirección en la red (`http://192.168.…`) desde un teléfono, o `http://10.0.2.2:PUERTO` desde el emulador de Android. `localhost` sería el propio teléfono.
- Las variables `EXPO_PUBLIC_` quedan visibles dentro de la app. **Nunca pongas ahí claves secretas.**
- En producción usa siempre `https`.

## Paso 5. Comprobar

1. `npm run typecheck && npm run lint && npm test`. Las pruebas siguen usando el servidor simulado.
2. Con cada tipo de usuario: iniciar sesión, cerrar la app y volver a abrirla (la sesión debe seguir), y cerrar sesión.
3. Como cliente: agendar, ver y cancelar una cita. Intenta agendar una hora que otra persona acaba de tomar: debe aparecer el aviso y las horas actualizadas.
4. Como administración: panel, clientes, editar y completar una cita, crear un servicio con foto y eliminar uno que tenga citas.
5. Llama al backend directamente con el token de un cliente a `GET /clientes`: debe responder `403`.

## Qué pasa con el servidor simulado

Con `api` no se ejecuta y el panel de herramientas de desarrollo desaparece. Conviene conservarlo: las pruebas y el desarrollo sin conexión lo usan.

Si prefieres retirarlo, borra `src/servidor-simulado/`, los archivos `*Mock.ts`, `autenticacion/infraestructura/desarrollo.ts` con el panel que lo usa, y las pruebas que dependen de él. Luego deja en cada fábrica solo la versión HTTP.

## Traducir nombres distintos

Si el backend responde, por ejemplo, `startsAt` en lugar de `inicio`, convierte en el repositorio:

```ts
interface CitaApi { id: string; startsAt: string /* … */ }

const aCita = (cita: CitaApi): CitaConDetalle => ({ id: cita.id, inicio: cita.startsAt /* … */ });

obtener = async (id: string) => aCita(await clienteHttp.get<CitaApi>(`/appointments/${id}`));
```

El dominio y las pantallas no cambian.
