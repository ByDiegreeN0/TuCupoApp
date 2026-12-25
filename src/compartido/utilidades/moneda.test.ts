import { formatoCOP } from './moneda';

it.each([
  [0, '$ 0'],
  [900, '$ 900'],
  [45000, '$ 45.000'],
  [1250000, '$ 1.250.000'],
])('muestra %i como %s', (valor, esperado) => {
  expect(formatoCOP(valor)).toBe(esperado);
});
