import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';

import { Can } from '@/auth';
import { routes } from '@/shared/navigation/routes';
import { texts } from '@/shared/texts/es';
import { toDayKey, formatRelativeDay, formatDuration } from '@/shared/utils/dates';
import { formatCOP } from '@/shared/utils/currency';
import { FadeInView } from '@/shared/ui/FadeInView';
import { PersonAvatar } from '@/shared/ui/PersonAvatar';
import { ActionBar } from '@/shared/ui/ActionBar';
import { AppButton } from '@/shared/ui/AppButton';
import { DetailSkeleton } from '@/shared/ui/Skeletons';
import { QueryState } from '@/shared/ui/QueryState';
import { DataRow } from '@/shared/ui/DataRow';
import { Icon } from '@/shared/ui/Icon';
import { ForwardIcon, EditIcon } from '@/shared/ui/icons';
import { Screen } from '@/shared/ui/Screen';
import { AppCard } from '@/shared/ui/AppCard';
import { AppText } from '@/shared/ui/AppText';

import { useAppointment } from '../application/queries';
import type { AppointmentWithDetails } from '../domain/appointment';
import { canBeModified } from '../domain/rules';
import { CancelDialog } from './CancelDialog';
import { StatusDialog } from './StatusDialog';
import { StatusLabel } from './StatusLabel';
import { AppointmentHistory } from './AppointmentHistory';
import { BigTime } from './BigTime';

const { detail: t } = texts.appointments;

/** The same screen serves administration and the client: each block is shown by permission. */
export function AppointmentDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return (
    <Screen title={t.title} back>
      <QueryState query={useAppointment(id)} skeleton={<DetailSkeleton />}>
        {(appointment) => (
          <>
            <ContentBlock appointment={appointment} />
            {canBeModified(appointment) && <Actions appointmentId={appointment.id} />}
          </>
        )}
      </QueryState>
    </Screen>
  );
}

function ContentBlock({ appointment }: { appointment: AppointmentWithDetails }) {
  const { start, status, service, duration, price, description, cancellationReason } = appointment;
  return (
    <ScrollView contentContainerStyle={{ padding: 20, gap: 12, paddingBottom: 40 }}>
      <FadeInView>
        <StatusLabel status={status} />
        <AppText variant="figure" className="mt-2">
          {formatRelativeDay(toDayKey(start), new Date())}
        </AppText>
        <BigTime start={start} size="detail" />
      </FadeInView>
      <Can permission="appointments.read">
        <FadeInView index={1}>
          <ClientLink {...appointment.client} />
        </FadeInView>
      </Can>
      <FadeInView index={2}>
        <AppCard className="divide-y divide-separator py-2">
          <DataRow label={t.service} value={service.name} />
          <DataRow label={t.duration} value={formatDuration(duration)} />
          <DataRow label={t.price} value={formatCOP(price)} />
          <DataRow label={t.description} value={description || t.noDescription} />
          {status === 'CANCELED' && (
            <DataRow label={t.reason} value={cancellationReason ?? t.noReason} />
          )}
        </AppCard>
      </FadeInView>
      <FadeInView index={3}>
        <AppText variant="section" className="pb-4 pt-4">
          {t.history}
        </AppText>
        <AppointmentHistory changes={appointment.history} />
      </FadeInView>
    </ScrollView>
  );
}

function ClientLink({ id, name, phone, photo }: AppointmentWithDetails['client']) {
  const router = useRouter();
  return (
    <Pressable
      onPress={() => router.navigate(routes.client(id))}
      accessibilityRole="link"
      accessibilityLabel={`${t.client}: ${name}, ${phone}`}
      className="flex-row items-center gap-4 rounded-3xl bg-surface p-4 active:bg-surface-tertiary"
    >
      <PersonAvatar name={name} photo={photo} />
      <View className="flex-1">
        <AppText variant="title">{name}</AppText>
        <AppText variant="detail">{phone}</AppText>
      </View>
      <Icon icon={ForwardIcon} tone="muted" />
    </Pressable>
  );
}

function Actions({ appointmentId }: { appointmentId: string }) {
  const router = useRouter();
  const [openDialog, setOpenDialog] = useState<'status' | 'cancel' | null>(null);
  const close = () => setOpenDialog(null);

  return (
    <Can permission={['appointments.write', 'appointments.own.cancel']}>
      <ActionBar atEdge>
        <Can permission="appointments.write">
          <View className="flex-row gap-2">
            <AppButton
              text={t.edit}
              icon={EditIcon}
              variant="secondary"
              className="flex-1"
              onPress={() => router.navigate(routes.editAppointment(appointmentId))}
            />
            <AppButton
              text={t.changeStatus}
              className="flex-1"
              onPress={() => setOpenDialog('status')}
            />
          </View>
          <StatusDialog
            appointmentId={appointmentId}
            isOpen={openDialog === 'status'}
            onClose={close}
            onCancelAppointment={() => setOpenDialog('cancel')}
          />
        </Can>
        <AppButton text={t.cancel} variant="danger-soft" onPress={() => setOpenDialog('cancel')} />
        <CancelDialog
          appointmentId={appointmentId}
          isOpen={openDialog === 'cancel'}
          onClose={close}
        />
      </ActionBar>
    </Can>
  );
}
