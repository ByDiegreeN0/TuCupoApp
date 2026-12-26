import { QueryObserver } from '@tanstack/react-query';
import { AppState, type AppStateStatus } from 'react-native';

import { AppError } from '@/shared/domain/errors';

import type * as QueryClientModule from './queryClient';

const listeners: ((status: AppStateStatus) => void)[] = [];
jest.spyOn(AppState, 'addEventListener').mockImplementation((_event, listener) => {
  listeners.push(listener as (status: AppStateStatus) => void);
  return { remove: () => {} } as ReturnType<typeof AppState.addEventListener>;
});

// Loaded after the spy: the listener is registered with the module.
const { queryClient, whenRefreshFails } =
  jest.requireActual<typeof QueryClientModule>('./queryClient');

const goTo = (status: AppStateStatus) => listeners.forEach((listener) => listener(status));
const settle = () => new Promise((resolve) => setTimeout(resolve, 0));

beforeEach(() => queryClient.mount());
afterEach(() => {
  queryClient.unmount();
  queryClient.clear();
});

function observe(queryFn: () => Promise<string>) {
  const observer = new QueryObserver(queryClient, {
    queryKey: ['example'],
    queryFn,
    staleTime: 0,
    retry: false,
  });
  return observer.subscribe(() => {});
}

it('refreshes what is on screen when the app comes back to the foreground', async () => {
  const queryFn = jest.fn(async () => 'data');
  const stop = observe(queryFn);
  await settle();
  goTo('background');
  goTo('active');
  await settle();
  expect(queryFn).toHaveBeenCalledTimes(2);
  stop();
});

it('does not refresh when a system panel covers the app for a moment', async () => {
  const queryFn = jest.fn(async () => 'data');
  const stop = observe(queryFn);
  await settle();
  goTo('inactive');
  goTo('active');
  await settle();
  expect(queryFn).toHaveBeenCalledTimes(1);
  stop();
});

describe('whenRefreshFails', () => {
  const fail = async (code: 'NETWORK' | 'UNAUTHENTICATED') => {
    throw new AppError(code);
  };

  it('warns only when there was already data on screen', async () => {
    const warn = jest.fn();
    whenRefreshFails(warn);
    const queryFn = jest.fn(() => fail('NETWORK'));
    const stop = observe(queryFn as () => Promise<string>);
    await settle();
    expect(warn).not.toHaveBeenCalled();

    queryClient.setQueryData(['example'], 'data');
    await queryClient.refetchQueries();
    expect(warn).toHaveBeenCalledTimes(1);
    stop();
  });

  it('does not warn when the session ended: that already leads to sign-in', async () => {
    const warn = jest.fn();
    whenRefreshFails(warn);
    queryClient.setQueryData(['example'], 'data');
    const stop = observe((() => fail('UNAUTHENTICATED')) as () => Promise<string>);
    await settle();
    expect(warn).not.toHaveBeenCalled();
    stop();
  });
});
