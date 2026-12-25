import { combinarDiaHora } from '@/compartido/utilidades/fechas';

import { estaDentroDelHorario, horasDisponibles, type HorarioAtencion } from './horario';

const horario: HorarioAtencion = {
  dias: [1, 2, 3, 4, 5, 6],
  apertura: '08:00',
  cierre: '18:00',
  intervaloMinutos: 30,
};
const lunes = '2026-12-28';
const domingo = '2026-12-27';
const a = (hora: string, dia = lunes) => combinarDiaHora(dia, hora);

describe('estaDentroDelHorario', () => {
  it('acepta de la apertura al cierre', () => {
    expect(estaDentroDelHorario(a('08:00'), 30, horario)).toBe(true);
    expect(estaDentroDelHorario(a('17:30'), 30, horario)).toBe(true);
  });

  it('rechaza antes de abrir y si termina después de cerrar', () => {
    expect(estaDentroDelHorario(a('07:30'), 30, horario)).toBe(false);
    expect(estaDentroDelHorario(a('17:30'), 45, horario)).toBe(false);
  });

  it('rechaza un día cerrado', () => {
    expect(estaDentroDelHorario(a('10:00', domingo), 30, horario)).toBe(false);
  });
});

describe('horasDisponibles', () => {
  const ahora = new Date(a('09:10', '2026-12-26'));

  it('ofrece cada intervalo que cabe antes del cierre', () => {
    const horas = horasDisponibles({ dia: lunes, duracion: 60, horario, citas: [], ahora });
    expect(horas[0]).toBe(a('08:00'));
    expect(horas.at(-1)).toBe(a('17:00'));
    expect(horas).toHaveLength(19);
  });

  it('no ofrece nada un domingo', () => {
    expect(horasDisponibles({ dia: domingo, duracion: 30, horario, citas: [], ahora })).toEqual([]);
  });

  it('quita las horas que se cruzan con otra cita', () => {
    const citas = [{ id: 'c1', inicio: a('10:00'), duracion: 60, estado: 'PENDIENTE' as const }];
    const horas = horasDisponibles({ dia: lunes, duracion: 60, horario, citas, ahora });
    expect(horas).toContain(a('09:00'));
    expect(horas).not.toContain(a('09:30'));
    expect(horas).not.toContain(a('10:30'));
    expect(horas).toContain(a('11:00'));
  });

  it('libera la hora de una cita cancelada y la de la cita que se está editando', () => {
    const citas = [
      { id: 'c1', inicio: a('10:00'), duracion: 30, estado: 'CANCELADA' as const },
      { id: 'c2', inicio: a('11:00'), duracion: 30, estado: 'PENDIENTE' as const },
    ];
    const horas = horasDisponibles({
      dia: lunes,
      duracion: 30,
      horario,
      citas,
      ahora,
      excluirId: 'c2',
    });
    expect(horas).toContain(a('10:00'));
    expect(horas).toContain(a('11:00'));
  });

  it('no ofrece horas que ya pasaron hoy', () => {
    const horas = horasDisponibles({
      dia: lunes,
      duracion: 30,
      horario,
      citas: [],
      ahora: new Date(a('15:10')),
    });
    expect(horas[0]).toBe(a('15:30'));
  });
});
