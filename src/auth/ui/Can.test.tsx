import { render, screen } from '@testing-library/react-native';
import { Text } from 'react-native';

import { useSession } from '../application/useSession';
import { Can } from './Can';

const withPermissions = (permissions: ReturnType<typeof useSession.getState>['permissions']) =>
  useSession.setState({ status: 'active', permissions });

const Secret = <Text>secret</Text>;

it('shows the content with the permission', async () => {
  withPermissions(['services.write']);
  await render(<Can permission="services.write">{Secret}</Can>);
  expect(screen.getByText('secret')).toBeTruthy();
});

it('hides it without the permission and shows the fallback', async () => {
  withPermissions(['services.read']);
  await render(
    <Can permission="services.write" fallback={<Text>something else</Text>}>
      {Secret}
    </Can>,
  );
  expect(screen.queryByText('secret')).toBeNull();
  expect(screen.getByText('something else')).toBeTruthy();
});

it('hides it while permissions have not loaded', async () => {
  withPermissions(null);
  await render(<Can permission="services.write">{Secret}</Can>);
  expect(screen.queryByText('secret')).toBeNull();
});

it('with several permissions, one is enough', async () => {
  withPermissions(['appointments.own.cancel']);
  await render(<Can permission={['appointments.write', 'appointments.own.cancel']}>{Secret}</Can>);
  expect(screen.getByText('secret')).toBeTruthy();
});
