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
| 5 | Animaciones, accesibilidad y revisión final | En curso |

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
| Teclado | `react-native-keyboard-controller` | Es la opción que recomienda Expo para formularios. Incluida en Expo Go. |
| Pruebas | `jest-expo` + Testing Library 14 + `test-renderer` | `react-test-renderer` está obsoleto con React 19. |

### Técnicas

- **Sin web.** La app es para iOS y Android, y HeroUI Native no recomienda su uso en web.
- **Sin componentes que necesiten compilación nativa propia.** Se evita `BottomSheet` de HeroUI (usa un módulo nativo que no viene en Expo Go) para que se pueda probar escaneando un QR. En su lugar se usa `Dialog`.
- **Compilador de React desactivado.** Es un experimento de la plantilla de Expo; se deja fuera para tener menos piezas móviles. Se activa con una línea en `app.json`.
- **Servidor simulado aparte (`src/servidor-simulado/`).** Los repositorios mock de cada módulo son adaptadores delgados que le hablan como si fuera el backend: recibe el token, valida permisos y aplica las reglas. Al conectar el backend real se borra completa.
- **Zona horaria con desfase fijo (−05:00).** Colombia no tiene horario de verano, así que las conversiones no dependen del motor `Intl` del teléfono. Todo está en `src/compartido/utilidades/fechas.ts`.

## DECISIONES PENDIENTES

Elegí la opción más simple y reversible en cada caso. Confírmalas o cámbialas cuando quieras.

| # | Tema | Lo que se hizo por ahora | Dónde se cambia |
| --- | --- | --- | --- |
| 1 | Nombre y tipo de negocio | "Barbería Central", con servicios de barbería como ejemplo | `src/compartido/configuracion/negocio.ts` y `src/servidor-simulado/semillas/` |

## Hecho

- Proyecto Expo creado, dependencias instaladas y validadas con `expo install --check`.
- Prueba mínima de HeroUI Native + Uniwind en Expo Go 58.0.7 sobre el emulador Android.
- Inicio de sesión, registro, selector de usuario de desarrollo y rutas protegidas por permiso.
- Cliente: inicio, agendar en cinco pasos, detalle y cancelación, servicios, preguntas frecuentes y cuenta. Recorrido a mano en el emulador, incluidos el estado vacío y la falla de red.
- Administración: panel por día, mes y año con gráfica, clientes (solo lectura), detalle y edición de citas, cambio de estado y servicios con imagen. Recorrido a mano en el emulador.

## Pendiente

- Fase 5.
