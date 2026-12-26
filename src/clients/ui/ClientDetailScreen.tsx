import { useLocalSearchParams } from 'expo-router';
import { useState, type ReactElement } from 'react';
import { View } from 'react-native';

import {
  APPOINTMENT_STATUSES,
  AppointmentCard,
  useAppointments,
  type AppointmentStatus,
} from '@/appointments';
import { texts } from '@/shared/texts/es';
import { toDayKey, formatRelativeDay, formatDate } from '@/shared/utils/dates';
import { FadeInView } from '@/shared/ui/FadeInView';
import { PersonAvatar } from '@/shared/ui/PersonAvatar';
import { DetailSkeleton } from '@/shared/ui/Skeletons';
import { QueryState } from '@/shared/ui/QueryState';
import { DataRow } from '@/shared/ui/DataRow';
import { PaginatedList } from '@/shared/ui/PaginatedList';
import { OptionRow } from '@/shared/ui/OptionRow';
import { Screen } from '@/shared/ui/Screen';
import { AppCard } from '@/shared/ui/AppCard';
import { AppText } from '@/shared/ui/AppText';

import { useClient } from '../application/queries';
import type { ClientDetails } from '../domain/client';

const t = texts.clients;
type Filter = AppointmentStatus | 'ALL';
const FILTERS: { value: Filter; text: string }[] = [
  { value: 'ALL', text: texts.appointments.filters.all },
  ...APPOINTMENT_STATUSES.map((value) => ({ value, text: texts.appointments.filters[value] })),
];

/** Client data (read only) and their appointment history. */
export function ClientDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const query = useClient(id);
  return (
    <Screen title={query.data?.name ?? t.title} back>
      <QueryState query={query} skeleton={<DetailSkeleton />}>
        {(client) => (
          <History
            clientId={id}
            onPullToRefresh={query.refetch}
            header={<ClientInfo client={client} />}
          />
        )}
      </QueryState>
    </Screen>
  );
}

interface HistoryProps {
  clientId: string;
  header: ReactElement;
  onPullToRefresh: () => Promise<unknown>;
}

function History({ clientId, header, onPullToRefresh }: HistoryProps) {
  const [filter, setFilter] = useState<Filter>('ALL');
  const appointments = useAppointments({
    clientId,
    status: filter === 'ALL' ? undefined : filter,
    order: 'desc',
  });
  return (
    <PaginatedList
      query={appointments}
      keyExtractor={(appointment) => appointment.id}
      draw={(appointment) => <AppointmentCard appointment={appointment} />}
      onPullToRefresh={() => Promise.all([onPullToRefresh(), appointments.refetch()])}
      empty={<AppText className="py-4 text-muted">{texts.appointments.noAppointments}</AppText>}
      header={
        <View className="gap-3">
          {header}
          <AppText variant="section" className="mt-4">
            {t.history}
          </AppText>
          <OptionRow
            options={FILTERS}
            value={filter}
            onChange={setFilter}
            label={t.filter}
            atEdge
          />
        </View>
      }
    />
  );
}

function ClientInfo({ client }: { client: ClientDetails }) {
  const { name, photo, email, phone, birthDate, registeredAt, notes } = client;
  const { totalVisits, lastVisit } = client;
  return (
    <FadeInView>
      <View className="gap-3">
        <View className="flex-row items-center gap-5 pb-2">
          <PersonAvatar name={name} photo={photo} size="lg" />
          <View accessible>
            <AppText variant="figure" className="text-5xl" maxFontSizeMultiplier={1.2}>
              {totalVisits}
            </AppText>
            <AppText variant="detail">{t.visits}</AppText>
          </View>
          <View accessible className="flex-1">
            <AppText variant="figure" className="text-2xl" numberOfLines={2}>
              {lastVisit ? formatRelativeDay(toDayKey(lastVisit), new Date()) : t.noVisits}
            </AppText>
            <AppText variant="detail">{t.lastVisit}</AppText>
          </View>
        </View>
        <AppCard className="divide-y divide-separator py-2">
          <DataRow label={t.email} value={email} />
          <DataRow label={t.phone} value={phone} />
          <DataRow label={t.birthDate} value={birthDate ? formatDate(birthDate) : t.noData} />
          <DataRow label={t.clientSince} value={formatDate(toDayKey(registeredAt))} />
          <DataRow label={t.notes} value={notes || t.noNotes} />
        </AppCard>
      </View>
    </FadeInView>
  );
}
