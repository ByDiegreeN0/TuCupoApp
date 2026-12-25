# Arquitectura

## Idea central

Usamos **Screaming Architecture**: al abrir `src/` se entiende de qué trata el negocio (citas, clientes, servicios) antes que con qué está hecho (Expo, React).

## Árbol de carpetas

```text
src/
├── app/                     Rutas de Expo Router. Sin lógica.
├── citas/                   Agenda: reglas, reserva, detalle, edición
├── clientes/                Consulta de clientes (solo lectura)
├── servicios/               Catálogo y su administración
├── dashboard/               Totales y gráfica por periodo
├── autenticacion/           Sesión, permisos, inicio de sesión y registro
├── cuenta/                  Datos de quien usa la app
├── preguntas-frecuentes/    Acordeón con buscador
├── compartido/              Solo lo que usan varios módulos
│   ├── configuracion/       Nombre del negocio y horario
│   ├── dominio/             Errores, paginación, puerto de imágenes
│   ├── infraestructura/     Fuente de datos, cliente HTTP, TanStack Query
│   ├── tema/                Paletas de color, y si la activa es clara u oscura
│   ├── textos/              Todos los textos de la interfaz
│   ├── ui/                  Componentes base
│   ├── utilidades/          Fechas, moneda, texto
│   └── pruebas/             Apoyo para Jest
├── servidor-simulado/       Backend de mentira. Con el real deja de ejecutarse.
└── global.css               Paleta activa, tipografía y redondeo

assets/marca/                Logo e ilustraciones en SVG, con nombres de color en vez de valores
assets/images/               Los PNG que usa la app. Los genera `npm run marca`.
herramientas/marca.js        El comando que cambia de paleta
```

## Capas de un módulo

| Carpeta | Contiene | Puede usar |
| --- | --- | --- |
| `dominio/` | Tipos, reglas e interfaces de repositorio. TypeScript puro, sin React. | `compartido/dominio`, `compartido/utilidades` |
| `aplicacion/` | Hooks y casos de uso (TanStack Query, Zustand) | `dominio`, y de `infraestructura` solo la instancia del repositorio |
| `infraestructura/` | Implementaciones: mock hoy, HTTP mañana | `dominio`, `compartido/infraestructura`, `servidor-simulado` |
| `ui/` | Pantallas y componentes | `aplicacion`, `dominio`, `compartido/ui` |

```text
Pantalla (ui) ──▶ hook (aplicacion) ──▶ interfaz de repositorio (dominio)
                                               ▲
                         RepositorioXMock ─────┤  la elige infraestructura/repositorio.ts
                         RepositorioXHttp ─────┘  según EXPO_PUBLIC_DATA_SOURCE
```

## Reglas de dependencia

1. `ui → aplicacion → dominio ← infraestructura`. El dominio no conoce a nadie.
2. Entre módulos solo se importa desde `@/<modulo>` (su `index.ts`), nunca una ruta interior.
3. `compartido` no importa módulos de negocio. Si algo lo usa un solo módulo, vive en ese módulo.
4. `src/app` importa solo desde los `index.ts`.
5. `servidor-simulado` reutiliza únicamente el `dominio/` de los módulos, porque hace el papel del backend.

`npm run lint` falla si se rompe cualquiera de ellas (`eslint.config.js`).

**Excepción documentada:** `autenticacion/infraestructura/desarrollo.ts` y `compartido/infraestructura/servicioImagenes.ts` hablan con el servidor simulado, igual que los repositorios mock.

## Rutas y permisos

Las rutas se declaran una sola vez y se protegen con `Protected`. Las pestañas también, así que cada persona ve solo las suyas. El detalle está en [ROLES_Y_PERMISOS.md](ROLES_Y_PERMISOS.md).

## Estado

| Qué | Dónde vive |
| --- | --- |
| Datos del servidor | TanStack Query |
| Sesión, usuario y permisos | Zustand (`autenticacion/aplicacion/sesion.ts`) |
| Token | `expo-secure-store` |
| Formularios | React Hook Form + Zod |
| Estado de una pantalla | `useState` o `useReducer` |

## Crear un módulo nuevo

Ejemplo: `promociones`.

1. Crea `src/promociones/` con `dominio/`, `aplicacion/`, `infraestructura/` y `ui/`.
2. En `dominio/`, define los tipos y la interfaz `RepositorioPromociones`. Si hay reglas, escribe primero su prueba.
3. En `servidor-simulado/servidor.ts`, agrega sus operaciones: exige el permiso con `autorizar(token, 'promotions.read')`.
4. En `infraestructura/`, crea `RepositorioPromocionesMock.ts` y `repositorio.ts` con `elegirFuente`.
5. En `aplicacion/`, crea los hooks con `useQuery` o `useMutation`.
6. En `ui/`, crea la pantalla con `<Pantalla>` y `<EstadoConsulta>`. Los textos van en `compartido/textos/es.ts`.
7. Exporta en `src/promociones/index.ts` solo lo que otros necesitan.
8. Agrega la ruta en `src/app/` y protégela con el permiso.
9. Agrega el permiso al catálogo (`autenticacion/dominio/permisos.ts`) y a los roles (`servidor-simulado/roles.ts`).
10. Agrega el nombre del módulo a `MODULOS` en `eslint.config.js`.
11. Actualiza `CONTRATO_API.md`, `MODELOS.md` y `ROLES_Y_PERMISOS.md`.
