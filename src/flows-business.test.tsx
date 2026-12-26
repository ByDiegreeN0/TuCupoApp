/** One app, several businesses: signing up with a code, and switching accounts on the same phone. */
import { act, fireEvent, screen, waitFor } from '@testing-library/react-native';
import { Share } from 'react-native';
import { Uniwind } from 'uniwind';

import { useSession } from '@/auth';
import { useBusiness } from '@/business';
import { TEST_ACCOUNTS, mockServer } from '@/mock-server';
import { queryClient } from '@/shared/infrastructure/queryClient';
import { openRoute } from '@/shared/testing/routes';
import { texts } from '@/shared/texts/es';

const { account, auth, business } = texts;

beforeEach(() => {
  mockServer.network.latency = [0, 0];
  useBusiness.setState({ business: null });
});

afterEach(async () => {
  mockServer.network.failing = false;
  await act(async () => useSession.getState().signOut());
  queryClient.clear();
});

const tap = async (label: string) => fireEvent.press((await screen.findAllByLabelText(label))[0]!);

const write = async (label: string, text: string) =>
  fireEvent.changeText(await screen.findByLabelText(label), text);

async function sendCode(code: string) {
  await write(business.code, code);
  await tap(business.continue);
}

describe('sign-up', () => {
  it('asks for the code, shows the business and creates the account in it', async () => {
    const currentPath = await openRoute('/sign-in');
    expect(await screen.findByText(auth.appName)).toBeTruthy();
    await tap(auth.createAccount);

    await sendCode('spa-rosa');
    expect((await screen.findAllByText('Spa Rosa')).length).toBeGreaterThan(0);
    expect(Uniwind.currentTheme).toBe('light');

    await write(auth.name, 'Ana Ríos');
    await write(auth.email, 'ana.rios@correo.co');
    await write(auth.phone, '3001234567');
    await write(auth.password, 'secreta1');
    await write(auth.repeatPassword, 'secreta1');
    await tap(auth.createAccount);

    await waitFor(() => expect(currentPath()).toBe('/home'));
    expect(useSession.getState().user?.name).toBe('Ana Ríos');
    expect(useBusiness.getState().business?.code).toBe('SPA-ROSA');
  });

  it('explains that the code does not exist and lets try again', async () => {
    await openRoute('/sign-up');
    await tap(business.continue);
    expect(await screen.findByText(texts.validation.required)).toBeTruthy();

    await sendCode('NO-EXISTE');
    expect(await screen.findByText(business.codeNotFound)).toBeTruthy();
    expect(screen.queryByLabelText(auth.name)).toBeNull();

    await sendCode('BARBERIA-CENTRAL');
    expect(await screen.findByLabelText(auth.name)).toBeTruthy();
  });

  it('without connection it does not blame the code', async () => {
    await openRoute('/sign-up');
    mockServer.network.failing = true;
    await sendCode('SPA-ROSA');
    expect((await screen.findAllByText(texts.errors.NETWORK)).length).toBeGreaterThan(0);
    expect(screen.queryByText(business.codeNotFound)).toBeNull();
  });

  it('going back to change the code keeps what was written', async () => {
    const currentPath = await openRoute('/sign-up');
    await sendCode('SPA-ROSA');
    await write(auth.name, 'Ana Ríos');
    await tap(texts.common.goBack);
    expect(currentPath()).toBe('/sign-up');
    await sendCode('BARBERIA-CENTRAL');
    expect((await screen.findByLabelText(auth.name)).props.value).toBe('Ana Ríos');
    expect((await screen.findAllByText('Barbería Central')).length).toBeGreaterThan(0);
  });
});

describe('two accounts on the same phone', () => {
  it('the second one sees its own business, with nothing left of the first', async () => {
    await useSession.getState().signIn(TEST_ACCOUNTS.client);
    await openRoute('/services');
    expect(await screen.findByText('Corte clásico')).toBeTruthy();
    expect(Uniwind.currentTheme).toBe('dark');

    await act(async () => useSession.getState().signOut());
    expect(queryClient.getQueryCache().getAll()).toHaveLength(0);
    // The sign-in screen keeps the look of the last business.
    expect((await screen.findAllByText('Barbería Central')).length).toBeGreaterThan(0);

    await act(async () => useSession.getState().signIn(TEST_ACCOUNTS.spaClient));
    expect(Uniwind.currentTheme).toBe('light');
    await tap(texts.tabs.services);
    expect(await screen.findByText('Masaje relajante')).toBeTruthy();
    expect(screen.queryByText('Corte clásico')).toBeNull();
  });

  it('an answer that arrives late does not reach the next person', async () => {
    await useSession.getState().signIn(TEST_ACCOUNTS.client);
    await useSession.getState().signOut();
    queryClient.setQueryData(['account'], { name: 'Andrés Molina' });
    await useSession.getState().signIn(TEST_ACCOUNTS.spaClient);
    expect(queryClient.getQueryData(['account'])).toBeUndefined();
  });
});

describe('the code in the account', () => {
  it('administration sees it and can share it', async () => {
    const share = jest
      .spyOn(Share, 'share')
      .mockResolvedValue({ action: 'sharedAction', activityType: undefined });
    await useSession.getState().signIn(TEST_ACCOUNTS.spaAdmin);
    await openRoute('/account');
    expect(await screen.findByText('SPA-ROSA')).toBeTruthy();
    await tap(business.share);
    expect(share).toHaveBeenCalledWith({ message: business.shareMessage('Spa Rosa', 'SPA-ROSA') });
    share.mockRestore();
  });

  it('a client does not see it', async () => {
    await useSession.getState().signIn(TEST_ACCOUNTS.spaClient);
    await openRoute('/account');
    expect(await screen.findByLabelText(account.edit)).toBeTruthy();
    expect(screen.queryByText(business.shareTitle)).toBeNull();
  });
});
