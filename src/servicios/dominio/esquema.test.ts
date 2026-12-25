import { enmascararPrecio, esquemaServicio, precioVisible } from './esquema';

const valido = {
  nombre: 'Corte clásico',
  descripcion: 'A tijera o máquina.',
  precio: '35.000',
  duracion: 45,
  imagen: null,
  activo: true,
};

it('convierte el precio escrito con puntos en un número', () => {
  expect(esquemaServicio.parse(valido).precio).toBe(35000);
});

it.each([
  ['nombre muy corto', { nombre: ' a ' }],
  ['precio vacío', { precio: '' }],
  ['precio en cero', { precio: '0' }],
  ['duración en cero', { duracion: 0 }],
])('rechaza %s', (_caso, cambio) => {
  expect(esquemaServicio.safeParse({ ...valido, ...cambio }).success).toBe(false);
});

it('pone los puntos de miles mientras se escribe', () => {
  expect(enmascararPrecio('35000')).toBe('35.000');
  expect(enmascararPrecio('$ 1.2500a00')).toBe('1.250.000');
  expect(enmascararPrecio('')).toBe('');
  expect(precioVisible(95000)).toBe('95.000');
});
