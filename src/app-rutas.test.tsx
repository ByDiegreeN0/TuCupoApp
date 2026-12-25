/** Abre las rutas REALES de src/app por enlace directo, con la sesión de cada tipo de usuario. */
import { act, screen, waitFor } from '@testing-library/react-native';

import { abrirRuta } from '@/compartido/pruebas/rutas';
import { useSesion } from '@/autenticacion';
import { clienteConsultas } from '@/compartido/infraestructura/clienteConsultas';
import { textos } from '@/compartido/textos/es';
import { CUENTAS_DE_PRUEBA, servidor } from '@/servidor-simulado';

type Quien = keyof typeof CUENTAS_DE_PRUEBA | null;

let ruta: () => string;

async function abrir(url: string, quien: Quien) {
  servidor.red.latencia = [0, 0];
  const { cerrar, iniciar } = useSesion.getState();
  await cerrar();
  if (quien) await iniciar(CUENTAS_DE_PRUEBA[quien]);
  ruta = await abrirRuta(url);
}

afterEach(async () => {
  await act(async () => useSesion.getState().cerrar());
  clienteConsultas.clear();
});

describe('sin sesión', () => {
  it.each(['/', '/panel', '/inicio', '/clientes/cliente-1', '/citas/cita-1'])(
    '%s lleva a iniciar sesión',
    async (url) => {
      await abrir(url, null);
      await waitFor(() => expect(ruta()).toBe('/iniciar-sesion'));
    },
  );
});

describe('como cliente', () => {
  it('empieza en su inicio y solo ve sus pestañas', async () => {
    await abrir('/', 'cliente');
    await waitFor(() => expect(ruta()).toBe('/inicio'));
    const { pestanas } = textos;
    for (const nombre of [
      pestanas.inicio,
      pestanas.servicios,
      pestanas.preguntas,
      pestanas.cuenta,
    ]) {
      expect(screen.getByLabelText(nombre)).toBeTruthy();
    }
    expect(screen.queryByLabelText(pestanas.panel)).toBeNull();
    expect(screen.queryByLabelText(pestanas.clientes)).toBeNull();
  });

  it.each([
    '/panel',
    '/clientes',
    '/clientes/cliente-2',
    '/servicios/nuevo',
    '/servicios/servicio-1',
    '/citas/cita-1/editar',
  ])('no puede abrir %s por enlace', async (url) => {
    await abrir(url, 'cliente');
    await waitFor(() => expect(ruta()).toBe('/inicio'));
  });

  it.each(['/agendar', '/servicios', '/preguntas', '/cuenta', '/cuenta/editar', '/citas/cita-1'])(
    'sí puede abrir %s',
    async (url) => {
      await abrir(url, 'cliente');
      expect(ruta()).toBe(url);
    },
  );
});

describe('como administrador', () => {
  it('empieza en el panel y solo ve sus pestañas', async () => {
    await abrir('/', 'admin');
    await waitFor(() => expect(ruta()).toBe('/panel'));
    const { pestanas } = textos;
    for (const nombre of [pestanas.panel, pestanas.clientes, pestanas.servicios, pestanas.cuenta]) {
      expect(screen.getByLabelText(nombre)).toBeTruthy();
    }
    expect(screen.queryByLabelText(pestanas.inicio)).toBeNull();
    expect(screen.queryByLabelText(pestanas.preguntas)).toBeNull();
  });

  it.each(['/inicio', '/agendar', '/preguntas'])('no puede abrir %s por enlace', async (url) => {
    await abrir(url, 'admin');
    await waitFor(() => expect(ruta()).toBe('/panel'));
  });

  it.each(['/clientes/cliente-2', '/servicios/nuevo', '/citas/cita-1/editar'])(
    'sí puede abrir %s',
    async (url) => {
      await abrir(url, 'admin');
      expect(ruta()).toBe(url);
    },
  );
});

it('al cerrar sesión sale de la pantalla protegida', async () => {
  await abrir('/clientes', 'admin');
  expect(ruta()).toBe('/clientes');
  await act(async () => useSesion.getState().cerrar());
  await waitFor(() => expect(ruta()).toBe('/iniciar-sesion'));
});

it.each([
  ['cliente', '/inicio'],
  ['admin', '/panel'],
] as const)('al entrar como %s abre %s', async (quien, destino) => {
  await abrir('/registro', null);
  expect(ruta()).toBe('/registro');
  await act(async () => useSesion.getState().iniciar(CUENTAS_DE_PRUEBA[quien]));
  await waitFor(() => expect(ruta()).toBe(destino));
});
