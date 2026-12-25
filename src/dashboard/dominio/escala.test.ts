import { escala } from './escala';

it.each([
  [0, { paso: 1, tramos: 1 }],
  [1, { paso: 1, tramos: 1 }],
  [3, { paso: 1, tramos: 3 }],
  [4, { paso: 1, tramos: 4 }],
  [7, { paso: 2, tramos: 4 }],
  [16, { paso: 5, tramos: 4 }],
  [130, { paso: 50, tramos: 3 }],
  [401, { paso: 200, tramos: 3 }],
])('para un máximo de %i usa pasos enteros y como mucho cuatro líneas', (maximo, esperado) => {
  expect(escala(maximo)).toEqual(esperado);
});
