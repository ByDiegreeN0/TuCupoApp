/** Full client flows on the real app, with the mock server. */
import { act, fireEvent, screen } from '@testing-library/react-native';

import { openRoute } from '@/shared/testing/routes';
import { useSession } from '@/auth';
import { queryClient } from '@/shared/infrastructure/queryClient';
import { texts } from '@/shared/texts/es';
import { toDayKey, weekday, addDays } from '@/shared/utils/dates';
import { TEST_ACCOUNTS, mockServer } from '@/mock-server';

const { booking, detail, cancellation, book, statuses } = texts.appointments;

/** A network failure is retried once on its own before warning. */
const DELAY = { timeout: 4000 };

beforeEach(async () => {
  mockServer.network.latency = [0, 0];
  await useSession.getState().signIn(TEST_ACCOUNTS.client);
});

afterEach(async () => {
  mockServer.network.failing = false;
  await act(async () => useSession.getState().signOut());
  queryClient.clear();
});

const tap = async (label: string | RegExp) =>
  fireEvent.press((await screen.findAllByLabelText(label))[0]!);

/** An open day two weeks from now. */
function targetDay() {
  const day = addDays(toDayKey(new Date()), 15);
  return weekday(day) === 0 ? addDays(day, 1) : day;
}

async function chooseDay() {
  await screen.findByText(booking.day);
  const day = targetDay();
  if (day.slice(0, 7) !== toDayKey(new Date()).slice(0, 7)) {
    await tap(texts.appointments.calendar.nextMonth);
  }
  await tap(new RegExp(`^${Number(day.slice(8))}$`));
}

/** From the day step to the summary. */
async function reachSummary(description: string) {
  await chooseDay();
  await screen.findByText(booking.time);
  await tap(/^\d{1,2}:\d{2} [ap]\. m\.$/);
  await fireEvent.changeText(await screen.findByLabelText(booking.descriptionLabel), description);
  await tap(booking.continue);
  await screen.findByText(description);
}

/** From the day step to the confirmation. */
async function finishBooking(description: string) {
  await reachSummary(description);
  await tap(booking.confirm);
  await screen.findByText(booking.successTitle);
}

it('after booking from the services tab, "go home" opens the home tab', async () => {
  const currentPath = await openRoute('/services');
  await tap(`${texts.services.book} Corte clásico`);
  await finishBooking('Desde servicios');
  await tap(booking.goHome);
  await screen.findByLabelText(new RegExp(`^${texts.appointments.home.next}`));
  expect(currentPath()).toBe('/home');
});

it('books an appointment step by step and sees it on the home screen', async () => {
  const currentPath = await openRoute('/book');
  await tap(/^Corte clásico/);
  await finishBooking('Prueba de punta a punta');
  await tap(booking.viewAppointment);
  expect(await screen.findByText('Prueba de punta a punta')).toBeTruthy();
  expect(currentPath()).toMatch(/^\/appointments\//);
});

describe('a service that is no longer offered', () => {
  const ID = 'servicio-4';

  async function setActive(active: boolean) {
    const { token } = await mockServer.auth.signIn(TEST_ACCOUNTS.admin);
    const { id: _, ...data } = await mockServer.services.get(token, ID);
    await mockServer.services.update(token, ID, { ...data, active });
  }

  afterEach(() => setActive(true));

  it('says so from the start and lets choose another one', async () => {
    await setActive(false);
    await openRoute(`/book?serviceId=${ID}`);
    expect(await screen.findByText(texts.errors.SERVICE_INACTIVE)).toBeTruthy();
    expect(screen.queryByLabelText(texts.appointments.calendar.nextMonth)).toBeNull();
    await tap(booking.chooseService);
    expect(await screen.findByText(booking.service)).toBeTruthy();
  });

  it('says so if it changes right before confirming', async () => {
    await openRoute(`/book?serviceId=${ID}`);
    await reachSummary('Último momento');
    await setActive(false);
    await tap(booking.confirm);
    expect(await screen.findByText(booking.service)).toBeTruthy();
    expect(screen.queryByLabelText(booking.confirm)).toBeNull();
  });

  it('says so if it changes before choosing the time', async () => {
    await openRoute(`/book?serviceId=${ID}`);
    await screen.findByText(booking.day);
    await setActive(false);
    await chooseDay();
    await tap(booking.chooseService);
    expect(await screen.findByText(booking.service)).toBeTruthy();
  });
});

it('cancels an own appointment from the detail and cannot do it again', async () => {
  await openRoute('/home');
  await tap(new RegExp(`^${texts.appointments.home.next}`));

  await screen.findByText(detail.title);
  expect(screen.queryByLabelText(detail.edit)).toBeNull();
  await tap(detail.cancel);
  await fireEvent.changeText(await screen.findByLabelText(cancellation.reason), 'Viajo ese día');
  await tap(cancellation.confirm);

  expect((await screen.findAllByText(statuses.CANCELED)).length).toBeGreaterThan(0);
  expect((await screen.findAllByText('Viajo ese día')).length).toBeGreaterThan(0);
  expect(screen.queryByLabelText(detail.cancel)).toBeNull();
});

it('always has the booking button at hand on the home screen', async () => {
  const currentPath = await openRoute('/home');
  await tap(book);
  await screen.findByText(booking.service);
  expect(currentPath()).toBe('/book');
});

it('if the network fails it shows a single notice and recovers on retry', async () => {
  mockServer.network.failing = true;
  await openRoute('/home');
  expect(await screen.findAllByText(texts.errors.NETWORK, {}, DELAY)).toHaveLength(1);
  expect(screen.getByLabelText(book)).toBeTruthy();

  mockServer.network.failing = false;
  await tap(texts.common.retry);
  expect(await screen.findByText(texts.appointments.home.next, {}, DELAY)).toBeTruthy();
  expect(screen.queryByText(texts.errors.NETWORK)).toBeNull();
});
