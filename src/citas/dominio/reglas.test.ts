import { ErrorApp, type CodigoError } from '@/compartido/dominio/errores';
import { combinarDiaHora } from '@/compartido/utilidades/fechas';

import type { Cita, EstadoCita } from './cita';
import type { HorarioAtencion } from './horario';
import {
  buscarCruce,
  cancelarCita,
  completarCita,
  editarCita,
  intervalosSeCruzan,
  validarAgenda,
} from './reglas';

const dia = '2026-12-28';
const a = (hora: string) => combinarDiaHora(dia, hora);
const ahora = new Date(combinarDiaHora('2026-12-26', '09:00'));
const contexto = { autor: 'Administrador', ahora };
const horario: HorarioAtencion = {
  dias: [1, 2, 3, 4, 5, 6],
  apertura: '08:00',
  cierre: '18:00',
  intervaloMinutos: 30,
};

function crearCita(cambios: Partial<Cita> = {}): Cita {
  return {
    id: 'cita-1',
    clienteId: 'cliente-1',
    servicioId: 'servicio-1',
    inicio: a('10:00'),
    duracion: 60,
    precio: 45000,
    estado: 'PENDIENTE',
    descripcion: '',
    motivoCancelacion: null,
    creada: '2026-12-20T15:00:00.000Z',
    actualizada: '2026-12-20T15:00:00.000Z',
    historial: [
      { fecha: '2026-12-20T15:00:00.000Z', accion: 'CREADA', autor: 'Laura', detalle: null },
    ],
    ...cambios,
  };
}

function codigoDe(accion: () => unknown): CodigoError | 'SIN_ERROR' {
  try {
    accion();
  } catch (error) {
    if (error instanceof ErrorApp) return error.codigo;
    throw error;
  }
  return 'SIN_ERROR';
}

describe('cruces de horario', () => {
  const base = { inicio: a('10:00'), duracion: 60 };

  it.each([
    ['empieza dentro', '10:30', 60, true],
    ['termina dentro', '09:30', 60, true],
    ['queda contenida', '10:15', 15, true],
    ['la contiene', '09:00', 180, true],
    ['es idéntica', '10:00', 60, true],
    ['termina justo cuando empieza', '09:00', 60, false],
    ['empieza justo cuando termina', '11:00', 30, false],
  ])('cuando %s', (_caso, hora, duracion, esperado) => {
    expect(intervalosSeCruzan(base, { inicio: a(hora), duracion })).toBe(esperado);
  });

  it('encuentra la cita que ocupa la hora', () => {
    const ocupada = crearCita({ id: 'otra' });
    expect(buscarCruce({ inicio: a('10:30'), duracion: 30 }, [ocupada])).toBe(ocupada);
  });

  it('no choca con citas canceladas ni consigo misma', () => {
    const cancelada = crearCita({ id: 'otra', estado: 'CANCELADA' });
    const propia = crearCita({ id: 'propia' });
    const candidata = { id: 'propia', inicio: a('10:30'), duracion: 30 };
    expect(buscarCruce(candidata, [cancelada, propia])).toBeUndefined();
  });
});

describe('validarAgenda', () => {
  const validar = (hora: string, duracion: number, citas: Cita[] = [], momento = ahora) =>
    codigoDe(() =>
      validarAgenda({ inicio: a(hora), duracion }, { citas, horario, ahora: momento }),
    );

  it('acepta una hora libre dentro del horario', () => {
    expect(validar('10:00', 60)).toBe('SIN_ERROR');
  });

  it('rechaza una cita en el pasado', () => {
    expect(validar('10:00', 60, [], new Date(a('10:01')))).toBe('FECHA_PASADA');
  });

  it('rechaza fuera del horario de atención', () => {
    expect(validar('17:30', 60)).toBe('FUERA_DE_HORARIO');
  });

  it('rechaza una cita cruzada', () => {
    expect(validar('10:30', 30, [crearCita({ id: 'otra' })])).toBe('CONFLICTO_HORARIO');
  });
});

describe('cambios de estado', () => {
  it('completa una cita pendiente y lo deja en el historial', () => {
    const cita = completarCita(crearCita(), contexto);
    expect(cita.estado).toBe('COMPLETADA');
    expect(cita.actualizada).toBe(ahora.toISOString());
    expect(cita.historial).toHaveLength(2);
    expect(cita.historial[1]).toMatchObject({ accion: 'COMPLETADA', autor: 'Administrador' });
  });

  it('cancela con motivo', () => {
    const cita = cancelarCita(crearCita(), { ...contexto, motivo: '  Me enfermé ' });
    expect(cita.estado).toBe('CANCELADA');
    expect(cita.motivoCancelacion).toBe('Me enfermé');
    expect(cita.historial[1]).toMatchObject({ accion: 'CANCELADA', detalle: 'Me enfermé' });
  });

  it('cancela sin motivo', () => {
    const cita = cancelarCita(crearCita(), { ...contexto, motivo: '' });
    expect(cita.motivoCancelacion).toBeNull();
  });

  it('no modifica el objeto original', () => {
    const original = crearCita();
    completarCita(original, contexto);
    expect(original.estado).toBe('PENDIENTE');
    expect(original.historial).toHaveLength(1);
  });

  describe.each<EstadoCita>(['COMPLETADA', 'CANCELADA'])('desde %s', (estado) => {
    const cita = crearCita({ estado });
    it.each([
      ['completar', () => completarCita(cita, contexto)],
      ['cancelar', () => cancelarCita(cita, { ...contexto, motivo: '' })],
      ['editar', () => editarCita(cita, { descripcion: 'x' }, contexto)],
    ])('no permite %s', (_accion, accion) => {
      expect(codigoDe(accion)).toBe('CITA_NO_PENDIENTE');
    });
  });
});

describe('editarCita', () => {
  it('describe en el historial qué cambió', () => {
    const cita = editarCita(crearCita(), { inicio: a('15:30') }, contexto);
    expect(cita.inicio).toBe(a('15:30'));
    expect(cita.historial[1]).toMatchObject({
      accion: 'EDITADA',
      detalle: 'Nueva fecha: lun 28 dic, 3:30 p. m.',
    });
  });

  it('no agrega historial si nada cambió', () => {
    const cita = editarCita(crearCita(), { descripcion: '' }, contexto);
    expect(cita.historial).toHaveLength(1);
  });
});
