import { coincide, iniciales } from './texto';

describe('coincide', () => {
  it('ignora tildes y mayúsculas', () => {
    expect(coincide('Andrés Peña', 'andres pena')).toBe(true);
  });

  it('exige que estén todas las palabras, en cualquier orden', () => {
    expect(coincide('Laura Gómez Ruiz', 'ruiz laura')).toBe(true);
    expect(coincide('Laura Gómez Ruiz', 'laura torres')).toBe(false);
  });

  it('acepta todo cuando la búsqueda está vacía', () => {
    expect(coincide('Laura', '  ')).toBe(true);
  });
});

it('toma las iniciales del primer y segundo nombre', () => {
  expect(iniciales('laura gómez ruiz')).toBe('LG');
  expect(iniciales('Laura')).toBe('L');
  expect(iniciales('')).toBe('');
});
