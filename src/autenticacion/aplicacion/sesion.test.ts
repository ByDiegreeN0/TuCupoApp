import { ErrorApp } from '@/compartido/dominio/errores';
import { credenciales } from '@/compartido/infraestructura/credenciales';

import type { RespuestaPermisos } from '../dominio/sesion';
import { crearSesion } from './sesion';

const acceso: RespuestaPermisos = {
  user: { id: 'u1', nombre: 'Ana', correo: 'ana@correo.co', telefono: '300', foto: null },
  roles: ['CLIENTE'],
  permissions: ['faq.read', 'root.all'],
};

function preparar({ guardado = null as string | null, permisos = async () => acceso } = {}) {
  let token = guardado;
  const alCerrar = jest.fn();
  const sesion = crearSesion({
    auth: {
      iniciarSesion: async () => ({ ...acceso, token: 'nuevo' }),
      registrar: async () => ({ ...acceso, token: 'nuevo' }),
      cerrarSesion: async () => {
        throw new ErrorApp('RED');
      },
    },
    permisos: { obtener: permisos },
    tokens: {
      leer: async () => token,
      guardar: async (valor) => void (token = valor),
      borrar: async () => void (token = null),
    },
    alCerrar,
  });
  return { sesion, alCerrar, tokenGuardado: () => token };
}

beforeEach(() => credenciales.fijar(null));

it('empieza cargando y sin permisos', () => {
  const { sesion } = preparar();
  expect(sesion.getState()).toMatchObject({ estado: 'cargando', permisos: null });
});

it('sin token guardado queda anónima', async () => {
  const { sesion } = preparar();
  await sesion.getState().restaurar();
  expect(sesion.getState()).toMatchObject({ estado: 'anonima', usuario: null, permisos: null });
});

it('con token guardado pide permisos y descarta los desconocidos', async () => {
  const { sesion } = preparar({ guardado: 'viejo' });
  await sesion.getState().restaurar();
  expect(sesion.getState()).toMatchObject({ estado: 'activa', permisos: ['faq.read'] });
  expect(credenciales.token()).toBe('viejo');
});

it('si el token ya no sirve, lo borra y queda anónima', async () => {
  const { sesion, tokenGuardado } = preparar({
    guardado: 'viejo',
    permisos: async () => {
      throw new ErrorApp('NO_AUTENTICADO');
    },
  });
  await sesion.getState().restaurar();
  expect(sesion.getState().estado).toBe('anonima');
  expect(tokenGuardado()).toBeNull();
});

it('si falla la red conserva el token para reintentar', async () => {
  const { sesion, tokenGuardado } = preparar({
    guardado: 'viejo',
    permisos: async () => {
      throw new ErrorApp('RED');
    },
  });
  await sesion.getState().restaurar();
  expect(sesion.getState()).toMatchObject({ estado: 'error', permisos: null });
  expect(tokenGuardado()).toBe('viejo');
});

it('al iniciar sesión guarda el token; al cerrar borra todo aunque falle la red', async () => {
  const { sesion, tokenGuardado, alCerrar } = preparar();
  await sesion.getState().iniciar({ correo: 'a', clave: 'b' });
  expect(sesion.getState().estado).toBe('activa');
  expect(tokenGuardado()).toBe('nuevo');

  await sesion.getState().cerrar();
  expect(sesion.getState()).toMatchObject({ estado: 'anonima', usuario: null, permisos: null });
  expect(tokenGuardado()).toBeNull();
  expect(credenciales.token()).toBeNull();
  expect(alCerrar).toHaveBeenCalledTimes(1);
});
