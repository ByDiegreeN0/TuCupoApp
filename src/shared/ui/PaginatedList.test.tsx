import { QueryClient, QueryClientProvider, useInfiniteQuery } from '@tanstack/react-query';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { HeroUINativeProvider } from 'heroui-native/provider';
import { Text } from 'react-native';

import { AppError } from '@/shared/domain/errors';
import { joinPages, paginatedOptions } from '@/shared/infrastructure/paginatedList';
import { texts } from '@/shared/texts/es';

import { PaginatedList } from './PaginatedList';

const loadPage = jest.fn(async (page: number) => ({
  items: [`item ${page}`],
  page,
  pageSize: 1,
  total: 2,
}));

function List() {
  const query = useInfiniteQuery({
    ...paginatedOptions,
    queryKey: ['items'],
    queryFn: ({ pageParam }) => loadPage(pageParam),
    select: joinPages,
    retry: false,
  });
  return (
    <PaginatedList
      query={query}
      keyExtractor={(item) => item}
      draw={(item) => <Text>{item}</Text>}
      empty={null}
    />
  );
}

it('if the next page fails it says so, does not insist on its own and offers a retry', async () => {
  const client = new QueryClient();
  await render(
    <HeroUINativeProvider config={{ devInfo: { stylingPrinciples: false } }}>
      <QueryClientProvider client={client}>
        <List />
      </QueryClientProvider>
    </HeroUINativeProvider>,
  );
  await screen.findByText('item 1');

  const reachEnd = () => fireEvent(screen.getByText('item 1'), 'endReached');
  loadPage.mockRejectedValueOnce(new AppError('NETWORK'));
  await reachEnd();
  expect(await screen.findByText(texts.common.loadMoreError)).toBeTruthy();
  const calls = loadPage.mock.calls.length;
  await reachEnd();
  expect(loadPage).toHaveBeenCalledTimes(calls);

  await fireEvent.press(screen.getByLabelText(texts.common.retry));
  expect(await screen.findByText('item 2')).toBeTruthy();
  expect(screen.queryByText(texts.common.loadMoreError)).toBeNull();
  client.clear();
});
