import { tieneAlguno, tienePermiso, type Permiso } from '../dominio/permisos';
import { useSesion } from './useSesion';

/** Única forma de decidir qué se muestra: por permisos, nunca por el nombre del rol. */
export function usePermissions() {
  const permisos = useSesion((sesion) => sesion.permisos);
  return {
    cargando: permisos === null,
    puede: (permiso: Permiso) => tienePermiso(permisos, permiso),
    puedeAlguno: (...lista: Permiso[]) => tieneAlguno(permisos, lista),
  };
}
