import type { RespuestaPermisos } from './sesion';

export interface PermissionsService {
  /** Usuario, roles y permisos vigentes de quien tiene la sesión abierta. */
  obtener(): Promise<RespuestaPermisos>;
}
