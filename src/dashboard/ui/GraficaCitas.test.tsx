import { fireEvent, render, screen } from '@testing-library/react-native';
import { HeroUINativeProvider } from 'heroui-native/provider';

import { textos } from '@/compartido/textos/es';

import { GraficaCitas } from './GraficaCitas';

const t = textos.dashboard;
const periodo = { tipo: 'DIA', ancla: '2026-12-25' } as const;
const punto = { posicion: 9, completadas: 2, pendientes: 1, canceladas: 0 };

/** Jest no mide la pantalla: se le avisa a la gráfica cuánto espacio tiene. */
async function dibujar() {
  await render(
    <HeroUINativeProvider config={{ devInfo: { stylingPrinciples: false } }}>
      <GraficaCitas serie={[punto]} periodo={periodo} />
    </HeroUINativeProvider>,
  );
  const grafica = screen.getByLabelText(t.grafica.DIA);
  await fireEvent(grafica, 'layout', { nativeEvent: { layout: { width: 328 } } });
  return grafica;
}

it('se dibuja aunque haya horas sin citas', async () => {
  await dibujar();
  // El dibujo se oculta al lector de pantalla: lo reemplaza el control ajustable.
  expect(screen.getByText('12', { includeHiddenElements: true })).toBeTruthy();
});

it('con el lector de pantalla se recorre punto por punto', async () => {
  const grafica = await dibujar();
  const avanzar = () =>
    fireEvent(grafica, 'accessibilityAction', { nativeEvent: { actionName: 'increment' } });
  await avanzar();
  expect(screen.getByText('8:00 a. m.')).toBeTruthy();
  await avanzar();
  expect(screen.getByText('9:00 a. m.')).toBeTruthy();
  expect(screen.getByText(t.detallePunto(punto))).toBeTruthy();
});
