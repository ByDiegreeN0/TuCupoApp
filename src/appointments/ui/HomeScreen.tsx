import { useRouter } from 'expo-router';
import { View } from 'react-native';

import { Can, useSession } from '@/auth';
import { texts } from '@/shared/texts/es';
import { FadeInView } from '@/shared/ui/FadeInView';
import { ActionBar } from '@/shared/ui/ActionBar';
import { AppButton } from '@/shared/ui/AppButton';
import { CardsSkeleton } from '@/shared/ui/Skeletons';
import { QueryState } from '@/shared/ui/QueryState';
import { ErrorState } from '@/shared/ui/ErrorState';
import { EmptyState } from '@/shared/ui/EmptyState';
import { CalendarIcon, CalendarPlusIcon, PendingIcon, ServicesIcon } from '@/shared/ui/icons';
import { PaginatedList } from '@/shared/ui/PaginatedList';
import { Screen } from '@/shared/ui/Screen';
import { AppText } from '@/shared/ui/AppText';

import { useAppointments } from '../application/queries';
import { AppointmentCard } from './AppointmentCard';
import { NextAppointmentCard } from './NextAppointmentCard';

const { home: t, book } = texts.appointments;

export function HomeScreen() {
  const router = useRouter();
  const name = useSession(({ user }) => user?.name.split(' ')[0] ?? '');
  const upcoming = useAppointments({ view: 'UPCOMING', order: 'asc' });
  const history = useAppointments({ view: 'HISTORY', order: 'desc' });

  const goToBook = () => router.navigate('/book');
  const refresh = () => Promise.all([upcoming.refetch(), history.refetch()]);
  const failsAlways = upcoming.isError && history.isError && !upcoming.data && !history.data;
  const empty = upcoming.data?.total === 0 && history.data?.total === 0;

  return (
    <Screen title={t.greeting(name)}>
      {empty ? (
        <View className="flex-1 justify-center">
          <EmptyState
            icons={[ServicesIcon, CalendarIcon, PendingIcon]}
            title={t.emptyTitle}
            detail={t.emptyDetail}
          />
        </View>
      ) : failsAlways ? (
        <View className="flex-1 justify-center">
          <ErrorState
            error={upcoming.error}
            retrying={upcoming.isFetching}
            onRetry={() => void refresh()}
          />
        </View>
      ) : (
        <PaginatedList
          query={history}
          keyExtractor={({ id }) => id}
          draw={(appointment) => <AppointmentCard appointment={appointment} />}
          onPullToRefresh={refresh}
          empty={<AppText className="text-muted">{t.noHistory}</AppText>}
          header={
            <View className="gap-3">
              <QueryState
                query={upcoming}
                skeleton={<CardsSkeleton count={1} height="h-64" />}
                isEmpty={({ items }) => items.length === 0}
                empty={<AppText className="text-muted">{t.noUpcoming}</AppText>}
              >
                {({ items: [next, ...others] }) => (
                  <>
                    {next && (
                      <FadeInView>
                        <NextAppointmentCard appointment={next} />
                      </FadeInView>
                    )}
                    {others.length > 0 && (
                      <AppText variant="section" className="mt-4">
                        {t.upcoming}
                      </AppText>
                    )}
                    {others.map((appointment, index) => (
                      <FadeInView key={appointment.id} index={index + 1}>
                        <AppointmentCard appointment={appointment} />
                      </FadeInView>
                    ))}
                  </>
                )}
              </QueryState>
              <AppText variant="section" className="mt-4">
                {t.history}
              </AppText>
            </View>
          }
        />
      )}
      <Can permission="appointments.own.create">
        <ActionBar>
          <AppButton text={book} icon={CalendarPlusIcon} onPress={goToBook} />
        </ActionBar>
      </Can>
    </Screen>
  );
}
