export interface Cliente {
  id: string;
  nombre: string;
  correo: string;
  telefono: string;
  foto: string | null;
  /** Día "AAAA-MM-DD". */
  fechaNacimiento: string | null;
  /** Notas internas del negocio: el cliente nunca las ve. */
  notas: string;
  fechaRegistro: string;
}

export interface ClienteDetalle extends Cliente {
  /** Citas completadas. */
  totalVisitas: number;
  /** Instante de la última cita completada. */
  ultimaVisita: string | null;
}
