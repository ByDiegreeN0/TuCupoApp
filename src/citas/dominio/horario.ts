import {
  aHora,
  aMinutos,
  claveDia,
  combinarDiaHora,
  diaSemana,
  minutosDelDia,
  type ClaveDia,
} from '@/compartido/utilidades/fechas';

import { buscarCruce, type CitaAgendada } from './cruces';

export interface HorarioAtencion {
  /** Días que abre el negocio: 0 = domingo … 6 = sábado. */
  dias: number[];
  /** "HH:mm" en hora local. */
  apertura: string;
  cierre: string;
  /** Cada cuántos minutos se ofrece una hora de inicio. */
  intervaloMinutos: number;
}

export function abreEseDia(dia: ClaveDia, horario: HorarioAtencion): boolean {
  return horario.dias.includes(diaSemana(dia));
}

export function estaDentroDelHorario(
  inicio: string,
  duracion: number,
  horario: HorarioAtencion,
): boolean {
  const desde = minutosDelDia(inicio);
  return (
    abreEseDia(claveDia(inicio), horario) &&
    desde >= aMinutos(horario.apertura) &&
    desde + duracion <= aMinutos(horario.cierre)
  );
}

interface ConsultaHoras {
  dia: ClaveDia;
  duracion: number;
  horario: HorarioAtencion;
  citas: CitaAgendada[];
  ahora: Date;
  /** Cita que se está editando: no debe bloquear su propia hora. */
  excluirId?: string;
}

export function horasDisponibles(consulta: ConsultaHoras): string[] {
  const { dia, duracion, horario, citas, ahora, excluirId } = consulta;
  if (!abreEseDia(dia, horario)) return [];

  const horas: string[] = [];
  const ultimoInicio = aMinutos(horario.cierre) - duracion;
  for (
    let minuto = aMinutos(horario.apertura);
    minuto <= ultimoInicio;
    minuto += horario.intervaloMinutos
  ) {
    const inicio = combinarDiaHora(dia, aHora(minuto));
    const yaPaso = new Date(inicio) <= ahora;
    if (!yaPaso && !buscarCruce({ id: excluirId, inicio, duracion }, citas)) horas.push(inicio);
  }
  return horas;
}
