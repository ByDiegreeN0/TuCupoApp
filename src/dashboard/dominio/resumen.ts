import type { ClaveDia } from '@/compartido/utilidades/fechas';

export type Agrupacion = 'HORA' | 'DIA' | 'MES';

export interface ConteoPorEstado {
  completadas: number;
  pendientes: number;
  canceladas: number;
}

export interface Totales extends ConteoPorEstado {
  /** Todas las citas del periodo, en cualquier estado. */
  agendadas: number;
}

export interface PuntoSerie extends ConteoPorEstado {
  /** Hora (0-23), día del mes (1-31) o mes (1-12), según la agrupación. */
  posicion: number;
}

export interface ResumenCitas {
  totales: Totales;
  serie: PuntoSerie[];
}

export interface ConsultaResumen {
  desde: string;
  hasta: string;
  agrupacion: Agrupacion;
}

export interface RepositorioDashboard {
  obtener(consulta: ConsultaResumen): Promise<ResumenCitas>;
}

export type TipoPeriodo = 'DIA' | 'MES' | 'ANIO';

export interface Periodo {
  tipo: TipoPeriodo;
  /** Cualquier día que caiga dentro del periodo. */
  ancla: ClaveDia;
}
