import type { UseInfiniteQueryResult } from '@tanstack/react-query';
import { Spinner } from 'heroui-native/spinner';
import { useThemeColor } from 'heroui-native/hooks';
import { useState, type ReactElement, type ReactNode } from 'react';
import { FlatList, RefreshControl, View } from 'react-native';

import { texts } from '@/shared/texts/es';

import { AppButton } from './AppButton';
import { AppText } from './AppText';
import { FadeInView } from './FadeInView';
import { CardsSkeleton } from './Skeletons';
import { QueryState } from './QueryState';

interface Props<T> {
  query: UseInfiniteQueryResult<{ items: T[]; total: number }>;
  keyExtractor: (item: T) => string;
  draw: (item: T) => ReactElement;
  empty: ReactNode;
  /** Scrolls with the list and is always visible, even while loading, failing or empty. */
  header?: ReactElement;
  /** On pull to refresh. Refetches this list by default. */
  onPullToRefresh?: () => Promise<unknown>;
}

/** List that asks for more at the end, with the four states and pull to refresh. */
export function PaginatedList<T>({
  query,
  keyExtractor,
  draw,
  empty,
  header,
  onPullToRefresh,
}: Props<T>) {
  const { data, hasNextPage, isFetchingNextPage, isFetchNextPageError, isPlaceholderData } = query;
  const { fetchNextPage, refetch } = query;
  const [pulling, setPulling] = useState(false);
  const [spinner, surface] = useThemeColor(['foreground', 'surface-tertiary']);

  async function refresh() {
    setPulling(true);
    await (onPullToRefresh ?? refetch)();
    setPulling(false);
  }

  return (
    <FlatList
      data={data?.items ?? []}
      keyExtractor={keyExtractor}
      extraData={isPlaceholderData}
      renderItem={({ item, index }) => (
        <FadeInView index={index}>
          {/* Dimmed while the new filter's result arrives. */}
          <View className={isPlaceholderData ? 'opacity-40' : undefined}>{draw(item)}</View>
        </FadeInView>
      )}
      contentContainerStyle={{ padding: 20, paddingTop: 12, gap: 12, flexGrow: 1 }}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
      onEndReachedThreshold={0.4}
      onEndReached={() => {
        if (hasNextPage && !isFetchingNextPage && !isFetchNextPageError) void fetchNextPage();
      }}
      refreshControl={
        <RefreshControl
          refreshing={pulling}
          onRefresh={() => void refresh()}
          tintColor={spinner}
          colors={[spinner]}
          progressBackgroundColor={surface}
        />
      }
      ListHeaderComponent={header}
      ListEmptyComponent={
        <QueryState
          query={query}
          skeleton={<CardsSkeleton />}
          isEmpty={({ items }) => items.length === 0}
          empty={empty}
        >
          {() => null}
        </QueryState>
      }
      ListFooterComponent={
        isFetchingNextPage ? (
          <View className="items-center py-4">
            <Spinner color="default" accessibilityLabel={texts.common.loading} />
          </View>
        ) : isFetchNextPageError ? (
          <View className="items-center gap-2 py-4" accessibilityRole="alert">
            <AppText className="text-muted">{texts.common.loadMoreError}</AppText>
            <AppButton
              text={texts.common.retry}
              variant="secondary"
              size="md"
              onPress={() => void fetchNextPage()}
            />
          </View>
        ) : undefined
      }
    />
  );
}
