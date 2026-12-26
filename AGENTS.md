# Reglas del proyecto

App de citas en Expo SDK 58 + TypeScript. Datos simulados hoy, backend después. Lee `docs/ARCHITECTURE.md` antes de crear archivos y `docs/PROGRESS.md` antes de decidir algo.

## Idioma

Todo el desarrollo va en **inglés**: carpetas, archivos, nombres, comentarios, pruebas, códigos y API. Solo está en **español** lo que lee quien usa la app (los valores de `src/shared/texts/es.ts`, los datos de ejemplo, y las fechas ya formateadas) y estos documentos.

## Reglas que no se negocian

1. **Screaming Architecture.** Las carpetas de `src/` son módulos del negocio (`appointments`, `clients`, `services`…). Dentro de cada uno: `domain/`, `application/`, `infrastructure/`, `ui/`.
2. **`src/app/` solo tiene rutas.** Cada archivo reexporta una pantalla o declara un navegador. Nada de lógica.
3. **Un módulo usa de otro solo lo que exporta su `index.ts`.** ESLint lo vigila.
4. **Las pantallas nunca leen datos directamente.** Siempre pantalla → hook (`application/`) → interfaz de repositorio (`domain/`) → implementación (`infrastructure/`).
5. **La interfaz decide por permisos, nunca por rol.** Usa `usePermissions()`, `<Can permission="…">` y `Protected` de Expo Router. Un permiso desconocido o sin cargar es acceso denegado. No escribas `roles.includes('ADMIN')`.
6. **Toda pantalla con datos maneja cuatro estados** (cargando, vacío, error con reintento, con datos) mediante `<QueryState>`.
7. **Textos en `src/shared/texts/es.ts`.** Ningún texto visible suelto en un componente.
8. **Colores solo como tokens** definidos en `src/shared/theme/palettes/`. Ningún color escrito a mano en `ui/`. Un token nuevo va en todas las paletas. Tras editar una paleta o un dibujo de `assets/brand/`, ejecuta `npm run brand`.
9. **Fechas:** se guardan en ISO 8601 UTC y se muestran en hora de Bogotá con `src/shared/utils/dates.ts`. No uses `toLocaleString` ni `getHours()`.
10. **Errores:** lo que cruza hacia la interfaz es siempre `AppError` con un código.

## Interfaz

- Reutiliza `src/shared/ui/` (`Screen`, `AppButton`, `AppText`, `FormTextField`, `AppDialog`…) antes de crear algo nuevo.
- Áreas táctiles de 44 px o más. No uses `size="sm"` en `Button` (mide 40).
- Todo control lleva `accessibilityRole` y una etiqueta. El color nunca es la única señal.
- Animaciones de 200 a 300 ms con Reanimated 4 (`src/shared/ui/motion.ts`). Las transiciones CSS pasan por `useCssTransition`, que respeta "reducir movimiento". No uses Moti.
- Íconos: solo Lucide, desde `src/shared/ui/icons.ts`.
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
- Actualiza `docs/PROGRESS.md` y, si aplica, `docs/API_CONTRACT.md` y `docs/ROLES_AND_PERMISSIONS.md`.
- Commits locales. No hagas push ni publiques sin que lo pidan.
