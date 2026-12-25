import { pestanaInicial } from './pestanaInicial';

it.each([
  ['administración va al panel', ['dashboard.read', 'account.read'], 'panel'],
  ['quien agenda va a su inicio', ['appointments.own.read', 'account.read'], 'inicio'],
  ['con pocos permisos va a lo que sí puede ver', ['services.read'], 'servicios'],
  ['sin ningún permiso queda en la cuenta', [], 'cuenta'],
])('%s', (_caso, permisos, esperado) => {
  expect(pestanaInicial(permisos)).toBe(esperado);
});
