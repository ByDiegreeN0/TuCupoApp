import { useReducer } from 'react';

import { avanzarReserva, iniciarReserva } from '../dominio/reserva';

/** Estado del asistente para agendar. Puede empezar con un servicio ya elegido. */
export function useReserva(servicioId?: string) {
  return useReducer(avanzarReserva, servicioId, iniciarReserva);
}
