import { avanzarReserva, iniciarReserva, type AccionReserva, type Reserva } from './reserva';

const aplicar = (reserva: Reserva, ...acciones: AccionReserva[]) =>
  acciones.reduce(avanzarReserva, reserva);

const DIA = '2026-12-28';
const HORA = '2026-12-28T15:00:00.000Z';

const enResumen = () =>
  aplicar(
    iniciarReserva(),
    { tipo: 'SERVICIO', servicioId: 's1' },
    { tipo: 'DIA', dia: DIA },
    { tipo: 'HORA', inicio: HORA },
    { tipo: 'DESCRIPCION', descripcion: '  degradado bajo ' },
  );

it('empieza por el servicio, o por el día si ya viene elegido', () => {
  expect(iniciarReserva().paso).toBe('servicio');
  expect(iniciarReserva('s1')).toMatchObject({ paso: 'dia', servicioId: 's1' });
});

it('cada elección avanza al paso siguiente hasta el resumen', () => {
  expect(enResumen()).toMatchObject({
    paso: 'resumen',
    servicioId: 's1',
    dia: DIA,
    inicio: HORA,
    descripcion: 'degradado bajo',
  });
});

it('volver conserva lo elegido y no pasa del primer paso', () => {
  const atras = aplicar(enResumen(), { tipo: 'ATRAS' }, { tipo: 'ATRAS' });
  expect(atras).toMatchObject({ paso: 'hora', inicio: HORA });
  expect(aplicar(iniciarReserva(), { tipo: 'ATRAS' }).paso).toBe('servicio');
});

it('cambiar el día o el servicio descarta la hora, porque puede no estar libre', () => {
  expect(aplicar(enResumen(), { tipo: 'DIA', dia: '2026-12-29' }).inicio).toBeUndefined();
  expect(aplicar(enResumen(), { tipo: 'SERVICIO', servicioId: 's2' }).inicio).toBeUndefined();
});

it('elegir de nuevo lo mismo conserva la hora', () => {
  expect(aplicar(enResumen(), { tipo: 'DIA', dia: DIA }).inicio).toBe(HORA);
});

it('si alguien toma la hora, vuelve a elegir hora sin perder lo demás', () => {
  const reserva = aplicar(enResumen(), { tipo: 'HORA_OCUPADA' });
  expect(reserva).toMatchObject({ paso: 'hora', dia: DIA, descripcion: 'degradado bajo' });
  expect(reserva.inicio).toBeUndefined();
});
