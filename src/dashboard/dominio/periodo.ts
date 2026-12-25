import {
  claveDia,
  combinarDiaHora,
  formatoDiaRelativo,
  formatoMes,
  sumarDias,
  type ClaveDia,
} from '@/compartido/utilidades/fechas';

import type { ConsultaResumen, Periodo, PuntoSerie, TipoPeriodo } from './resumen';

const HORA_INICIAL = 8;
const HORA_FINAL = 17;

export function periodoActual(tipo: TipoPeriodo, ahora: Date): Periodo {
  return { tipo, ancla: claveDia(ahora) };
}

/** Primer día del mes que queda a `meses` de distancia. */
function primerDiaDelMes(dia: ClaveDia, meses = 0): ClaveDia {
  const [anio = 0, mes = 1] = dia.split('-').map(Number);
  return new Date(Date.UTC(anio, mes - 1 + meses, 1)).toISOString().slice(0, 10);
}

function primerDiaDelAnio(dia: ClaveDia, anios = 0): ClaveDia {
  return `${Number(dia.slice(0, 4)) + anios}-01-01`;
}

function limites({ tipo, ancla }: Periodo): [ClaveDia, ClaveDia] {
  if (tipo === 'DIA') return [ancla, sumarDias(ancla, 1)];
  if (tipo === 'MES') return [primerDiaDelMes(ancla), primerDiaDelMes(ancla, 1)];
  return [primerDiaDelAnio(ancla), primerDiaDelAnio(ancla, 1)];
}

const AGRUPACION = { DIA: 'HORA', MES: 'DIA', ANIO: 'MES' } as const;

export function consultaDePeriodo(periodo: Periodo): ConsultaResumen {
  const [desde, hasta] = limites(periodo);
  return {
    desde: combinarDiaHora(desde, '00:00'),
    hasta: combinarDiaHora(hasta, '00:00'),
    agrupacion: AGRUPACION[periodo.tipo],
  };
}

export function moverPeriodo({ tipo, ancla }: Periodo, pasos: 1 | -1): Periodo {
  if (tipo === 'DIA') return { tipo, ancla: sumarDias(ancla, pasos) };
  if (tipo === 'MES') return { tipo, ancla: primerDiaDelMes(ancla, pasos) };
  return { tipo, ancla: primerDiaDelAnio(ancla, pasos) };
}

export function tituloPeriodo({ tipo, ancla }: Periodo, ahora: Date): string {
  if (tipo === 'DIA') return formatoDiaRelativo(ancla, ahora);
  if (tipo === 'ANIO') return ancla.slice(0, 4);
  const mes = formatoMes(ancla);
  return mes.charAt(0).toUpperCase() + mes.slice(1);
}

/** El backend solo envía posiciones con citas; la gráfica necesita también los ceros. */
export function completarSerie(serie: PuntoSerie[], periodo: Periodo): PuntoSerie[] {
  let desde = 1;
  let hasta = 12;
  if (periodo.tipo === 'DIA') {
    const horas = serie.map(({ posicion }) => posicion);
    desde = Math.min(HORA_INICIAL, ...horas);
    hasta = Math.max(HORA_FINAL, ...horas);
  } else if (periodo.tipo === 'MES') {
    const [, siguiente] = limites(periodo);
    hasta = Number(sumarDias(siguiente, -1).slice(8));
  }
  return Array.from({ length: hasta - desde + 1 }, (_, indice) => {
    const posicion = desde + indice;
    return (
      serie.find((punto) => punto.posicion === posicion) ?? {
        posicion,
        completadas: 0,
        pendientes: 0,
        canceladas: 0,
      }
    );
  });
}
