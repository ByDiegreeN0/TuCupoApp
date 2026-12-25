import type { Pagina } from '@/compartido/dominio/pagina';
import type { ClaveDia } from '@/compartido/utilidades/fechas';

import type { CitaConDetalle, EstadoCita } from './cita';
import type { HorarioAtencion } from './horario';

export interface FiltrosCitas {
  clienteId?: string;
  estado?: EstadoCita;
  /** Instantes ISO: desde (incluido) y hasta (excluido), comparados con el inicio. */
  desde?: string;
  hasta?: string;
  /** PROXIMAS: pendientes que no han terminado. HISTORICO: todas las demás. */
  vista?: 'PROXIMAS' | 'HISTORICO';
  orden?: 'asc' | 'desc';
  pagina?: number;
}

export interface NuevaCita {
  servicioId: string;
  inicio: string;
  descripcion: string;
}

export interface ConsultaDisponibilidad {
  dia: ClaveDia;
  servicioId: string;
  /** Al editar, la cita no bloquea su propia hora. */
  excluirCitaId?: string;
}

export interface RepositorioCitas {
  listar(filtros: FiltrosCitas): Promise<Pagina<CitaConDetalle>>;
  obtener(id: string): Promise<CitaConDetalle>;
  crear(datos: NuevaCita): Promise<CitaConDetalle>;
  editar(id: string, cambios: Partial<NuevaCita>): Promise<CitaConDetalle>;
  completar(id: string): Promise<CitaConDetalle>;
  cancelar(id: string, motivo: string): Promise<CitaConDetalle>;
  horario(): Promise<HorarioAtencion>;
  /** Horas de inicio libres, como instantes ISO. */
  disponibilidad(consulta: ConsultaDisponibilidad): Promise<string[]>;
}
