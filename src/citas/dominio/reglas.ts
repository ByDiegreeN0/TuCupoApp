import { ErrorApp } from '@/compartido/dominio/errores';
import { claveDia, formatoDiaCorto, formatoHora } from '@/compartido/utilidades/fechas';

import type { AccionCita, Cita } from './cita';
import { buscarCruce, type CitaAgendada, type Intervalo } from './cruces';
import { estaDentroDelHorario, type HorarioAtencion } from './horario';

export { buscarCruce, intervalosSeCruzan } from './cruces';

interface Contexto {
  autor: string;
  ahora: Date;
}

interface Agenda {
  citas: CitaAgendada[];
  horario: HorarioAtencion;
  ahora: Date;
}

/** Lanza el primer motivo por el que la cita no cabe en la agenda. */
export function validarAgenda(candidata: Intervalo & { id?: string }, agenda: Agenda): void {
  if (new Date(candidata.inicio) <= agenda.ahora) throw new ErrorApp('FECHA_PASADA');
  if (!estaDentroDelHorario(candidata.inicio, candidata.duracion, agenda.horario)) {
    throw new ErrorApp('FUERA_DE_HORARIO');
  }
  if (buscarCruce(candidata, agenda.citas)) throw new ErrorApp('CONFLICTO_HORARIO');
}

export function puedeModificarse(cita: Pick<Cita, 'estado'>): boolean {
  return cita.estado === 'PENDIENTE';
}

function exigirPendiente(cita: Cita): void {
  if (!puedeModificarse(cita)) throw new ErrorApp('CITA_NO_PENDIENTE');
}

function registrar(
  cita: Cita,
  cambios: Partial<Cita>,
  accion: AccionCita,
  detalle: string | null,
  { autor, ahora }: Contexto,
): Cita {
  const fecha = ahora.toISOString();
  return {
    ...cita,
    ...cambios,
    actualizada: fecha,
    historial: [...cita.historial, { fecha, accion, autor, detalle }],
  };
}

export function completarCita(cita: Cita, contexto: Contexto): Cita {
  exigirPendiente(cita);
  return registrar(cita, { estado: 'COMPLETADA' }, 'COMPLETADA', null, contexto);
}

export function cancelarCita(cita: Cita, contexto: Contexto & { motivo: string }): Cita {
  exigirPendiente(cita);
  const motivo = contexto.motivo.trim() || null;
  return registrar(
    cita,
    { estado: 'CANCELADA', motivoCancelacion: motivo },
    'CANCELADA',
    motivo,
    contexto,
  );
}

export type CambiosCita = Partial<
  Pick<Cita, 'inicio' | 'descripcion' | 'servicioId' | 'duracion' | 'precio'>
>;

export function editarCita(cita: Cita, cambios: CambiosCita, contexto: Contexto): Cita {
  exigirPendiente(cita);
  const detalles: string[] = [];
  if (cambios.servicioId !== undefined && cambios.servicioId !== cita.servicioId) {
    detalles.push('Nuevo servicio');
  }
  if (cambios.inicio !== undefined && cambios.inicio !== cita.inicio) {
    const dia = formatoDiaCorto(claveDia(cambios.inicio));
    detalles.push(`Nueva fecha: ${dia}, ${formatoHora(cambios.inicio)}`);
  }
  if (cambios.descripcion !== undefined && cambios.descripcion !== cita.descripcion) {
    detalles.push('Nueva descripción');
  }
  if (detalles.length === 0) return cita;
  return registrar(cita, cambios, 'EDITADA', detalles.join('. '), contexto);
}
