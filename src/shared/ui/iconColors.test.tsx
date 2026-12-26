/** Icons use a color that `npm run brand` checks against their background in every palette. */
import { render, screen } from '@testing-library/react-native';

import { EmptyState } from './EmptyState';
import { Icon } from './Icon';
import { CalendarIcon, ServicesIcon } from './icons';
import { PaginatedList } from './PaginatedList';

const mockColors: Record<string, string> = {
  foreground: '#111111',
  'accent-foreground': '#eeeeee',
  'surface-tertiary': '#222222',
};

jest.mock('heroui-native/hooks', () => ({
  ...jest.requireActual('heroui-native/hooks'),
  useThemeColor: (names: string | string[]) =>
    Array.isArray(names) ? names.map((name) => mockColors[name]) : mockColors[names],
}));

/** React's own keys, such as `_owner`, point back to the tree. */
const drawing = () =>
  JSON.stringify(screen.toJSON(), (key, value) => (key.startsWith('_') ? undefined : value));

it('the side icons of an empty state do not use the color meant for the primary', async () => {
  const { unmount } = await render(<Icon icon={ServicesIcon} tone="foreground" />);
  const [stroke] = /"stroke":(\{[^}]*\}|"[^"]*")/.exec(drawing()) ?? [];
  expect(stroke).toBeDefined();
  await unmount();

  await render(<EmptyState icons={[ServicesIcon, ServicesIcon, ServicesIcon]} title="Nada" />);
  const perIcon = drawing().split(stroke!).length - 1;
  await screen.rerender(<EmptyState icons={[CalendarIcon]} title="Nada" />);
  expect(drawing().split(stroke!).length - 1).toBe(0);
  expect(perIcon).toBeGreaterThan(0);
});

it('the pull to refresh spinner is seen on the background and on its own circle', async () => {
  const query = {
    data: { items: [], total: 0 },
    refetch: jest.fn(),
    fetchNextPage: jest.fn(),
  } as unknown as Parameters<typeof PaginatedList<string>>[0]['query'];
  await render(
    <PaginatedList query={query} keyExtractor={String} draw={() => <></>} empty={null} />,
  );
  expect(drawing()).toContain(`"tintColor":"${mockColors.foreground}"`);
});
