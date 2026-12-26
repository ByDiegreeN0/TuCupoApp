# Progreso del proyecto

Bitácora viva: qué está hecho, qué falta y por qué se decidió cada cosa. Se actualiza al cerrar cada fase.

## Plan por fases

| Fase | Contenido | Estado |
| --- | --- | --- |
| 0 | Plan, versiones y validación de la base en el emulador | Hecha |
| 1 | Proyecto base, tema, utilidades compartidas, servidor simulado y documentación inicial | Hecha |
| 2 | Autenticación, permisos, rutas y pestañas protegidas | Hecha |
| 3 | Pantallas de cliente | Hecha |
| 4 | Pantallas de administración | Hecha |
| 5 | Animaciones, accesibilidad y revisión final | Hecha |

Cada fase se cierra con chequeo de tipos, lint, pruebas, arranque de la app en el emulador Android y un commit local.

## Decisiones tomadas

### Librerías

| Necesidad | Elección | Motivo |
| --- | --- | --- |
| Framework | Expo SDK 58 (React Native 0.88) | Es la etiqueta `latest` en npm. La 59 todavía está en `next`. |
| Calendario | `react-native-ui-datepicker` 3 | HeroUI Native (versión gratuita) no trae calendario. Esta librería es solo JavaScript (sirve en Expo Go), tiene mantenimiento en 2026, trae español y permite reemplazar el componente de cada día. |
| Gráficas | `react-native-gifted-charts` | Dibuja con `react-native-svg` y sirve en Expo Go. `victory-native` 45 exige Skia ≥ 2.15.5 y Expo 58 trae 2.14.0: no son compatibles. |
| Íconos | `lucide-react-native` | Expo anuncia que `@expo/vector-icons` quedará obsoleto. Lucide es una sola familia, en SVG. |
| Tipografía | Barlow y Barlow Condensed | La condensada da a horas, fechas y cifras un tamaño grande sin ocupar todo el ancho. |
| Apoyo de las anteriores | `dayjs`, `expo-linear-gradient`, `tslib` | El calendario y las gráficas los necesitan. `tslib` lo usa la librería de gráficas sin declararlo, y sin él la app no arranca. |
| Teclado | `react-native-keyboard-controller` | Es la opción que recomienda Expo para formularios. Incluida en Expo Go. |
| Pruebas | `jest-expo` + Testing Library 14 + `test-renderer` | `react-test-renderer` está obsoleto con React 19. |

### Técnicas

