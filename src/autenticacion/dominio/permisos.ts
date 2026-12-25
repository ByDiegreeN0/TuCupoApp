/** Catálogo de permisos que la app entiende. Cualquier otro valor se ignora. */
export const PERMISOS = [
  'dashboard.read',
  'clients.read',
  'services.read',
  'services.write',
  'appointments.read',
  'appointments.write',
  'appointments.own.read',
  'appointments.own.create',
  'appointments.own.cancel',
  'account.read',
  'account.write',
  'faq.read',
] as const;

export type Permiso = (typeof PERMISOS)[number];

/** null o undefined significa "todavía no cargan" y equivale a no tener permiso. */
export type PermisosConcedidos = readonly string[] | null | undefined;

function esConocido(valor: unknown): valor is Permiso {
  return (PERMISOS as readonly unknown[]).includes(valor);
}

export function tienePermiso(concedidos: PermisosConcedidos, permiso: string): boolean {
  return esConocido(permiso) && (concedidos?.includes(permiso) ?? false);
}

export function tieneAlguno(concedidos: PermisosConcedidos, permisos: readonly string[]): boolean {
  return permisos.some((permiso) => tienePermiso(concedidos, permiso));
}

/** Limpia lo que llega del backend antes de guardarlo en la sesión. */
export function normalizarPermisos(respuesta: unknown): Permiso[] {
  if (!Array.isArray(respuesta)) return [];
  return [...new Set(respuesta.filter(esConocido))];
}
