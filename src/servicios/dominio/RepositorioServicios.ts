import type { DatosServicio, ResultadoEliminacion, Servicio } from './servicio';

export interface FiltrosServicios {
  incluirInactivos?: boolean;
}

export interface RepositorioServicios {
  listar(filtros: FiltrosServicios): Promise<Servicio[]>;
  obtener(id: string): Promise<Servicio>;
  crear(datos: DatosServicio): Promise<Servicio>;
  actualizar(id: string, datos: DatosServicio): Promise<Servicio>;
  eliminar(id: string): Promise<{ resultado: ResultadoEliminacion }>;
}