- **Sin web.** La app es para iOS y Android, y HeroUI Native no recomienda su uso en web.
- **Sin componentes que necesiten compilación nativa propia.** Se evita `BottomSheet` de HeroUI (usa un módulo nativo que no viene en Expo Go) para que se pueda probar escaneando un QR. En su lugar se usa `Dialog`.
- **Compilador de React desactivado.** Es un experimento de la plantilla de Expo; se deja fuera para tener menos piezas móviles. Se activa con una línea en `app.json`.
- **Servidor simulado aparte (`src/mock-server/`).** Los repositorios mock de cada módulo son adaptadores delgados que le hablan como si fuera el backend: recibe el token, valida permisos y aplica las reglas. Con el backend real deja de ejecutarse y queda para pruebas y desarrollo sin conexión.
- **Animaciones sin Lottie.** Los estados vacíos y de éxito se animan con Reanimated y los mismos íconos de la app: una dependencia menos y siguen la marca al cambiar los colores.
- **Una app para varios negocios.** Cada cuenta pertenece a un negocio y solo ve lo suyo. El negocio se elige con un código al registrarse; al iniciar sesión no se pide, porque el correo es único. Su nombre, lema, logo y colores llegan del backend y se aplican con la app abierta.
- **Dos colores por negocio, no una paleta.** El negocio define modo y color primario; la app calcula los demás tonos. Así nadie puede dejar un texto ilegible. Se comprobó con más de 5.000 colores primarios.
- **La app recuerda el último negocio**, también al cerrar sesión, para abrir con sus colores. Los datos en memoria se borran al salir y también al entrar: una respuesta tardía de la cuenta anterior no puede aparecer en la siguiente.
- **Marca neutra de arranque.** El ícono, la pantalla de arranque y el primer inicio de sesión no son de ningún negocio, porque el sistema los muestra antes de conocerlo. En un negocio oscuro, la pantalla de arranque sigue siendo clara.
- **Paletas de arranque intercambiables.** Esta versión es la base de otros proyectos, así que cada paleta es un archivo de `src/shared/theme/palettes/` y `npm run brand` la aplica en los tres lugares que la necesitan: `global.css`, `app.json` y las imágenes. Los íconos y la pantalla de arranque deben ser PNG porque el sistema los lee antes que la app; por eso se dibujan desde SVG con `@resvg/resvg-js`, que solo se usa al desarrollar. Desde que hay varios negocios, esta paleta solo se ve antes de conocer el negocio. Las ilustraciones de los servicios de ejemplo conservan los colores de la barbería.
- **Desarrollo en inglés.** Carpetas, archivos, código, comentarios, pruebas, códigos de error y contrato de la API están en inglés. Siguen en español los textos de la app, los datos de ejemplo y estos documentos.
- **Pestaña de preguntas en `/questions`.** El módulo es `faq`, pero al volver desde un enlace Expo Router abre la pestaña con el nombre de archivo más corto, y debe ser `home`. Lo vigila `src/app-routes.test.tsx`.
- **Docker solo para desarrollo.** `compose.yaml` ejecuta el servidor de Expo. Copia los cambios al contenedor (`--watch`) en vez de compartir la carpeta, porque en Windows Metro no detecta cambios en carpetas compartidas. Cuando exista el backend, se agrega ahí como otro servicio.
- **`package-lock.json` incluye las piezas de Linux.** npm puede anotar solo las de Windows cuando ya existe `node_modules`, y entonces Docker falla con `Cannot find module …linux-x64-gnu.node`. Se arregla en el lockfile: borrar las entradas del paquete afectado y ejecutar `npm install --package-lock-only`, no con cambios en el `Dockerfile`.
- **Panel de desarrollo.** El selector de usuario y la falla de red simulada solo existen en desarrollo y con datos simulados.
- **Subida de imágenes.** El `fetch` de Expo 58 no acepta el formato `{ uri, name, type }` de React Native. La guía del backend usa `File` de `expo-file-system`.
- **Pruebas.** En `jestSetup.ts` se sustituyen el teclado, el almacén seguro y una función de `react-native-worklets` que no existe fuera del teléfono.
- **Guardar no espera a las listas.** Al guardar, la respuesta del servidor se muestra de inmediato y lo demás se actualiza por detrás.
- **Volver a la app actualiza.** Al regresar del segundo plano se refrescan los permisos y los datos con más de 30 segundos. Si algo no se puede actualizar, quedan los últimos datos con un aviso y un botón para reintentar.
- **Sin datos simulados por accidente.** Una app compilada sin `EXPO_PUBLIC_DATA_SOURCE` da error al abrir.
- **Reserva repetida.** Devuelve la cita existente en vez de un choque, sin agregar claves de idempotencia: con una sola agenda, persona, servicio y hora ya la identifican.
- **Abrir pantallas con `router.navigate`.** Con `router.push`, un doble toque abría la misma pantalla dos veces. Lo vigila `src/double-tap.test.tsx`.
- **Servicio que deja de ofrecerse.** La pantalla de agendar lo revisa al abrirse, al pedir las horas y al confirmar, y ofrece elegir otro sin perder el día ni el comentario.
- **Precios sin centavos.** Si alguien los escribe, quedan a la vista y se pide quitarlos; `35.000,00` sí se acepta.
- **Pruebas con el teléfono en Tokio.** `jest.config.js` fija esa zona horaria: si algo muestra la hora del teléfono en vez de la de Bogotá, falla una prueba. Por eso el calendario dibuja sus propios días: la librería marcaba como «hoy» el día del teléfono.
- **Zona horaria con desfase fijo (−05:00).** Colombia no tiene horario de verano, así que las conversiones no dependen del motor `Intl` del teléfono. Todo está en `src/shared/utils/dates.ts`.

## DECISIONES PENDIENTES

Elegí la opción más simple y reversible en cada caso. Confírmalas o cámbialas cuando quieras.

| # | Tema | Lo que se hizo por ahora | Dónde se cambia |
| --- | --- | --- | --- |
| 1 | Nombre y tipo de negocio | Dos de ejemplo: "Barbería Central" y "Spa Rosa". La app se llama "TuCupoApp" (sus identificadores internos siguen siendo `citas-app` y `citasapp`) y su logo es un calendario neutro | Los negocios, en el backend. La app, ver [NEW_PROJECT.md](NEW_PROJECT.md) |
| 2 | Cuántas personas atienden | Una sola agenda por negocio: dos citas nunca se cruzan. Con varios profesionales habría que agregar ese dato a la cita | `src/appointments/domain/overlaps.ts` |
| 3 | Anticipación para agendar | Lo define cada negocio (`maxBookingDays`). También lo valida el servidor | Backend. Ejemplos en `mock-server/seeds/businesses.ts` |
| 4 | Límite para cancelar | El cliente puede cancelar hasta que la cita cambie de estado | `src/appointments/domain/rules.ts` |
| 5 | Motivo de cancelación | Opcional | `src/appointments/ui/CancelDialog.tsx` |
| 6 | Completar antes de la hora | Permitido, por si el cliente llega temprano. Cuenta como visita cuando llega la hora de la cita | `src/appointments/domain/rules.ts` |
| 7 | Reabrir una cita | No se puede: completada y cancelada son finales | `src/appointments/domain/rules.ts` |
| 8 | Agendar desde administración | No existe: solo agenda el cliente. No estaba en el alcance | Nuevo permiso y pantalla |
| 9 | Cambiar el correo | No se edita desde la app, porque identifica la cuenta | Requiere verificación en el backend |
| 10 | Recuperar la contraseña | No existe: necesita que el backend envíe correos | Módulo `auth` |
| 11 | Identificador en las tiendas | Sin definir: solo hace falta al publicar | `app.json` (`ios.bundleIdentifier`, `android.package`) |
| 12 | Una persona en dos negocios | No se puede con el mismo correo: cada cuenta es de un negocio | Backend y módulo `auth` |
| 13 | Crear un negocio o cambiar su marca | No se hace desde la app | Backend |

