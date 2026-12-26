import { useMemo, useState } from 'react';
import { View } from 'react-native';

import { AppointmentCard, useAppointments } from '@/appointments';
import { texts } from '@/shared/texts/es';
import { FadeInView } from '@/shared/ui/FadeInView';
import { Bone } from '@/shared/ui/Skeletons';
import { QueryState } from '@/shared/ui/QueryState';
import { ErrorState } from '@/shared/ui/ErrorState';
import { EmptyState } from '@/shared/ui/EmptyState';
import { CalendarIcon } from '@/shared/ui/icons';
import { PaginatedList } from '@/shared/ui/PaginatedList';
import { Screen } from '@/shared/ui/Screen';
import { AppCard } from '@/shared/ui/AppCard';
import { AppText } from '@/shared/ui/AppText';

import { useSummary } from '../application/useSummary';
import { periodQuery, currentPeriod } from '../domain/period';
import type { Period } from '../domain/summary';
import { AppointmentsChart } from './AppointmentsChart';
import { PeriodPicker } from './PeriodPicker';
import { PeriodTotals } from './PeriodTotals';

const t = texts.dashboard;

export function DashboardScreen() {
  const [period, setPeriod] = useState<Period>(() => currentPeriod('DAY', new Date()));
  const query = useMemo(() => periodQuery(period), [period]);
  const { from, to } = query;
  const isDay = period.type === 'DAY';
  const summary = useSummary(query);
  // A day reads like a schedule, from first to last appointment; the rest, from newest to oldest.
  const appointments = useAppointments({ from, to, order: isDay ? 'asc' : 'desc' });
  const refresh = () => Promise.all([summary.refetch(), appointments.refetch()]);

  return (
    <Screen title={t.title}>
      <PeriodPicker period={period} onChange={setPeriod} />
      {summary.isError && !summary.data ? (
        <View className="flex-1 justify-center">
          <ErrorState
            error={summary.error}
            retrying={summary.isFetching}
            onRetry={() => void refresh()}
          />
        </View>
      ) : (
        <PaginatedList
          query={appointments}
          keyExtractor={({ id }) => id}
          draw={(appointment) => (
            <AppointmentCard appointment={appointment} showClient hideDay={isDay} />
          )}
          onPullToRefresh={refresh}
          empty={<EmptyState icons={[CalendarIcon]} title={t.emptyTitle} detail={t.emptyDetail} />}
          header={
            <View className="gap-3">
              <QueryState query={summary} skeleton={<Bone className="h-120 w-full" />}>
                {({ totals, series }) => (
                  <FadeInView key={`${period.type}-${period.anchor}`}>
                    <AppCard className="gap-6">
                      <PeriodTotals totals={totals} />
                      {totals.booked > 0 && <AppointmentsChart series={series} period={period} />}
                    </AppCard>
                  </FadeInView>
                )}
              </QueryState>
              {appointments.data?.total !== 0 && (
                <AppText variant="section" className="mt-4">
                  {t.list}
                </AppText>
              )}
            </View>
          }
        />
      )}
    </Screen>
  );
}
