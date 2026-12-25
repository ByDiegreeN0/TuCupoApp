const PASOS = [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000];
const MAXIMO_TRAMOS = 4;

/** Divide el eje de la gráfica en pasos redondos y enteros: no existe media cita. */
export function escala(maximo: number): { paso: number; tramos: number } {
  const paso =
    PASOS.find((candidato) => maximo / candidato <= MAXIMO_TRAMOS) ??
    Math.ceil(maximo / MAXIMO_TRAMOS);
  return { paso, tramos: Math.max(1, Math.ceil(maximo / paso)) };
}
