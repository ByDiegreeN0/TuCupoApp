import type { EstadoCita } from './cita';

export interface Intervalo {
  inicio: string;
  /** Minutos. */
  duracion: number;
}

export interface CitaAgendada extends Intervalo {
  id: string;
  estado: EstadoCita;
}

/** Tocarse en un extremo (una termina cuando empieza la otra) no es cruzarse. */
export function intervalosSeCruzan(a: Intervalo, b: Intervalo): boolean {
  const inicioA = new Date(a.inicio).getTime();
  const inicioB = new Date(b.inicio).getTime();
  return inicioA < inicioB + b.duracion * 60_000 && inicioB < inicioA + a.duracion * 60_000;
}

export function buscarCruce<T extends CitaAgendada>(
  candidata: Intervalo & { id?: string },
  citas: T[],
): T | undefined {
  return citas.find(
    (cita) =>
      cita.estado !== 'CANCELADA' &&
      cita.id !== candidata.id &&
      intervalosSeCruzan(candidata, cita),
  );
}
