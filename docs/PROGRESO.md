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
- **Servidor simulado aparte (`src/servidor-simulado/`).** Los repositorios mock de cada módulo son adaptadores delgados que le hablan como si fuera el backend: recibe el token, valida permisos y aplica las reglas. Con el backend real deja de ejecutarse y queda para pruebas y desarrollo sin conexión.
- **Animaciones sin Lottie.** Los estados vacíos y de éxito se animan con Reanimated y los mismos íconos de la app: una dependencia menos y siguen la marca al cambiar los colores.
- **Paletas intercambiables.** Esta versión es la base de otros proyectos, así que cada paleta es un archivo de `src/compartido/tema/paletas/` y `npm run marca` la aplica en los tres lugares que la necesitan: `global.css`, `app.json` y las imágenes. Los íconos y la pantalla de arranque deben ser PNG porque el sistema los lee antes que la app; por eso se dibujan desde SVG con `@resvg/resvg-js`, que solo se usa al desarrollar. La paleta se elige al construir la app: no hay selector para quien la usa.
- **Panel de desarrollo.** El selector de usuario y la falla de red simulada solo existen en desarrollo y con datos simulados.
- **Subida de imágenes.** El `fetch` de Expo 58 no acepta el formato `{ uri, name, type }` de React Native. La guía del backend usa `File` de `expo-file-system`.
- **Pruebas.** En `configuracionJest.ts` se sustituyen el teclado, el almacén seguro y una función de `react-native-worklets` que no existe fuera del teléfono.
- **Zona horaria con desfase fijo (−05:00).** Colombia no tiene horario de verano, así que las conversiones no dependen del motor `Intl` del teléfono. Todo está en `src/compartido/utilidades/fechas.ts`.

## DECISIONES PENDIENTES

Elegí la opción más simple y reversible en cada caso. Confírmalas o cámbialas cuando quieras.

| # | Tema | Lo que se hizo por ahora | Dónde se cambia |
| --- | --- | --- | --- |
| 1 | Nombre y tipo de negocio | "Barbería Central", con servicios, ilustraciones y preguntas de barbería como ejemplo | Ver [NUEVO_PROYECTO.md](NUEVO_PROYECTO.md) |
| 2 | Cuántas personas atienden | Una sola agenda: dos citas nunca se cruzan. Con varios profesionales habría que agregar ese dato a la cita | `src/citas/dominio/cruces.ts` |
| 3 | Anticipación para agendar | Desde hoy hasta 90 días | `negocio.ts` |
| 4 | Límite para cancelar | El cliente puede cancelar hasta que la cita cambie de estado | `src/citas/dominio/reglas.ts` |
| 5 | Motivo de cancelación | Opcional | `src/citas/ui/DialogoCancelar.tsx` |
| 6 | Completar antes de la hora | Permitido, por si el cliente llega temprano | `src/citas/dominio/reglas.ts` |
| 7 | Reabrir una cita | No se puede: completada y cancelada son finales | `src/citas/dominio/reglas.ts` |
| 8 | Agendar desde administración | No existe: solo agenda el cliente. No estaba en el alcance | Nuevo permiso y pantalla |
| 9 | Cambiar el correo | No se edita desde la app, porque identifica la cuenta | Requiere verificación en el backend |
| 10 | Recuperar la contraseña | No existe: necesita que el backend envíe correos | Módulo `autenticacion` |
| 11 | Identificador en las tiendas | Sin definir: solo hace falta al publicar | `app.json` (`ios.bundleIdentifier`, `android.package`) |

## Hecho

- Proyecto Expo creado, con dependencias validadas.
- Inicio de sesión, registro, selector de usuario de desarrollo y rutas protegidas por permiso.
- Cliente: inicio, agendar en cinco pasos, detalle y cancelación, servicios, preguntas frecuentes y cuenta.
- Administración: panel por día, mes y año con gráfica, clientes (solo lectura), detalle y edición de citas, cambio de estado y servicios con imagen.
- Base para otros proyectos: tres paletas (roja, rosada y rosada clara) y un comando que cambia de una a otra.
- Documentación completa.

### Comprobado en el emulador (Android 15, Expo Go 58)

- Los recorridos de los dos usuarios, incluidos estado vacío, falla de red y sesión que no se puede abrir.
- Accesibilidad: controles de 44 px o más, nombres para el lector de pantalla, contraste de texto superior a 4,5, letra del sistema al 130 % y "reducir movimiento".
- **Paletas:** las tres se recorrieron con los dos usuarios. La roja se comparó píxel a píxel con la versión anterior: solo cambió el tono claro de las franjas, de `#f7f2f0` a `#f3e7dd`, el mismo del logo.
- **Conexión con un backend real:** el código de [CONECTAR_BACKEND.md](CONECTAR_BACKEND.md) se copió tal cual y se ejecutó contra un servidor HTTP temporal. Funcionaron el inicio de sesión, agendar, el choque de dos personas por la misma hora, editar, completar, eliminar, la cuenta y la subida de una foto. Después se retiró.

## Pendiente

- **iPhone.** No se probó: hace falta un Mac o un iPhone con Expo Go.
- **Lector de pantalla.** Se revisaron los nombres de los controles, pero no se recorrió la app con TalkBack ni VoiceOver.
- **Backend.** Crear las implementaciones HTTP cuando exista.
- **Publicación.** Íconos finales, identificadores, políticas de privacidad y cuentas de las tiendas.
- **Detalle menor.** Si administración abre con un enlace directo el detalle de una cita, al volver llega a Clientes en lugar del panel.

### Ideas para después

Recordatorios por notificación, envío de ofertas a clientes según su última visita, varios profesionales y reprogramación por parte del cliente.
