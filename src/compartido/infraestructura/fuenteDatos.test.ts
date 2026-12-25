import { elegirFuente } from './fuenteDatos';

const opciones = { mock: () => 'mock', api: () => 'api' };

it('usa mock si la variable no está definida', () => {
  expect(elegirFuente('X', opciones, undefined)).toBe('mock');
});

it('cambia a api con la variable', () => {
  expect(elegirFuente('X', opciones, 'api')).toBe('api');
});

it('avisa qué falta si se pide api y no hay implementación', () => {
  expect(() => elegirFuente('RepositorioCitas', { mock: () => 'mock' }, 'api')).toThrow(
    /RepositorioCitas.*CONECTAR_BACKEND/,
  );
});

it('no adivina ante un valor mal escrito', () => {
  expect(() => elegirFuente('X', opciones, 'apii')).toThrow(/mock.*api/);
});
