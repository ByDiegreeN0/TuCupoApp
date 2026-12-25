import { combinarDiaHora } from '@/compartido/utilidades/fechas';

import { completarSerie, consultaDePeriodo, moverPeriodo, tituloPeriodo } from './periodo';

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
    const horas = completarSerie([{ ...punto, posicion: 19 }], { tipo: 'DIA', ancla: '2027-02-10' });
    expect(horas[0]?.posicion).toBe(8);
    expect(horas.at(-1)?.posicion).toBe(19);
  });
});
