/** Recorridos completos de administración sobre la app real, con el servidor simulado. */
import { act, fireEvent, screen, waitFor } from '@testing-library/react-native';

import { useSesion } from '@/autenticacion';
import { clienteConsultas } from '@/compartido/infraestructura/clienteConsultas';
import { abrirRuta } from '@/compartido/pruebas/rutas';
import { textos } from '@/compartido/textos/es';
import { CUENTAS_DE_PRUEBA, servidor } from '@/servidor-simulado';

const { citas, clientes, dashboard, servicios, comunes } = textos;

beforeEach(async () => {
  servidor.red.latencia = [0, 0];
  await useSesion.getState().iniciar(CUENTAS_DE_PRUEBA.admin);
});

afterEach(async () => {
  servidor.red.fallar = false;
  await act(async () => useSesion.getState().cerrar());
  clienteConsultas.clear();
});

const tocar = async (etiqueta: string | RegExp) =>
  fireEvent.press((await screen.findAllByLabelText(etiqueta))[0]!);

const escribir = async (etiqueta: string, texto: string) =>
  fireEvent.changeText(await screen.findByLabelText(etiqueta), texto);

describe('panel', () => {
  it('cambia entre día, mes y año y se mueve entre periodos', async () => {
    await abrirRuta('/panel');
    expect(await screen.findByText(dashboard.grafica.DIA)).toBeTruthy();
    expect(screen.getByText('Hoy')).toBeTruthy();

    await tocar(dashboard.periodos.ANIO);
    const anio = new Date().getFullYear();
    expect(await screen.findByText(String(anio))).toBeTruthy();
    expect(await screen.findByText(dashboard.grafica.ANIO)).toBeTruthy();

    await tocar(dashboard.anterior);
    expect(await screen.findByText(String(anio - 1))).toBeTruthy();
    await tocar(dashboard.actual);
    expect(await screen.findByText(String(anio))).toBeTruthy();
  });

  it('desde la lista del periodo abre el detalle de una cita', async () => {
    const ruta = await abrirRuta('/panel');
    await tocar(dashboard.periodos.ANIO);
    await tocar(new RegExp(`, ${citas.estados.COMPLETADA}$`));
    await screen.findByText(citas.detalle.titulo);
    expect(ruta()).toMatch(/^\/citas\//);
  });
});

describe('clientes', () => {
  it('busca, abre el detalle y filtra su historial sin poder editar nada', async () => {
    const ruta = await abrirRuta('/clientes');
    await screen.findAllByLabelText(/^Andrés Molina/);
    await escribir(clientes.buscar, 'nadie se llama así');
    expect(await screen.findByText(clientes.sinResultados)).toBeTruthy();

    await escribir(clientes.buscar, 'andres molina');
    await tocar(/^Andrés Molina/);
    expect(await screen.findByText(clientes.ultimaVisita)).toBeTruthy();
    expect(ruta()).toMatch(/^\/clientes\//);
    expect(screen.queryByLabelText(comunes.editar)).toBeNull();

    await tocar(citas.filtros.PENDIENTE);
    await waitFor(() =>
      expect(screen.queryAllByLabelText(new RegExp(`, ${citas.estados.COMPLETADA}$`))).toHaveLength(
        0,
      ),
    );
    expect(
      (await screen.findAllByLabelText(new RegExp(`, ${citas.estados.PENDIENTE}$`))).length,
    ).toBeGreaterThan(0);
  });
});

describe('citas', () => {
  /** La cita olvidada de la semilla: ya pasó y sigue pendiente. */
  async function abrirPendiente() {
    const { token } = await servidor.auth.iniciarSesion(CUENTAS_DE_PRUEBA.admin);
    const { datos } = await servidor.citas.listar(token, { estado: 'PENDIENTE', orden: 'desc' });
    await abrirRuta(`/citas/${datos[0]!.id}`);
    await screen.findByText(citas.detalle.titulo);
  }

  it('marca una cita como completada y desaparecen las acciones', async () => {
    await abrirPendiente();
    await tocar(citas.detalle.cambiarEstado);
    await tocar(citas.estadoDialogo.completar);
    expect((await screen.findAllByText(citas.estados.COMPLETADA)).length).toBeGreaterThan(0);
    await waitFor(() => expect(screen.queryByLabelText(citas.detalle.editar)).toBeNull());
    expect(screen.queryByLabelText(citas.detalle.cancelar)).toBeNull();
  });

  it('cancela la cita de un cliente, con confirmación y motivo', async () => {
    await abrirPendiente();
    await tocar(citas.detalle.cancelar);
    expect(await screen.findByText(citas.cancelacion.titulo)).toBeTruthy();
    expect(screen.queryAllByText(citas.estados.CANCELADA)).toHaveLength(0);

    await escribir(citas.cancelacion.motivo, 'El cliente avisó que no viene');
    await tocar(citas.cancelacion.confirmar);
    expect((await screen.findAllByText(citas.estados.CANCELADA)).length).toBeGreaterThan(0);
    expect((await screen.findAllByText('El cliente avisó que no viene')).length).toBeGreaterThan(0);
    await waitFor(() => expect(screen.queryByLabelText(citas.detalle.cambiarEstado)).toBeNull());
  });

  it('edita la descripción de una cita pendiente', async () => {
    await abrirPendiente();
    await tocar(citas.detalle.editar);
    await escribir(citas.reserva.descripcionEtiqueta, 'Cambio hecho por administración');
    await tocar(comunes.guardar);
    expect(await screen.findByText('Cambio hecho por administración')).toBeTruthy();
  });
});

describe('servicios', () => {
  it('crea un servicio y lo muestra en el catálogo', async () => {
    const ruta = await abrirRuta('/servicios/nuevo');
    await tocar(servicios.crear);
    expect((await screen.findAllByText(textos.validacion.requerido)).length).toBeGreaterThan(0);

    await escribir(servicios.nombre, 'Mascarilla negra');
    await escribir(servicios.descripcion, 'Limpieza profunda.');
    await escribir(servicios.precio, '20000');
    await tocar('30 min');
    await tocar(servicios.crear);

    expect(await screen.findByText('Mascarilla negra')).toBeTruthy();
    expect(ruta()).toBe('/servicios');
    expect(screen.getByText(/20\.000/)).toBeTruthy();
  });

  it('un servicio con citas se desactiva en lugar de borrarse', async () => {
    await abrirRuta('/servicios');
    await tocar(`${comunes.editar} Corte clásico`);
    await tocar(servicios.eliminar);
    await tocar(servicios.eliminarConfirmar);
    expect(await screen.findByText(servicios.desactivado)).toBeTruthy();
    expect(await screen.findByText(servicios.inactivo)).toBeTruthy();
    expect(screen.getByText('Corte clásico')).toBeTruthy();
  });
});

it('si falla la red en clientes, avisa y se recupera al reintentar', async () => {
  servidor.red.fallar = true;
  await abrirRuta('/clientes');
  await screen.findByText(textos.errores.RED, {}, { timeout: 4000 });

  servidor.red.fallar = false;
  await tocar(comunes.reintentar);
  expect(await screen.findAllByLabelText(/^Andrés Molina/)).not.toHaveLength(0);
});
