/** Datos del negocio. Cambiar de marca empieza aquí y sigue en src/global.css. */
export const NEGOCIO = {
  nombre: 'Barbería Central',
  lema: 'Tu corte, a la hora que elijas',
  /** Horario de atención por defecto. Días: 0 = domingo … 6 = sábado. */
  horario: {
    dias: [1, 2, 3, 4, 5, 6],
    apertura: '08:00',
    cierre: '18:00',
    intervaloMinutos: 30,
  },
  /** Hasta cuántos días en el futuro se puede reservar. */
  diasMaximosReserva: 90,
};
