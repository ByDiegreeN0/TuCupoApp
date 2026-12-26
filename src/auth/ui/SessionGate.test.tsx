import { focusManager } from '@tanstack/react-query';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { HeroUINativeProvider } from 'heroui-native/provider';
import { Text } from 'react-native';

import { TEST_ACCOUNTS, mockServer } from '@/mock-server';
import { texts } from '@/shared/texts/es';

import { useSession } from '../application/useSession';
import { SessionGate } from './SessionGate';

beforeEach(() => {
  mockServer.network.latency = [0, 0];
});

afterEach(async () => {
  focusManager.setFocused(undefined);
  await act(async () => useSession.getState().signOut());
});

it('explains the real reason and lets the person sign out instead of getting stuck', async () => {
  useSession.setState({ status: 'error', error: 'FORBIDDEN' });
  await render(
    <HeroUINativeProvider config={{ devInfo: { stylingPrinciples: false } }}>
      <SessionGate onResolved={() => {}}>
        <Text>the app</Text>
      </SessionGate>
    </HeroUINativeProvider>,
  );
  expect(screen.getByText(texts.errors.FORBIDDEN)).toBeTruthy();
  expect(screen.queryByText(texts.errors.NETWORK)).toBeNull();
  expect(screen.queryByText('the app')).toBeNull();

  await fireEvent.press(screen.getByLabelText(texts.account.signOut));
  await waitFor(() => expect(useSession.getState().status).toBe('anonymous'));
});

it('asks for the permissions again when the app comes back to the foreground', async () => {
  await useSession.getState().signIn(TEST_ACCOUNTS.client);
  useSession.setState({ permissions: [] });
  focusManager.setFocused(false);
  focusManager.setFocused(true);
  await waitFor(() => expect(useSession.getState().permissions).toContain('faq.read'));
});
