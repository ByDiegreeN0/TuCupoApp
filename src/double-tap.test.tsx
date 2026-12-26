/** A double tap on something that opens a screen must open it only once. */
import { act, fireEvent, screen } from '@testing-library/react-native';
import { router } from 'expo-router';

import { openRoute } from '@/shared/testing/routes';
import { useSession } from '@/auth';
import { queryClient } from '@/shared/infrastructure/queryClient';
import { texts } from '@/shared/texts/es';
import { TEST_ACCOUNTS, mockServer } from '@/mock-server';

const { appointments, services, account, auth, common } = texts;

beforeEach(() => {
  mockServer.network.latency = [0, 0];
});

afterEach(async () => {
  await act(async () => useSession.getState().signOut());
  queryClient.clear();
});

/** Two taps on the same element, before the new screen covers it. */
async function doubleTap(label: string | RegExp) {
  const element = (await screen.findAllByLabelText(label))[0]!;
  await fireEvent.press(element);
  await fireEvent.press(element);
}

it.each([
  ['booking', 'client', '/home', appointments.book, /^\/book/],
  [
    'an appointment',
    'client',
    '/home',
    new RegExp(`^${appointments.home.next}`),
    /^\/appointments/,
  ],
  ['booking a service', 'client', '/services', new RegExp(`^${services.book} `), /^\/book/],
  ['editing the account', 'client', '/account', account.edit, /^\/account\/edit/],
  [
    'an appointment card',
    'admin',
    '/dashboard',
    /(Pendiente|Completada|Cancelada)$/,
    /^\/appointments/,
  ],
  ['a client', 'admin', '/clients', /^Andrés Molina/, /^\/clients\/./],
  ['a new service', 'admin', '/services', services.newService, /^\/services\/new/],
  ['editing a service', 'admin', '/services', new RegExp(`^${common.edit} `), /^\/services\/./],
] as const)('opens %s once (%s)', async (_case, role, from, label, opened) => {
  await useSession.getState().signIn(TEST_ACCOUNTS[role]);
  const currentPath = await openRoute(from);
  await doubleTap(label);
  expect(currentPath()).toMatch(opened);
  await act(async () => router.back());
  expect(currentPath()).toBe(from);
});

it('opens the sign-up screen once', async () => {
  const currentPath = await openRoute('/sign-in');
  await doubleTap(auth.createAccount);
  expect(currentPath()).toBe('/sign-up');
  await act(async () => router.back());
  expect(currentPath()).toBe('/sign-in');
});
