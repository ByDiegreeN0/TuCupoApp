import { Accordion } from 'heroui-native/accordion';
import { useState } from 'react';
import { ScrollView, View } from 'react-native';

import { texts } from '@/shared/texts/es';
import { SearchInput } from '@/shared/ui/SearchInput';
import { CardsSkeleton } from '@/shared/ui/Skeletons';
import { QueryState } from '@/shared/ui/QueryState';
import { EmptyState } from '@/shared/ui/EmptyState';
import { SearchIcon, FaqIcon } from '@/shared/ui/icons';
import { Screen } from '@/shared/ui/Screen';
import { AppText } from '@/shared/ui/AppText';

import { useFaq } from '../application/useFaq';
import { filterFaq, type FaqItem } from '../domain/faqItem';

const t = texts.faq;

export function FaqScreen() {
  const [search, setSearch] = useState('');
  return (
    <Screen title={t.title}>
      <View className="px-5 pb-2">
        <SearchInput value={search} onChange={setSearch} hint={t.search} />
      </View>
      <ScrollView
        contentContainerStyle={{ padding: 20, paddingTop: 12, paddingBottom: 40 }}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
      >
        <QueryState
          query={useFaq()}
          skeleton={<CardsSkeleton count={6} height="h-16" />}
          isEmpty={(faq) => faq.length === 0}
          empty={<EmptyState icons={[FaqIcon]} title={t.emptyTitle} detail={t.emptyDetail} />}
        >
          {(faq) => <List faq={filterFaq(faq, search)} />}
        </QueryState>
      </ScrollView>
    </Screen>
  );
}

function List({ faq }: { faq: FaqItem[] }) {
  if (faq.length === 0) {
    return <EmptyState icons={[SearchIcon]} title={t.noResults} detail={t.noResultsDetail} />;
  }
  return (
    <Accordion selectionMode="single" variant="surface" className="rounded-3xl">
      {faq.map(({ id, question, answer }) => (
        <Accordion.Item key={id} value={id}>
          <Accordion.Trigger className="min-h-16 gap-4">
            <AppText variant="title" className="flex-1">
              {question}
            </AppText>
            <Accordion.Indicator iconProps={{ size: 18 }} />
          </Accordion.Trigger>
          <Accordion.Content>
            <AppText className="text-muted">{answer}</AppText>
          </Accordion.Content>
        </Accordion.Item>
      ))}
    </Accordion>
  );
}
