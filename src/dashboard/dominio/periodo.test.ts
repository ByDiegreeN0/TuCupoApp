import { combinarDiaHora } from '@/compartido/utilidades/fechas';

import {
  completarSerie,
  consultaDePeriodo,
  contieneHoy,
  etiquetaEje,
  etiquetaPunto,
  moverPeriodo,
  tituloPeriodo,
} from './periodo';

const inicioDe = (dia: string) => combinarDiaHora(dia, '00:00');

describe('consultaDePeriodo', () => {
  it('un día va de medianoche a medianoche, por horas', () => {
    expect(consultaDePeriodo({ tipo: 'DIA', ancla: '2026-12-25' })).toEqual({
      desde: inicioDe('2026-12-25'),
      hasta: inicioDe('2026-12-26'),
      agrupacion: 'HORA',
    });
  });

  it('un mes va del día 1 al 1 del mes siguiente, por días', () => {
    expect(consultaDePeriodo({ tipo: 'MES', ancla: '2026-12-25' })).toEqual({
      desde: inicioDe('2026-12-01'),
      hasta: inicioDe('2027-01-01'),
      agrupacion: 'DIA',
    });
  });

  it('un año va de enero a enero, por meses', () => {
    expect(consultaDePeriodo({ tipo: 'ANIO', ancla: '2026-12-25' })).toEqual({
      desde: inicioDe('2026-01-01'),
      hasta: inicioDe('2027-01-01'),
      agrupacion: 'MES',
    });
  });
});

describe('moverPeriodo', () => {
  it('no se salta febrero al avanzar desde el 31 de enero', () => {
    expect(moverPeriodo({ tipo: 'MES', ancla: '2027-01-31' }, 1).ancla).toBe('2027-02-01');
  });

  it('retrocede de enero a diciembre', () => {
    expect(moverPeriodo({ tipo: 'MES', ancla: '2027-01-15' }, -1).ancla).toBe('2026-12-01');
  });

  it('mueve días y años', () => {
    expect(moverPeriodo({ tipo: 'DIA', ancla: '2026-12-31' }, 1).ancla).toBe('2027-01-01');
    expect(moverPeriodo({ tipo: 'ANIO', ancla: '2026-05-10' }, -1).ancla).toBe('2025-01-01');
  });
});

it('titula cada periodo', () => {
  const ahora = new Date('2026-12-25T15:00:00.000Z');
  expect(tituloPeriodo({ tipo: 'DIA', ancla: '2026-12-25' }, ahora)).toBe('Hoy');
  expect(tituloPeriodo({ tipo: 'MES', ancla: '2026-12-25' }, ahora)).toBe('Diciembre de 2026');
  expect(tituloPeriodo({ tipo: 'ANIO', ancla: '2026-12-25' }, ahora)).toBe('2026');
});

it('sabe si el periodo incluye el día de hoy', () => {
  const ahora = new Date('2026-12-25T15:00:00.000Z');
  expect(contieneHoy({ tipo: 'DIA', ancla: '2026-12-25' }, ahora)).toBe(true);
  expect(contieneHoy({ tipo: 'DIA', ancla: '2026-12-24' }, ahora)).toBe(false);
  expect(contieneHoy({ tipo: 'MES', ancla: '2026-12-01' }, ahora)).toBe(true);
  expect(contieneHoy({ tipo: 'MES', ancla: '2027-01-01' }, ahora)).toBe(false);
  expect(contieneHoy({ tipo: 'ANIO', ancla: '2026-01-01' }, ahora)).toBe(true);
});

it('nombra completo cada punto de la gráfica', () => {
  expect(etiquetaPunto(14, { tipo: 'DIA', ancla: '2026-12-25' })).toBe('2:00 p. m.');
  expect(etiquetaPunto(5, { tipo: 'MES', ancla: '2026-12-25' })).toBe('Sábado 5 de diciembre');
  expect(etiquetaPunto(3, { tipo: 'ANIO', ancla: '2026-12-25' })).toBe('Marzo de 2026');
});

describe('etiquetaEje', () => {
  const eje = (tipo: 'DIA' | 'MES' | 'ANIO', cantidad: number, desde = 1) =>
    Array.from({ length: cantidad }, (_, indice) =>
      etiquetaEje(desde + indice, { tipo, ancla: '2026-12-25' }),
    );

  it('en un mes marca un día por semana para que no se encimen', () => {
    expect(eje('MES', 31).filter(Boolean)).toEqual(['1', '8', '15', '22', '29']);
  });

  it('en un día usa horas de doce, y en un año el mes corto', () => {
    expect(eje('DIA', 6, 8)).toEqual(['8', '9', '10', '11', '12', '1']);
    expect(eje('ANIO', 3)).toEqual(['ene', 'feb', 'mar']);
  });
});

describe('completarSerie', () => {
  const punto = { posicion: 3, completadas: 2, pendientes: 0, canceladas: 1 };

  it('rellena con ceros los días y meses sin citas', () => {
    const mes = completarSerie([punto], { tipo: 'MES', ancla: '2027-02-10' });
    expect(mes).toHaveLength(28);
    expect(mes[2]).toEqual(punto);
    expect(mes[0]).toEqual({ posicion: 1, completadas: 0, pendientes: 0, canceladas: 0 });
    expect(completarSerie([], { tipo: 'ANIO', ancla: '2027-02-10' })).toHaveLength(12);
  });

  it('en un día va de la primera a la última hora con citas, como mínimo de 8 a 17', () => {
    const horas = completarSerie([{ ...punto, posicion: 19 }], {
      tipo: 'DIA',
      ancla: '2027-02-10',
    });
    expect(horas[0]?.posicion).toBe(8);
    expect(horas.at(-1)?.posicion).toBe(19);
  });
});
