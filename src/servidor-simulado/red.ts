import { ErrorApp } from '@/compartido/dominio/errores';

export interface AjustesRed {
  /** Milisegundos [mínimo, máximo]. */
  latencia: [number, number];
  /** Si es true, todas las peticiones fallan. Se controla desde el panel de desarrollo. */
  fallar: boolean;
  /** Probabilidad (0 a 1) de que una petición falle sola. */
  tasaError: number;
}

/** Ejecuta una operación del servidor como si viajara por la red. */
export async function responder<T>(red: AjustesRed, operacion: () => T): Promise<T> {
  const [minimo, maximo] = red.latencia;
  const espera = minimo + Math.random() * (maximo - minimo);
  if (espera > 0) await new Promise((resolver) => setTimeout(resolver, espera));
  if (red.fallar || Math.random() < red.tasaError) throw new ErrorApp('RED');

  const resultado = operacion();
  // Igual que un JSON real: la app recibe una copia, nunca el dato guardado.
  return resultado === undefined ? resultado : (JSON.parse(JSON.stringify(resultado)) as T);
}
