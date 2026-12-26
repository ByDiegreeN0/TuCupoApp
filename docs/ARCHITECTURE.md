# Arquitectura

## Idea central

Usamos **Screaming Architecture**: al abrir `src/` se entiende de qué trata el negocio (citas, clientes, servicios) antes que con qué está hecho (Expo, React).

## Idioma

El código está en **inglés**: carpetas, archivos, nombres, comentarios, pruebas y contrato de la API. Lo que lee quien usa la app está en **español**, en `src/shared/texts/es.ts` (las claves van en inglés). Estos documentos también están en español.

## Árbol de carpetas

```text
src/
├── app/                 Rutas de Expo Router. Sin lógica.
├── appointments/        Citas: reglas, reserva, detalle, edición
├── clients/             Consulta de clientes (solo lectura)
├── services/            Catálogo y su administración
├── dashboard/           Totales y gráfica por periodo
├── auth/                Sesión, permisos, inicio de sesión y registro
├── account/             Datos de quien usa la app
├── faq/                 Preguntas frecuentes, con buscador
├── shared/              Solo lo que usan varios módulos
│   ├── config/          Nombre del negocio y horario
│   ├── domain/          Errores, paginación, puerto de imágenes
│   ├── infrastructure/  Fuente de datos, cliente HTTP, TanStack Query
│   ├── navigation/      Rutas con parámetros
│   ├── theme/           Paletas de color, y si la activa es clara u oscura
│   ├── texts/           Todos los textos de la interfaz, en español
│   ├── ui/              Componentes base
│   ├── utils/           Fechas, moneda, texto
│   └── testing/         Apoyo para Jest
├── mock-server/         Backend de mentira. Con el real deja de ejecutarse.
└── global.css           Paleta activa, tipografía y redondeo

assets/brand/            Logo e ilustraciones en SVG, con nombres de color en vez de valores
assets/images/           Los PNG que usa la app. Los genera `npm run brand`.
tools/brand.js           El comando que cambia de paleta
```

## Capas de un módulo

| Carpeta | Contiene | Puede usar |
| --- | --- | --- |
| `domain/` | Tipos, reglas e interfaces de repositorio. TypeScript puro, sin React. | `shared/domain`, `shared/utils` |
| `application/` | Hooks y casos de uso (TanStack Query, Zustand) | `domain`, y de `infrastructure` solo la instancia del repositorio |
| `infrastructure/` | Implementaciones: mock hoy, HTTP mañana | `domain`, `shared/infrastructure`, `mock-server` |
| `ui/` | Pantallas y componentes | `application`, `domain`, `shared/ui` |

```text
Pantalla (ui) ──▶ hook (application) ──▶ interfaz de repositorio (domain)
                                                ▲
                          XRepositoryMock ──────┤  la elige infrastructure/repository.ts
                          XRepositoryHttp ──────┘  según EXPO_PUBLIC_DATA_SOURCE
```

## Reglas de dependencia

1. `ui → application → domain ← infrastructure`. El dominio no conoce a nadie.
2. Entre módulos solo se importa desde `@/<module>` (su `index.ts`), nunca una ruta interior.
3. `shared` no importa módulos de negocio. Si algo lo usa un solo módulo, vive en ese módulo.
4. `src/app` importa solo desde los `index.ts`.
5. `mock-server` reutiliza únicamente el `domain/` de los módulos, porque hace el papel del backend.

`npm run lint` falla si se rompe cualquiera de ellas (`eslint.config.js`).

**Excepción documentada:** `auth/infrastructure/devTools.ts` y `shared/infrastructure/imageService.ts` hablan con el servidor simulado, igual que los repositorios mock.

## Rutas y permisos

Las rutas se declaran una sola vez y se protegen con `Protected`. Las pestañas también, así que cada persona ve solo las suyas. El detalle está en [ROLES_AND_PERMISSIONS.md](ROLES_AND_PERMISSIONS.md).

## Estado

| Qué | Dónde vive |
| --- | --- |
| Datos del servidor | TanStack Query |
| Sesión, usuario y permisos | Zustand (`auth/application/session.ts`) |
| Token | `expo-secure-store` |
| Formularios | React Hook Form + Zod |
| Estado de una pantalla | `useState` o `useReducer` |

## Crear un módulo nuevo

Ejemplo: `promotions`.

1. Crea `src/promotions/` con `domain/`, `application/`, `infrastructure/` y `ui/`.
2. En `domain/`, define los tipos y la interfaz `PromotionRepository`. Si hay reglas, escribe primero su prueba.
3. En `mock-server/server.ts`, agrega sus operaciones: exige el permiso con `authorize(token, 'promotions.read')`.
4. En `infrastructure/`, crea `PromotionRepositoryMock.ts` y `repository.ts` con `chooseSource`.
5. En `application/`, crea los hooks con `useQuery` o `useMutation`.
6. En `ui/`, crea la pantalla con `<Screen>` y `<QueryState>`. Los textos van en `shared/texts/es.ts`.
7. Exporta en `src/promotions/index.ts` solo lo que otros necesitan.
8. Agrega la ruta en `src/app/` y protégela con el permiso.
9. Agrega el permiso al catálogo (`auth/domain/permissions.ts`) y a los roles (`mock-server/roles.ts`).
10. Agrega el nombre del módulo a `MODULES` en `eslint.config.js`.
11. Actualiza `API_CONTRACT.md`, `MODELS.md` y `ROLES_AND_PERMISSIONS.md`.
