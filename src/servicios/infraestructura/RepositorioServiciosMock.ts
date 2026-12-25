import { credenciales } from '@/compartido/infraestructura/credenciales';
import { servidor } from '@/servidor-simulado';

import type { FiltrosServicios, RepositorioServicios } from '../dominio/RepositorioServicios';
import type { DatosServicio } from '../dominio/servicio';

const { servicios } = servidor;
const { token } = credenciales;

export class RepositorioServiciosMock implements RepositorioServicios {
  listar = (filtros: FiltrosServicios) => servicios.listar(token(), filtros);
  obtener = (id: string) => servicios.obtener(token(), id);
  crear = (datos: DatosServicio) => servicios.crear(token(), datos);
  actualizar = (id: string, datos: DatosServicio) => servicios.actualizar(token(), id, datos);
  eliminar = (id: string) => servicios.eliminar(token(), id);
}
