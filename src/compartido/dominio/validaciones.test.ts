import {
  claveNueva,
  correo,
  enmascararFecha,
  fechaOpcional,
  fechaVisible,
  telefono,
} from './validaciones';

const valida = (esquema: { safeParse: (valor: unknown) => { success: boolean } }, valor: string) =>
  esquema.safeParse(valor).success;

it('acepta correos con espacios alrededor y rechaza los incompletos', () => {
  expect(correo.parse(' Ana@Correo.co ')).toBe('ana@correo.co');
  expect(valida(correo, 'ana@correo')).toBe(false);
});

it('pide un teléfono de 10 dígitos y quita espacios', () => {
  expect(telefono.parse('300 123 4567')).toBe('3001234567');
  expect(valida(telefono, '300123')).toBe(false);
});

it('pide letras y números en la contraseña', () => {
  expect(valida(claveNueva, 'secreta1')).toBe(true);
  expect(valida(claveNueva, 'secretas')).toBe(false);
  expect(valida(claveNueva, 'corta1')).toBe(false);
});

describe('fecha de nacimiento', () => {
  it('convierte DD/MM/AAAA a día ISO y vacío a null', () => {
    expect(fechaOpcional.parse('25/12/1990')).toBe('1990-12-25');
    expect(fechaOpcional.parse('')).toBeNull();
  });

  it.each(['31/02/1990', '25/13/1990', '1990-12-25', '25/12/2999'])('rechaza %s', (valor) => {
    expect(valida(fechaOpcional, valor)).toBe(false);
  });

  it('pone las barras mientras se escribe', () => {
    expect(enmascararFecha('25')).toBe('25');
    expect(enmascararFecha('2512')).toBe('25/12');
    expect(enmascararFecha('25/12/19900')).toBe('25/12/1990');
  });

  it('muestra un día ISO como DD/MM/AAAA', () => {
    expect(fechaVisible('1990-12-05')).toBe('05/12/1990');
    expect(fechaVisible(null)).toBe('');
  });
});
