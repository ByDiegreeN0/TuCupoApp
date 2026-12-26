# TuCupoApp

App móvil (iOS y Android) para agendar citas. Una sola app sirve a **varios negocios**: cada cuenta pertenece a uno, ve solo sus datos y la app toma su nombre y sus colores. Tiene dos tipos de usuario: **administrador** y **cliente**. Por ahora funciona con datos simulados, sin backend.

## Qué necesitas

| Herramienta | Versión | Para qué |
| --- | --- | --- |
| [Node.js](https://nodejs.org) | **22.13 o superior** (se recomienda la LTS actual) | Ejecutar el proyecto. Revisa la tuya con `node -v`. |
| [Expo Go](https://expo.dev/go) en el teléfono | La que corresponde a Expo SDK 58. En iPhone pide iOS 16.4 o superior | Abrir la app sin compilar nada. |
| Android Studio (opcional) | Reciente, con un emulador creado | Probar sin teléfono. |

## Instalar y ejecutar

1. Abre una terminal en la carpeta del proyecto e instala las dependencias:

   ```bash
   npm install
   ```

2. Inicia la app:

   ```bash
   npm start
   ```

3. Ábrela:
   - **En tu teléfono:** conéctalo a la misma red que el computador (el computador puede ir por cable, si es el mismo router) y escanea el código QR (en Android desde Expo Go, en iPhone desde la cámara).
   - **En el emulador de Android:** presiona la tecla `a` en la terminal. La primera vez instala Expo Go solo.

En iPhone, acepta el permiso de **red local** cuando Expo Go lo pida; sin él no encuentra el computador.

Si el teléfono no logra conectarse, usa un túnel. Necesita una cuenta gratuita de [Expo](https://expo.dev/signup): entra una vez con `npx expo login` y luego inicia con `npx expo start --tunnel`.

## Usuarios de prueba

| Negocio | Tipo | Correo | Contraseña |
| --- | --- | --- | --- |
| Barbería Central | Administrador | `admin@demo.co` | `Admin123` |
| Barbería Central | Cliente | `cliente@demo.co` | `Cliente123` |
| Spa Rosa | Administrador | `admin.spa@demo.co` | `Admin123` |
| Spa Rosa | Cliente | `cliente.spa@demo.co` | `Cliente123` |

Para crear una cuenta, la app pide el código del negocio: `BARBERIA-CENTRAL` o `SPA-ROSA`.

En desarrollo no hace falta escribirlos: la pantalla de inicio de sesión y la pestaña **Cuenta** tienen un panel de **Herramientas de desarrollo** para cambiar de usuario con un toque y para simular una falla de red.

Los cambios que hagas se conservan mientras la app esté abierta. Al recargarla, los datos de ejemplo vuelven a empezar.

## Comandos

| Comando | Qué hace |
| --- | --- |
| `npm start` | Inicia el servidor de desarrollo |
| `npm run android` / `npm run ios` | Inicia y abre el emulador o simulador |
| `npm run brand <paleta>` | Cambia los colores de arranque, el logo y el ícono |
| `npm run typecheck` | Revisa los tipos de TypeScript |
| `npm run lint` | Revisa estilo y límites de arquitectura |
| `npm test` | Ejecuta las pruebas |
| `npm run format` | Da formato al código |

## Configuración

Copia `.env.example` como `.env` y reinicia con `npx expo start --clear`.

| Variable | Valores | Uso |
| --- | --- | --- |
| `EXPO_PUBLIC_DATA_SOURCE` | `mock` o `api` | De dónde salen los datos. En desarrollo, si falta, usa `mock`; una app compilada da error para no mostrar datos falsos |
| `EXPO_PUBLIC_API_URL` | URL | Dirección del backend, solo con `api` |
| `EXPO_PUBLIC_MOCK_ERROR_RATE` | 0 a 1 | Probabilidad de que falle una petición simulada |
| `HOST_IP` | IP de tu computador | Solo con Docker: la dirección que usa el teléfono |

## Con Docker (opcional)

Ejecuta el servidor de desarrollo sin instalar Node. Docker no abre emuladores ni compila la app para las tiendas: la app se ve igual que siempre, en tu teléfono o en un emulador de tu computador.

1. Abre Docker Desktop.
2. En `.env`, escribe la dirección de tu computador en la red (la ves con `ipconfig`, en "Dirección IPv4"):

   ```bash
   HOST_IP=192.168.1.10
   ```

3. Inicia. La primera vez descarga la imagen de Node e instala las dependencias:

   ```bash
   docker compose up --build --watch
   ```

4. Escanea el QR con Expo Go. Al guardar un archivo, la app se actualiza sola.

Para detenerlo, `Ctrl + C`. No lo uses a la vez que `npm start`: ambos ocupan el puerto 8081. Para ejecutar las pruebas dentro del contenedor: `docker compose run --rm -e EXPO_PUBLIC_DATA_SOURCE= app npm test` (la variable vacía evita que las pruebas usen el `api` de tu `.env`).

## Cambiar los colores

**Los de un negocio** llegan del backend (`theme`): no se toca la app.

**Los de arranque** son los que se ven antes de conocer el negocio. Hay cuatro paletas: `neutral`, `red`, `pink` y `pink-light`. Para activar otra:

```bash
npm run brand pink
```

El comando cambia los colores de arranque, el logo, el ícono y la pantalla de arranque. También avisa si algún texto quedaría difícil de leer. Para crear tu propia paleta o empezar otro proyecto desde esta base, sigue [Empezar un proyecto nuevo](docs/NEW_PROJECT.md).

## Documentación

- [Empezar un proyecto nuevo](docs/NEW_PROJECT.md)
- [Arquitectura](docs/ARCHITECTURE.md)
- [Modelos y reglas de negocio](docs/MODELS.md)
- [Contrato de la API](docs/API_CONTRACT.md)
- [Roles y permisos](docs/ROLES_AND_PERMISSIONS.md)
- [Conectar el backend](docs/CONNECT_BACKEND.md)
- [Progreso y decisiones](docs/PROGRESS.md)
