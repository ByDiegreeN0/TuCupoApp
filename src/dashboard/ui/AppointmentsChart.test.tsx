import { fireEvent, render, screen } from '@testing-library/react-native';
import { HeroUINativeProvider } from 'heroui-native/provider';

import { texts } from '@/shared/texts/es';

import { AppointmentsChart } from './AppointmentsChart';

const t = texts.dashboard;
const period = { type: 'DAY', anchor: '2026-12-25' } as const;
const point = { position: 9, completed: 2, pending: 1, canceled: 0 };

// The chart library starts a timer that it never stops: here it dies with each test.
beforeEach(() => jest.useFakeTimers());
afterEach(() => jest.useRealTimers());

/** Jest does not measure the screen: the chart is told how much room it has. */
async function draw() {
  await render(
    <HeroUINativeProvider config={{ devInfo: { stylingPrinciples: false } }}>
      <AppointmentsChart series={[point]} period={period} />
    </HeroUINativeProvider>,
  );
  const chart = screen.getByLabelText(t.chart.DAY);
  await fireEvent(chart, 'layout', { nativeEvent: { layout: { width: 328 } } });
  return chart;
}

it('renders even with hours without appointments', async () => {
  await draw();
  // The drawing is hidden from screen readers: the adjustable control replaces it.
  expect(screen.getByText('12', { includeHiddenElements: true })).toBeTruthy();
});

it('a screen reader can go through it point by point', async () => {
  const chart = await draw();
  const advance = () =>
    fireEvent(chart, 'accessibilityAction', { nativeEvent: { actionName: 'increment' } });
  await advance();
  expect(screen.getByText('8:00 a. m.')).toBeTruthy();
  await advance();
  expect(screen.getByText('9:00 a. m.')).toBeTruthy();
  expect(screen.getByText(t.pointDetail(point))).toBeTruthy();
});
