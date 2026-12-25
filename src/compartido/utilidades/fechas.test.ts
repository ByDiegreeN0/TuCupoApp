import {
  claveDia,
  combinarDiaHora,
  diaSemana,
  formatoDiaCorto,
  formatoDiaLargo,
  formatoDiaRelativo,
  formatoDuracion,
  formatoFecha,
  formatoHora,
  formatoMes,
  minutosDelDia,
  sumarDias,
  sumarMinutos,
} from './fechas';

describe('zona horaria de Bogotá', () => {
  it('asigna a la víspera una hora UTC de madrugada', () => {
    // 03:00 UTC del 26 son las 22:00 del 25 en Bogotá.
    expect(claveDia('2026-12-26T03:00:00.000Z')).toBe('2026-12-25');
  });

  it('convierte día y hora locales a ISO en UTC', () => {
    expect(combinarDiaHora('2026-12-25', '15:30')).toBe('2026-12-25T20:30:00.000Z');
  });

  it('cuenta los minutos desde la medianoche local', () => {
    expect(minutosDelDia('2026-12-25T20:30:00.000Z')).toBe(15 * 60 + 30);
  });

  it('coincide con Intl para America/Bogota durante todo el año', () => {
    const intl = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Bogota' });
    for (let dia = 0; dia < 365; dia += 1) {
      const fecha = new Date(Date.UTC(2026, 0, 1 + dia, (dia * 7) % 24, 15));
      expect(claveDia(fecha)).toBe(intl.format(fecha));
    }
  });
});

describe('operaciones con días', () => {
  it('cruza fin de mes y de año', () => {
    expect(sumarDias('2026-12-31', 1)).toBe('2027-01-01');
    expect(sumarDias('2028-03-01', -1)).toBe('2028-02-29');
  });

  it('conoce el día de la semana (0 = domingo)', () => {
    expect(diaSemana('2026-12-25')).toBe(5);
    expect(diaSemana('2026-12-27')).toBe(0);
  });

  it('suma minutos a un instante', () => {
    expect(sumarMinutos('2026-12-25T20:30:00.000Z', 45)).toBe('2026-12-25T21:15:00.000Z');
  });
});

describe('formatos en español', () => {
  it.each([
    ['2026-12-25T13:00:00.000Z', '8:00 a. m.'],
    ['2026-12-25T17:00:00.000Z', '12:00 p. m.'],
    ['2026-12-25T20:30:00.000Z', '3:30 p. m.'],
    ['2026-12-25T05:05:00.000Z', '12:05 a. m.'],
  ])('muestra %s como %s', (iso, esperado) => {
    expect(formatoHora(iso)).toBe(esperado);
  });

  it('escribe días, meses y fechas', () => {
    expect(formatoDiaLargo('2026-12-25')).toBe('viernes 25 de diciembre');
    expect(formatoDiaCorto('2026-12-25')).toBe('vie 25 dic');
    expect(formatoMes('2026-12-25')).toBe('diciembre de 2026');
    expect(formatoFecha('2026-01-05')).toBe('5 de enero de 2026');
  });

  it('nombra hoy, mañana y ayer', () => {
    const ahora = new Date('2026-12-25T15:00:00.000Z');
    expect(formatoDiaRelativo('2026-12-25', ahora)).toBe('Hoy');
    expect(formatoDiaRelativo('2026-12-26', ahora)).toBe('Mañana');
    expect(formatoDiaRelativo('2026-12-24', ahora)).toBe('Ayer');
    expect(formatoDiaRelativo('2026-12-29', ahora)).toBe('Martes 29 de diciembre');
  });

  it('incluye el año cuando no es el actual', () => {
    const ahora = new Date('2026-12-25T15:00:00.000Z');
    expect(formatoDiaRelativo('2027-01-04', ahora)).toBe('Lunes 4 de enero de 2027');
  });

  it.each([
    [30, '30 min'],
    [60, '1 h'],
    [90, '1 h 30 min'],
  ])('resume %i minutos como %s', (minutos, esperado) => {
    expect(formatoDuracion(minutos)).toBe(esperado);
  });
});
