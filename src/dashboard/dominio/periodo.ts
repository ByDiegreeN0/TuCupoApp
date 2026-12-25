import {
  aHora,
  claveDia,
  combinarDiaHora,
  formatoDiaLargo,
  formatoDiaRelativo,
  formatoHora,
  formatoMes,
  nombreMesCorto,
  primerDiaDelMes,
  sumarDias,
  type ClaveDia,
} from '@/compartido/utilidades/fechas';

import type { ConsultaResumen, Periodo, PuntoSerie, TipoPeriodo } from './resumen';

const HORA_INICIAL = 8;
const HORA_FINAL = 17;

export function periodoActual(tipo: TipoPeriodo, ahora: Date): Periodo {
  return { tipo, ancla: claveDia(ahora) };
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
  return formatoMes(ancla);
}

export function contieneHoy(periodo: Periodo, ahora: Date): boolean {
  const [desde, hasta] = limites(periodo);
  const hoy = claveDia(ahora);
  return desde <= hoy && hoy < hasta;
}

const dosDigitos = (numero: number) => String(numero).padStart(2, '0');

/** Nombre completo de un punto de la serie: una hora, un día o un mes. */
export function etiquetaPunto(posicion: number, { tipo, ancla }: Periodo): string {
  if (tipo === 'DIA') return formatoHora(combinarDiaHora(ancla, aHora(posicion * 60)));
  if (tipo === 'MES') return formatoDiaLargo(`${ancla.slice(0, 7)}-${dosDigitos(posicion)}`);
  return formatoMes(`${ancla.slice(0, 4)}-${dosDigitos(posicion)}-01`);
}

/** Texto bajo cada barra. En un mes caben cinco: el resto queda vacío. */
export function etiquetaEje(posicion: number, { tipo }: Periodo): string {
  if (tipo === 'DIA') return String(posicion % 12 || 12);
  if (tipo === 'MES') return posicion % 7 === 1 ? String(posicion) : '';
  return nombreMesCorto(posicion - 1);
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
