# Reglas del proyecto

App de citas en Expo SDK 58 + TypeScript. Datos simulados hoy, backend después. Lee `docs/ARQUITECTURA.md` antes de crear archivos y `docs/PROGRESO.md` antes de decidir algo.

## Reglas que no se negocian

1. **Screaming Architecture.** Las carpetas de `src/` son módulos del negocio (`citas`, `clientes`, `servicios`…). Dentro de cada uno: `dominio/`, `aplicacion/`, `infraestructura/`, `ui/`.
2. **`src/app/` solo tiene rutas.** Cada archivo reexporta una pantalla o declara un navegador. Nada de lógica.
3. **Un módulo usa de otro solo lo que exporta su `index.ts`.** ESLint lo vigila.
4. **Las pantallas nunca leen datos directamente.** Siempre pantalla → hook (`aplicacion/`) → interfaz de repositorio (`dominio/`) → implementación (`infraestructura/`).
5. **La interfaz decide por permisos, nunca por rol.** Usa `usePermissions()`, `<Can permission="…">` y `Protected` de Expo Router. Un permiso desconocido o sin cargar es acceso denegado. No escribas `roles.includes('ADMIN')`.
6. **Toda pantalla con datos maneja cuatro estados** (cargando, vacío, error con reintento, con datos) mediante `<EstadoConsulta>`.
7. **Textos en `src/compartido/textos/es.ts`.** Ningún texto visible suelto en un componente.
8. **Colores solo como tokens** definidos en `src/compartido/tema/paletas/`. Ningún color escrito a mano en `ui/`. Un token nuevo va en todas las paletas. Tras editar una paleta o un dibujo de `assets/marca/`, ejecuta `npm run marca`.
9. **Fechas:** se guardan en ISO 8601 UTC y se muestran en hora de Bogotá con `src/compartido/utilidades/fechas.ts`. No uses `toLocaleString` ni `getHours()`.
10. **Errores:** lo que cruza hacia la interfaz es siempre `ErrorApp` con un código.

## Interfaz

- Reutiliza `src/compartido/ui/` (`Pantalla`, `Boton`, `Texto`, `CampoTexto`, `Dialogo`…) antes de crear algo nuevo.
- Áreas táctiles de 44 px o más. No uses `size="sm"` en `Button` (mide 40).
- Todo control lleva `accessibilityRole` y una etiqueta. El color nunca es la única señal.
- Animaciones de 200 a 300 ms con Reanimated 4 (`src/compartido/ui/movimiento.ts`). Las transiciones CSS pasan por `useTransicion`, que respeta "reducir movimiento". No uses Moti.
- Íconos: solo Lucide, desde `src/compartido/ui/iconos.ts`.
- HeroUI Native se importa por componente (`heroui-native/button`), nunca desde `heroui-native`.
- No uses `BottomSheet` ni otro módulo nativo ausente en Expo Go sin acordarlo: obligaría a compilar la app.

## Dependencias y documentación externa

- Expo cambia entre versiones. Consulta `https://docs.expo.dev/versions/v58.0.0/` antes de usar una API; no te fíes de la memoria.
- HeroUI Native: `https://heroui.com/native/llms.txt`. Uniwind: `https://docs.uniwind.dev/llms-full.txt`.
- Paquetes nativos: `npx expo install <paquete>`. Requiere Node 22.13 o superior.
- `ios/` y `android/` se generan; no se editan a mano.

## Antes de dar algo por terminado

```bash
npm run typecheck && npm run lint && npm test
```

- Reglas de negocio, permisos y cambios de estado llevan prueba, escrita antes que el código.
- Pruébalo en la app con los dos usuarios (administrador y cliente).
- Actualiza `docs/PROGRESO.md` y, si aplica, `docs/CONTRATO_API.md` y `docs/ROLES_Y_PERMISOS.md`.
- Commits locales. No hagas push ni publiques sin que lo pidan.
