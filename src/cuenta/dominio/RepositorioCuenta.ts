import type { DatosPerfil, Perfil } from './perfil';

export interface RepositorioCuenta {
  obtener(): Promise<Perfil>;
  actualizar(datos: DatosPerfil): Promise<Perfil>;
}
