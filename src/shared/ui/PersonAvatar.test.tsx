import { fireEvent, render, screen } from '@testing-library/react-native';
import { HeroUINativeProvider } from 'heroui-native/provider';

import { PersonAvatar } from './PersonAvatar';

const avatar = (photo: string | null, name = 'Andrés Molina') => (
  <HeroUINativeProvider config={{ devInfo: { stylingPrinciples: false } }}>
    <PersonAvatar name={name} photo={photo} />
  </HeroUINativeProvider>
);

it('shows the initials again when the photo is removed', async () => {
  const { rerender } = await render(avatar('https://example.com/photo.jpg'));
  await fireEvent(screen.getByLabelText('Andrés Molina', { includeHiddenElements: true }), 'load');
  expect(screen.queryByText('AM')).toBeNull();

  await rerender(avatar(null));
  expect(screen.getByText('AM')).toBeTruthy();
});
