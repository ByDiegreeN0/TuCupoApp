import { useRouter } from 'expo-router';
import { Pressable, View } from 'react-native';

import { routes } from '@/shared/navigation/routes';
import { texts } from '@/shared/texts/es';
import { toDayKey, formatRelativeDay, formatTime } from '@/shared/utils/dates';
import { AppText } from '@/shared/ui/AppText';

import type { AppointmentWithDetails } from '../domain/appointment';
import { StatusLabel } from './StatusLabel';
import { BigTime } from './BigTime';

interface Props {
  appointment: AppointmentWithDetails;
  /** Administration needs to know whose appointment it is; the client already knows. */
  showClient?: boolean;
  /** Within a single day the date is redundant. */
  hideDay?: boolean;
}

/** Appointment in a list. Opens the detail. */
export function AppointmentCard({ appointment, showClient = false, hideDay = false }: Props) {
  const router = useRouter();
  const { id, start, service, client, status } = appointment;
  const day = formatRelativeDay(toDayKey(start), new Date());
  const title = showClient ? client.name : service.name;
  const details = [showClient && service.name, !hideDay && day].filter(Boolean);

  return (
    <Pressable
      onPress={() => router.navigate(routes.appointment(id))}
      accessibilityRole="button"
      accessibilityLabel={[
        title,
        ...details,
        formatTime(start),
        texts.appointments.statuses[status],
      ].join(', ')}
      className="flex-row items-center gap-4 rounded-3xl bg-surface p-4 active:bg-surface-tertiary"
    >
      <View className="w-24">
        <BigTime
          start={start}
          size="list"
          className={status === 'CANCELED' ? 'text-muted line-through' : undefined}
        />
      </View>
      <View className="flex-1 gap-0.5">
        <AppText variant="title" numberOfLines={1}>
          {title}
        </AppText>
        {details.map((detail) => (
          <AppText key={String(detail)} variant="detail" numberOfLines={1}>
            {detail}
          </AppText>
        ))}
        <StatusLabel status={status} />
      </View>
    </Pressable>
  );
}