## Hecho

- Proyecto Expo creado, con dependencias validadas.
- Inicio de sesión, registro, selector de usuario de desarrollo y rutas protegidas por permiso.
- Cliente: inicio, agendar en cinco pasos, detalle y cancelación, servicios, preguntas frecuentes y cuenta.
- Administración: panel por día, mes y año con gráfica, clientes (solo lectura), detalle y edición de citas, cambio de estado y servicios con imagen.
- Varios negocios en una sola app: registro con código, marca y colores de cada uno, datos separados y código para compartir en Cuenta.
- Base para otros proyectos: cuatro paletas de arranque (neutra, roja, rosada y rosada clara) y un comando que cambia de una a otra.
- Código en inglés, y configuración de Docker para el servidor de desarrollo.
- Documentación completa.

### Comprobado en el emulador (Android 15, Expo Go 58)

- Los recorridos de los dos usuarios, incluidos estado vacío, falla de red y sesión que no se puede abrir.
- Accesibilidad: controles de 44 px o más, nombres para el lector de pantalla, contraste de texto superior a 4,5, letra del sistema al 130 % y "reducir movimiento".
- **Varios negocios** (26 de diciembre de 2026, datos simulados), con las cuatro cuentas: registro con un código que no existe y con uno válido, agendar en el spa, cambiar en vivo de un negocio claro a uno oscuro (botones, pestañas, diálogos y barra de estado), reabrir la app con y sin sesión, y compartir el código.
- **Paletas de arranque:** antes de los varios negocios, las tres de entonces se recorrieron con los dos usuarios. La roja se comparó píxel a píxel con la versión anterior: solo cambió el tono claro de las franjas, de `#f7f2f0` a `#f3e7dd`, el mismo del logo.
- **Conexión con el backend real** (`MobileIA Backend`, en Django). Después de la auditoría se repitieron agendar en el último día permitido, editar, cancelar, volver del segundo plano y el aviso de demasiados intentos. Como cliente: iniciar sesión, agendar, el choque de dos personas por la misma hora, cancelar, cambiar la foto, y cerrar y reabrir la app. Como administración: panel, buscar un cliente, editar y completar una cita, y crear un servicio con foto.
- **Mismo formato que el servidor simulado.** Con un programa aparte se comparó cada respuesta del backend con la del servidor simulado: mismos campos, tipos y códigos de error, también después de la auditoría.
- **Docker** (26 de diciembre de 2026, Windows): la imagen se construye, la app abre en el emulador con los dos usuarios y datos simulados, un cambio guardado llega solo, y las pruebas pasan dentro del contenedor.
- **Correcciones de la auditoría** (26 de diciembre de 2026, datos simulados y paleta rosada clara), con los dos usuarios: aviso al no poder actualizar y su «Reintentar», volver de segundo plano, error al final de una lista, sesión que no se puede abrir, agendar y editar hasta el día 90, «Ir al inicio» y el mensaje de demasiados intentos. Los errores se provocaron desde el depurador, no con el backend real.

## Pendiente

- **iPhone.** No se probó: hace falta un Mac o un iPhone con Expo Go.
- **Lector de pantalla.** Se revisaron los nombres de los controles, pero no se recorrió la app con TalkBack ni VoiceOver.
- **Varios negocios con el backend real.** Se probó entrar como cliente de la barbería y como administración del spa, el código al registrarse y que los datos no se mezclan. Falta crear una cuenta, y ver un logo de verdad: los dos negocios de ejemplo usan sus iniciales.
- **Backend.** Las implementaciones HTTP ya existen. Falta usarlo desde un teléfono y publicarlo en un servidor. Ver [CONNECT_BACKEND.md](CONNECT_BACKEND.md).
- **Publicación.** Íconos finales, identificadores, políticas de privacidad, cuentas de las tiendas, eliminar la cuenta desde la app (lo exigen Apple y Google) y consentimiento de datos personales al registrarse.
- **Fallas de QA.** De las 16 de [QA_REPORT.md](QA_REPORT.md) están corregidas 15: F-01 (precio con decimales), F-02 (calendario con la letra al máximo), F-03 (doble toque), F-04 («Ir al inicio»), F-05 (última visita futura), F-06 (servicio que ya no se ofrece), F-07 (servicio duplicado) y las bajas F-08 a F-14 y F-16. F-15 no era una falla: el lector de pantalla no lee la lupa.

### Ideas para después

Recordatorios por notificación, envío de ofertas a clientes según su última visita, varios profesionales y reprogramación por parte del cliente.
