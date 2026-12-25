import { credenciales } from '@/compartido/infraestructura/credenciales';
import { servidor } from '@/servidor-simulado';

import type { DatosPerfil } from '../dominio/perfil';
import type { RepositorioCuenta } from '../dominio/RepositorioCuenta';

export class RepositorioCuentaMock implements RepositorioCuenta {
  obtener = () => servidor.cuenta.obtener(credenciales.token());
  actualizar = (datos: DatosPerfil) => servidor.cuenta.actualizar(credenciales.token(), datos);
}
