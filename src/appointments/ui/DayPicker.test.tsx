/** jest.config.js sets the phone in Tokyo: there it is already the next day. */
import { QueryClientProvider } from '@tanstack/react-query';
import { act, fireEvent, render, screen, within } from '@testing-library/react-native';
import { HeroUINativeProvider } from 'heroui-native/provider';

import { useSession } from '@/auth';
import { TEST_ACCOUNTS, mockServer } from '@/mock-server';
import { queryClient } from '@/shared/infrastructure/queryClient';
import { combineDayAndTime } from '@/shared/utils/dates';

import { DayPicker } from './DayPicker';

beforeEach(async () => {
  mockServer.network.latency = [0, 0];
  await useSession.getState().signIn(TEST_ACCOUNTS.client);
  jest.useFakeTimers({
    now: new Date(combineDayAndTime('2026-12-28', '15:00')),
    doNotFake: ['setTimeout', 'setInterval', 'setImmediate', 'nextTick', 'queueMicrotask'],
  });
});

afterEach(async () => {
  jest.useRealTimers();
  await act(async () => useSession.getState().signOut());
  queryClient.clear();
});

it("marks today in the business's time zone and returns the day that was tapped", async () => {
  const onSelect = jest.fn();
  await render(
    <HeroUINativeProvider config={{ devInfo: { stylingPrinciples: false } }}>
      <QueryClientProvider client={queryClient}>
        <DayPicker onSelect={onSelect} />
      </QueryClientProvider>
    </HeroUINativeProvider>,
  );
  await screen.findByLabelText('28');
  expect(new Date().getDate()).toBe(29);
  expect(within(screen.getByTestId('today')).getByText('28')).toBeTruthy();

  expect(screen.getByLabelText('27')).toBeDisabled();
  await fireEvent.press(screen.getByLabelText('30'));
  expect(onSelect).toHaveBeenCalledWith('2026-12-30');
});
