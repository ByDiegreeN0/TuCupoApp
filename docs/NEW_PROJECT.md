# Empezar un proyecto nuevo

Primero decide qué necesitas:

- **Otro negocio en la misma app.** No se copia nada: se crea en el backend con su código, nombre, lema, logo, colores y horario. La app los toma al entrar.
- **Una app aparte**, con su propio nombre e ícono en las tiendas. Sigue esta guía. Las pantallas no se tocan.

## 1. Copiar la base

Copia la carpeta sin `node_modules/`, `.expo/` ni `.git/`, y dentro ejecuta `npm install`.

## 2. Nombre de la app

| Qué | Dónde |
| --- | --- |
| Nombre y lema del inicio de sesión, antes de conocer el negocio | `src/shared/texts/es.ts`: `auth.appName` y `auth.appTagline` |
| Nombre bajo el ícono, `slug` y `scheme` | `app.json` |
| Identificadores de las tiendas (al publicar) | `app.json`: `ios.bundleIdentifier` y `android.package` |
| Nombre del paquete | `package.json` |

## 3. Colores de arranque

Son los del ícono, la pantalla de arranque y el primer inicio de sesión. Después mandan los del negocio.

1. Copia la paleta que más se parezca, con el nombre de tu app:
   - `src/shared/theme/palettes/red.css` si el fondo es oscuro.
   - `src/shared/theme/palettes/neutral.css` si el fondo es claro.
2. Cambia los colores. Cada uno dice para qué sirve, y siempre se escriben como `#1a2b3c`.
3. Aplícala:

   ```bash
   npm run brand mi-app
   ```

4. Cierra la app y vuelve a abrirla.

Si vuelves a editar la paleta activa, ejecuta `npm run brand` sin nombre.

| Si buscas… | Se llama |
| --- | --- |
| Primary | `--accent`, y su texto `--accent-foreground` |
| Secondary | `--default`, y su texto `--default-foreground` |
| Background | `--background` |
| Card | `--surface`, `--surface-secondary` y `--surface-tertiary` |
| Text / text muted | `--foreground` / `--muted` |
| Success / warning / error | `--success` / `--warning` / `--danger` |

Los tonos suaves y los de botón presionado se calculan solos.

**Que se lea bien.** El comando mide el contraste y avisa si algo no alcanza el mínimo; `npm test` también falla. Con un primario claro, como `#ec4899`, el texto blanco no se lee: usa un `--accent-foreground` oscuro o un tono más intenso.

## 4. Logo e ilustraciones

| Qué | Dónde |
| --- | --- |
| Logo: ícono de la app, pantalla de arranque e inicio de sesión | `assets/brand/logo.svg` |
| Ilustraciones de los servicios de ejemplo | `assets/brand/services/*.svg` |

- Los SVG usan nombres de color, por ejemplo `fill="var(--accent)"`. El logo sigue la paleta de arranque; las ilustraciones, siempre la roja de la barbería de ejemplo. Después de cambiarlos, ejecuta `npm run brand`.
- **Si el logo no está en SVG,** borra `assets/brand/logo.svg` y reemplaza a mano `icon.png`, `splash-icon.png`, `android-icon-foreground.png` y `android-icon-monochrome.png` en `assets/images/`. El comando ya no los tocará.

El ícono y la pantalla de arranque no se ven en Expo Go: aparecen en la app compilada.

## 5. Contenido

| Qué | Dónde |
| --- | --- |
| Negocios de ejemplo: marca, horario y cuentas | `src/mock-server/seeds/businesses.ts` |
| Servicios y preguntas de ejemplo | `src/mock-server/seeds/` |
| Textos de la interfaz | `src/shared/texts/es.ts` |
| Ícono de Servicios | `src/shared/ui/icons.ts` |

Las pruebas `src/flows-*.test.tsx` buscan algunos servicios y clientes de ejemplo por su nombre: ajústalas si los cambias.

## 6. Tipografía y redondeo

En `src/global.css`. Si cambias la fuente, cárgala también en `src/shared/ui/Providers.tsx` y ajusta su nombre en `src/shared/ui/useNavigationOptions.ts` y `src/dashboard/ui/AppointmentsChart.tsx`.

## 7. Comprobar

```bash
npm run typecheck && npm run lint && npm test
```

Después sigue con [CONNECT_BACKEND.md](CONNECT_BACKEND.md).
