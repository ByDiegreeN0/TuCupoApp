# Empezar un proyecto nuevo

Esta app es una base: cada negocio parte de una copia y cambia su marca y su contenido. Las pantallas no se tocan.

## 1. Copiar la base

Copia la carpeta sin `node_modules/`, `.expo/` ni `.git/`, y dentro ejecuta `npm install`.

## 2. Nombre del negocio

| Qué | Dónde |
| --- | --- |
| Nombre, lema, horario y días para reservar | `src/compartido/configuracion/negocio.ts` |
| Nombre bajo el ícono, `slug` y `scheme` | `app.json` |
| Identificadores de las tiendas (al publicar) | `app.json`: `ios.bundleIdentifier` y `android.package` |
| Nombre del paquete | `package.json` |

## 3. Colores

1. Copia la paleta que más se parezca, con el nombre del negocio:
   - `src/compartido/tema/paletas/rojo.css` si el fondo es oscuro.
   - `src/compartido/tema/paletas/rosado-claro.css` si el fondo es claro.
2. Cambia los colores. Cada uno dice para qué sirve, y siempre se escriben como `#1a2b3c`.
3. Aplícala:

   ```bash
   npm run marca mi-negocio
   ```

4. Cierra la app y vuelve a abrirla.

Si vuelves a editar la paleta activa, ejecuta `npm run marca` sin nombre.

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

## 4. Logo, ilustraciones y adorno

| Qué | Dónde |
| --- | --- |
| Logo: ícono de la app, pantalla de arranque e inicio de sesión | `assets/marca/logo.svg` |
| Ilustraciones de los servicios de ejemplo | `assets/marca/servicios/*.svg` |
| Franjas de la próxima cita y de la confirmación | `src/compartido/ui/Franjas.tsx` |

- Los SVG usan nombres de color, por ejemplo `fill="var(--accent)"`. Así siguen la paleta. Después de cambiarlos, ejecuta `npm run marca`.
- **Si el logo no está en SVG,** borra `assets/marca/logo.svg` y reemplaza a mano `icon.png`, `splash-icon.png`, `android-icon-foreground.png` y `android-icon-monochrome.png` en `assets/images/`. El comando ya no los tocará.
- **Si el negocio no es una barbería,** dibuja otro adorno en `Franjas.tsx` o haz que devuelva `null`.

El ícono y la pantalla de arranque no se ven en Expo Go: aparecen en la app compilada.

## 5. Contenido

| Qué | Dónde |
| --- | --- |
| Servicios y preguntas de ejemplo | `src/servidor-simulado/semillas/` |
| Textos, como "¿Qué te vas a hacer?" | `src/compartido/textos/es.ts` |
| Ícono de Servicios (tijeras) | `src/compartido/ui/iconos.ts` |

Las pruebas `src/flujos-*.test.tsx` buscan algunos servicios y clientes de ejemplo por su nombre: ajústalas si los cambias.

## 6. Tipografía y redondeo

En `src/global.css`. Si cambias la fuente, cárgala también en `src/compartido/ui/Proveedores.tsx` y ajusta su nombre en `src/compartido/ui/useOpcionesNavegacion.ts` y `src/dashboard/ui/GraficaCitas.tsx`.

## 7. Comprobar

```bash
npm run typecheck && npm run lint && npm test
```

Después sigue con [CONECTAR_BACKEND.md](CONECTAR_BACKEND.md).
