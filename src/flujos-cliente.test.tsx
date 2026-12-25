/** Recorridos completos del cliente sobre la app real, con el servidor simulado. */
import { act, fireEvent, screen } from '@testing-library/react-native';

import { abrirRuta } from '@/compartido/pruebas/rutas';
import { useSesion } from '@/autenticacion';
import { clienteConsultas } from '@/compartido/infraestructura/clienteConsultas';
import { textos } from '@/compartido/textos/es';
import { claveDia, diaSemana, sumarDias } from '@/compartido/utilidades/fechas';
import { CUENTAS_DE_PRUEBA, servidor } from '@/servidor-simulado';

const { reserva, detalle, cancelacion, agendar, estados } = textos.citas;

/** Una falla de red se repite sola una vez antes de avisar. */
const ESPERA = { timeout: 4000 };

beforeEach(async () => {
  servidor.red.latencia = [0, 0];
  await useSesion.getState().iniciar(CUENTAS_DE_PRUEBA.cliente);
});

afterEach(async () => {
  servidor.red.fallar = false;
  await act(async () => useSesion.getState().cerrar());
  clienteConsultas.clear();
});

const tocar = async (etiqueta: string | RegExp) =>
  fireEvent.press((await screen.findAllByLabelText(etiqueta))[0]!);

/** Un día abierto dentro de dos semanas. */
function diaObjetivo() {
  const dia = sumarDias(claveDia(new Date()), 15);
  return diaSemana(dia) === 0 ? sumarDias(dia, 1) : dia;
}

it('agenda una cita paso a paso y la ve en su inicio', async () => {
  const ruta = await abrirRuta('/agendar');
  await tocar(/^Corte clásico/);

  await screen.findByText(reserva.dia);
  const dia = diaObjetivo();
  if (dia.slice(0, 7) !== claveDia(new Date()).slice(0, 7)) {
    await tocar(textos.citas.calendario.mesSiguiente);
  }
  await tocar(new RegExp(`^${Number(dia.slice(8))}$`));

  await screen.findByText(reserva.hora);
  await tocar(/^\d{1,2}:\d{2} [ap]\. m\.$/);
  await fireEvent.changeText(
    await screen.findByLabelText(reserva.descripcionEtiqueta),
    'Prueba de punta a punta',
  );
  await tocar(reserva.continuar);
  await screen.findByText('Prueba de punta a punta');
  await tocar(reserva.confirmar);

  await screen.findByText(reserva.exitoTitulo);
  await tocar(reserva.verCita);
  expect(await screen.findByText('Prueba de punta a punta')).toBeTruthy();
  expect(ruta()).toMatch(/^\/citas\//);
});

it('cancela su cita desde el detalle y ya no puede volver a hacerlo', async () => {
  await abrirRuta('/inicio');
  await tocar(new RegExp(`^${textos.citas.inicio.siguiente}`));

  await screen.findByText(detalle.titulo);
  expect(screen.queryByLabelText(detalle.editar)).toBeNull();
  await tocar(detalle.cancelar);
  await fireEvent.changeText(await screen.findByLabelText(cancelacion.motivo), 'Viajo ese día');
  await tocar(cancelacion.confirmar);

  expect((await screen.findAllByText(estados.CANCELADA)).length).toBeGreaterThan(0);
  expect((await screen.findAllByText('Viajo ese día')).length).toBeGreaterThan(0);
  expect(screen.queryByLabelText(detalle.cancelar)).toBeNull();
});

it('siempre tiene a la mano el botón de agendar en su inicio', async () => {
  const ruta = await abrirRuta('/inicio');
  await tocar(agendar);
  await screen.findByText(reserva.servicio);
  expect(ruta()).toBe('/agendar');
});

it('si falla la red muestra un solo aviso y se recupera al reintentar', async () => {
  servidor.red.fallar = true;
  await abrirRuta('/inicio');
  expect(await screen.findAllByText(textos.errores.RED, {}, ESPERA)).toHaveLength(1);
  expect(screen.getByLabelText(agendar)).toBeTruthy();

  servidor.red.fallar = false;
  await tocar(textos.comunes.reintentar);
  expect(await screen.findByText(textos.citas.inicio.siguiente, {}, ESPERA)).toBeTruthy();
  expect(screen.queryByText(textos.errores.RED)).toBeNull();
});
