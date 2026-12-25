export const ESTADOS_CITA = ['PENDIENTE', 'COMPLETADA', 'CANCELADA'] as const;
export type EstadoCita = (typeof ESTADOS_CITA)[number];

export type AccionCita = 'CREADA' | 'EDITADA' | 'COMPLETADA' | 'CANCELADA';

export interface CambioCita {
  fecha: string;
  accion: AccionCita;
  /** Nombre de quien hizo el cambio. */
  autor: string;
  detalle: string | null;
}

export interface Cita {
  id: string;
  clienteId: string;
  servicioId: string;
  /** Instante ISO 8601 en UTC. */
  inicio: string;
  /** Minutos. */
  duracion: number;
  /** COP al momento de reservar: no cambia si luego cambia el precio del servicio. */
  precio: number;
  estado: EstadoCita;
  descripcion: string;
  motivoCancelacion: string | null;
  creada: string;
  actualizada: string;
  historial: CambioCita[];
}

export interface ResumenCliente {
  id: string;
  nombre: string;
  telefono: string;
  foto: string | null;
}

export interface ResumenServicio {
  id: string;
  nombre: string;
  imagen: string | null;
}

/** Lo que devuelve el backend: la cita con los datos mínimos para mostrarla. */
export interface CitaConDetalle extends Cita {
  cliente: ResumenCliente;
  servicio: ResumenServicio;
}
