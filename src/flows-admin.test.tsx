/** Full administration flows on the real app, with the mock server. */
import { act, fireEvent, screen, waitFor } from '@testing-library/react-native';

import { useSession } from '@/auth';
import { queryClient } from '@/shared/infrastructure/queryClient';
import { openRoute } from '@/shared/testing/routes';
import { texts } from '@/shared/texts/es';
import { TEST_ACCOUNTS, mockServer } from '@/mock-server';

const { appointments, clients, dashboard, services, common } = texts;

beforeEach(async () => {
  mockServer.network.latency = [0, 0];
  await useSession.getState().signIn(TEST_ACCOUNTS.admin);
});

afterEach(async () => {
  mockServer.network.failing = false;
  await act(async () => useSession.getState().signOut());
  queryClient.clear();
});

const tap = async (label: string | RegExp) =>
  fireEvent.press((await screen.findAllByLabelText(label))[0]!);

const write = async (label: string, text: string) =>
  fireEvent.changeText(await screen.findByLabelText(label), text);

describe('dashboard', () => {
  it('switches between day, month and year and moves between periods', async () => {
    await openRoute('/dashboard');
    expect(await screen.findByText(dashboard.chart.DAY)).toBeTruthy();
    expect(screen.getByText('Hoy')).toBeTruthy();

    await tap(dashboard.periods.YEAR);
    const year = new Date().getFullYear();
    expect(await screen.findByText(String(year))).toBeTruthy();
    expect(await screen.findByText(dashboard.chart.YEAR)).toBeTruthy();

    await tap(dashboard.previous);
    expect(await screen.findByText(String(year - 1))).toBeTruthy();
    await tap(dashboard.current);
    expect(await screen.findByText(String(year))).toBeTruthy();
  });

  it('opens the detail of an appointment from the period list', async () => {
    const currentPath = await openRoute('/dashboard');
    // Last month always has completed appointments, whatever the day and time of the test.
    await tap(dashboard.periods.MONTH);
    await tap(dashboard.previous);
    await tap(new RegExp(`, ${appointments.statuses.COMPLETED}$`));
    await screen.findByText(appointments.detail.title);
    expect(currentPath()).toMatch(/^\/appointments\//);
  });
});

describe('clients', () => {
  it('searches, opens the detail and filters the history without being able to edit anything', async () => {
    const currentPath = await openRoute('/clients');
    await screen.findAllByLabelText(/^Andrés Molina/);
    await write(clients.search, 'nadie se llama así');
    expect(await screen.findByText(clients.noResults)).toBeTruthy();

    await write(clients.search, 'andres molina');
    await tap(/^Andrés Molina/);
    expect(await screen.findByText(clients.lastVisit)).toBeTruthy();
    expect(currentPath()).toMatch(/^\/clients\//);
    expect(screen.queryByLabelText(common.edit)).toBeNull();

    await tap(appointments.filters.PENDING);
    await waitFor(() =>
      expect(
        screen.queryAllByLabelText(new RegExp(`, ${appointments.statuses.COMPLETED}$`)),
      ).toHaveLength(0),
    );
    expect(
      (await screen.findAllByLabelText(new RegExp(`, ${appointments.statuses.PENDING}$`))).length,
    ).toBeGreaterThan(0);
  });
});

describe('appointments', () => {
  /** The seed's forgotten appointment: it is past and still pending. */
  async function openPending() {
    const { token } = await mockServer.auth.signIn(TEST_ACCOUNTS.admin);
    const { items } = await mockServer.appointments.list(token, {
      status: 'PENDING',
      order: 'desc',
    });
    await openRoute(`/appointments/${items[0]!.id}`);
    await screen.findByText(appointments.detail.title);
  }

  it('marks an appointment as completed and the actions disappear', async () => {
    await openPending();
    await tap(appointments.detail.changeStatus);
    await tap(appointments.statusDialog.complete);
    expect((await screen.findAllByText(appointments.statuses.COMPLETED)).length).toBeGreaterThan(0);
    await waitFor(() => expect(screen.queryByLabelText(appointments.detail.edit)).toBeNull());
    expect(screen.queryByLabelText(appointments.detail.cancel)).toBeNull();
  });

  it('cancels an appointment of a client, with confirmation and reason', async () => {
    await openPending();
    await tap(appointments.detail.cancel);
    expect(await screen.findByText(appointments.cancellation.title)).toBeTruthy();
    expect(screen.queryAllByText(appointments.statuses.CANCELED)).toHaveLength(0);

    await write(appointments.cancellation.reason, 'El cliente avisó que no viene');
    await tap(appointments.cancellation.confirm);
    expect((await screen.findAllByText(appointments.statuses.CANCELED)).length).toBeGreaterThan(0);
    expect((await screen.findAllByText('El cliente avisó que no viene')).length).toBeGreaterThan(0);
    await waitFor(() =>
      expect(screen.queryByLabelText(appointments.detail.changeStatus)).toBeNull(),
    );
  });

  it('edits the description of a pending appointment', async () => {
    await openPending();
    await tap(appointments.detail.edit);
    await write(appointments.booking.descriptionLabel, 'Cambio hecho por administración');
    await tap(common.save);
    expect(await screen.findByText('Cambio hecho por administración')).toBeTruthy();
  });
});

describe('services', () => {
  it('creates it only once with two very quick taps', async () => {
    await openRoute('/services/new');
    await write(services.name, 'Toque doble');
    await write(services.price, '12500');
    const button = await screen.findByLabelText(services.create);
    // Both within the same act: the second one arrives before the button is redrawn.
    await act(async () => {
      button.props.onClick();
      button.props.onClick();
    });
    await screen.findAllByText('Toque doble');
    const { token } = await mockServer.auth.signIn(TEST_ACCOUNTS.admin);
    const all = await mockServer.services.list(token, { includeInactive: true });
    expect(all.filter(({ name }) => name === 'Toque doble')).toHaveLength(1);
  });

  it('if saving fails it keeps what was written and can be saved again', async () => {
    const currentPath = await openRoute('/services/new');
    await write(services.name, 'Segundo intento');
    await write(services.price, '13500');
    mockServer.network.failing = true;
    await tap(services.create);
    expect((await screen.findAllByText(texts.errors.NETWORK)).length).toBeGreaterThan(0);

    mockServer.network.failing = false;
    await tap(services.create);
    expect(await screen.findByText('Segundo intento')).toBeTruthy();
    expect(currentPath()).toBe('/services');
  });

  it('creates a service and shows it in the catalog', async () => {
    const currentPath = await openRoute('/services/new');
    await tap(services.create);
    expect((await screen.findAllByText(texts.validation.required)).length).toBeGreaterThan(0);

    await write(services.name, 'Mascarilla negra');
    await write(services.description, 'Limpieza profunda.');
    await write(services.price, '20000');
    await tap('30 min');
    await tap(services.create);

    expect(await screen.findByText('Mascarilla negra')).toBeTruthy();
    expect(currentPath()).toBe('/services');
    expect(screen.getByText(/20\.000/)).toBeTruthy();
  });

  it('a service with appointments is deactivated instead of deleted', async () => {
    await openRoute('/services');
    await tap(`${common.edit} Corte clásico`);
    await tap(services.remove);
    await tap(services.removeConfirm);
    expect(await screen.findByText(services.deactivated)).toBeTruthy();
    expect(await screen.findByText(services.inactive)).toBeTruthy();
    expect(screen.getByText('Corte clásico')).toBeTruthy();
  });
});

it('if the network fails on clients, it warns and recovers on retry', async () => {
  mockServer.network.failing = true;
  await openRoute('/clients');
  await screen.findByText(texts.errors.NETWORK, {}, { timeout: 4000 });

  mockServer.network.failing = false;
  await tap(common.retry);
  expect(await screen.findAllByLabelText(/^Andrés Molina/)).not.toHaveLength(0);
});

const failed = () =>
  queryClient.getQueryCache().findAll({ predicate: ({ state }) => state.status === 'error' });

it('if refreshing fails it keeps the data, warns once and recovers on retry', async () => {
  await openRoute('/dashboard');
  await screen.findByText(dashboard.chart.DAY);

  mockServer.network.failing = true;
  // Not awaited: the clock of these tests only moves while something is being looked for.
  void queryClient.refetchQueries({ type: 'active' });
  expect(await screen.findAllByText(common.refreshError)).toHaveLength(1);
  expect(screen.getByText(dashboard.chart.DAY)).toBeTruthy();

  // Long enough to read it and reach the button.
  await act(() => jest.advanceTimersByTimeAsync(6000));
  expect(screen.getByRole('button', { name: common.retry })).toBeTruthy();

  mockServer.network.failing = false;
  await fireEvent.press(screen.getByText(common.retry));
  await waitFor(() => expect(screen.queryByText(common.refreshError)).toBeNull());
  await waitFor(() => expect(queryClient.isFetching() + failed().length).toBe(0));
});
