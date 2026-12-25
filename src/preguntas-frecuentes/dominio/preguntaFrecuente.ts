import { coincide } from '@/compartido/utilidades/texto';

export interface PreguntaFrecuente {
  id: string;
  pregunta: string;
  respuesta: string;
}

export interface RepositorioPreguntas {
  listar(): Promise<PreguntaFrecuente[]>;
}

export function filtrarPreguntas(
  preguntas: PreguntaFrecuente[],
  busqueda: string,
): PreguntaFrecuente[] {
  return preguntas.filter(({ pregunta, respuesta }) =>
    coincide(`${pregunta} ${respuesta}`, busqueda),
  );
}
