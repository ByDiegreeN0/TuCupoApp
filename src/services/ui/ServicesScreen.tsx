import { useRouter } from 'expo-router';
import { FlatList } from 'react-native';

import { Can, usePermissions } from '@/auth';
import { routes } from '@/shared/navigation/routes';
import { texts } from '@/shared/texts/es';
import { FadeInView } from '@/shared/ui/FadeInView';
import { ActionBar } from '@/shared/ui/ActionBar';
import { AppButton } from '@/shared/ui/AppButton';
import { CardsSkeleton } from '@/shared/ui/Skeletons';
import { QueryState } from '@/shared/ui/QueryState';
import { EmptyState } from '@/shared/ui/EmptyState';
import { EditIcon, PlusIcon, ServicesIcon } from '@/shared/ui/icons';
import { Screen } from '@/shared/ui/Screen';

import { useServices } from '../application/services';
import type { Service } from '../domain/service';
import { ServiceCard } from './ServiceCard';

const t = texts.services;

/** Catalog. Whoever manages it also sees inactive services and can edit them; the client books. */
export function ServicesScreen() {
  const router = useRouter();
  const { can } = usePermissions();
  const canManage = can('services.write');
  const query = useServices({ includeInactive: canManage });

  return (
    <Screen title={t.title}>
      <FlatList
        data={query.data ?? []}
        keyExtractor={({ id }) => id}
        contentContainerStyle={{ padding: 20, paddingTop: 12, gap: 16, flexGrow: 1 }}
        renderItem={({ item, index }) => (
          <FadeInView index={index}>
            <ServiceCard service={item} action={<Action service={item} />} />
          </FadeInView>
        )}
        ListEmptyComponent={
          <QueryState
            query={query}
            skeleton={<CardsSkeleton count={3} height="h-80" />}
            isEmpty={(services) => services.length === 0}
            empty={
              <EmptyState
                icons={[ServicesIcon]}
                title={t.emptyTitle}
                detail={canManage ? t.emptyAdmin : t.emptyClient}
              />
            }
          >
            {() => null}
          </QueryState>
        }
      />
      <Can permission="services.write">
        <ActionBar>
          <AppButton
            text={t.newService}
            icon={PlusIcon}
            onPress={() => router.navigate('/services/new')}
          />
        </ActionBar>
      </Can>
    </Screen>
  );
}

function Action({ service: { id, name } }: { service: Service }) {
  const router = useRouter();
  return (
    <>
      <Can permission="services.write">
        <AppButton
          text={texts.common.edit}
          label={`${texts.common.edit} ${name}`}
          icon={EditIcon}
          variant="secondary"
          size="md"
          onPress={() => router.navigate(routes.service(id))}
        />
      </Can>
      <Can permission="appointments.own.create">
        <AppButton
          text={t.book}
          label={`${t.book} ${name}`}
          size="md"
          onPress={() => router.navigate(routes.book(id))}
        />
      </Can>
    </>
  );
}
