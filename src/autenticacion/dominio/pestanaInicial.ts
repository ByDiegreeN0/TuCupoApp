import { tienePermiso, type Permiso, type PermisosConcedidos } from './permisos';

/** Primera pestaña según lo que la persona puede ver, en orden de importancia. */
const DESTINOS = [
  ['dashboard.read', 'panel'],
  ['appointments.own.read', 'inicio'],
  ['services.read', 'servicios'],
] as const satisfies readonly (readonly [Permiso, string])[];

export function pestanaInicial(permisos: PermisosConcedidos) {
  return DESTINOS.find(([permiso]) => tienePermiso(permisos, permiso))?.[1] ?? 'cuenta';
}
