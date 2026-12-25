import type { ClaveDia } from '@/compartido/utilidades/fechas';

/** Pasos para agendar, en orden. */
export const PASOS = ['servicio', 'dia', 'hora', 'descripcion', 'resumen'] as const;
export type Paso = (typeof PASOS)[number];

/** Cita a medio armar. */
export interface Reserva {
  paso: Paso;
  servicioId?: string;
  dia?: ClaveDia;
  inicio?: string;
  descripcion: string;
}

export type AccionReserva =
  | { tipo: 'SERVICIO'; servicioId: string }
  | { tipo: 'DIA'; dia: ClaveDia }
  | { tipo: 'HORA'; inicio: string }
  | { tipo: 'DESCRIPCION'; descripcion: string }
  | { tipo: 'ATRAS' }
  /** Alguien reservó la hora mientras se confirmaba. */
  | { tipo: 'HORA_OCUPADA' };

export function iniciarReserva(servicioId?: string): Reserva {
  return { paso: servicioId ? 'dia' : 'servicio', servicioId, descripcion: '' };
}

export function avanzarReserva(reserva: Reserva, accion: AccionReserva): Reserva {
  switch (accion.tipo) {
    case 'SERVICIO': {
      const { servicioId } = accion;
      // Otro servicio puede durar distinto: la hora elegida quizá ya no cabe.
      const inicio = servicioId === reserva.servicioId ? reserva.inicio : undefined;
      return { ...reserva, paso: 'dia', servicioId, inicio };
    }
    case 'DIA': {
      const inicio = accion.dia === reserva.dia ? reserva.inicio : undefined;
      return { ...reserva, paso: 'hora', dia: accion.dia, inicio };
    }
    case 'HORA':
      return { ...reserva, paso: 'descripcion', inicio: accion.inicio };
    case 'DESCRIPCION':
      return { ...reserva, paso: 'resumen', descripcion: accion.descripcion.trim() };
    case 'ATRAS':
      return { ...reserva, paso: PASOS[PASOS.indexOf(reserva.paso) - 1] ?? reserva.paso };
    case 'HORA_OCUPADA':
      return { ...reserva, paso: 'hora', inicio: undefined };
  }
}
