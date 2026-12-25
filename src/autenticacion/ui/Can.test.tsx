import { render, screen } from '@testing-library/react-native';
import { Text } from 'react-native';

import { useSesion } from '../aplicacion/useSesion';
import { Can } from './Can';

const conPermisos = (permisos: ReturnType<typeof useSesion.getState>['permisos']) =>
  useSesion.setState({ estado: 'activa', permisos });

const Secreto = <Text>secreto</Text>;

it('muestra el contenido con el permiso', async () => {
  conPermisos(['services.write']);
  await render(<Can permission="services.write">{Secreto}</Can>);
  expect(screen.getByText('secreto')).toBeTruthy();
});

it('lo oculta sin el permiso y muestra la alternativa', async () => {
  conPermisos(['services.read']);
  await render(
    <Can permission="services.write" fallback={<Text>otra cosa</Text>}>
      {Secreto}
    </Can>,
  );
  expect(screen.queryByText('secreto')).toBeNull();
  expect(screen.getByText('otra cosa')).toBeTruthy();
});

it('lo oculta mientras los permisos no han cargado', async () => {
  conPermisos(null);
  await render(<Can permission="services.write">{Secreto}</Can>);
  expect(screen.queryByText('secreto')).toBeNull();
});

it('con varios permisos basta uno', async () => {
  conPermisos(['appointments.own.cancel']);
  await render(
    <Can permission={['appointments.write', 'appointments.own.cancel']}>{Secreto}</Can>,
  );
  expect(screen.getByText('secreto')).toBeTruthy();
});
