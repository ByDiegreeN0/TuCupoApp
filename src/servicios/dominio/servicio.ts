export interface Servicio {
  id: string;
  nombre: string;
  descripcion: string;
  imagen: string | null;
  /** Minutos. */
  duracion: number;
  /** COP. */
  precio: number;
  activo: boolean;
}

export type DatosServicio = Omit<Servicio, 'id'>;

/** Un servicio con citas no se borra: se desactiva para conservar el historial. */
export type ResultadoEliminacion = 'ELIMINADO' | 'DESACTIVADO';
