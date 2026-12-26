import { useRouter } from 'expo-router';
import { Pressable } from 'react-native';

import { routes } from '@/shared/navigation/routes';
import { texts } from '@/shared/texts/es';
import { toDayKey, formatRelativeDay, formatDuration, formatTime } from '@/shared/utils/dates';
import { AppText } from '@/shared/ui/AppText';

import type { AppointmentWithDetails } from '../domain/appointment';
import { BigTime } from './BigTime';

/** The client's next appointment: the first thing people look for when opening the app. */
export function NextAppointmentCard({ appointment }: { appointment: AppointmentWithDetails }) {
  const router = useRouter();
  const { id, start, service, duration } = appointment;
  const day = formatRelativeDay(toDayKey(start), new Date());
  const { next } = texts.appointments.home;

  return (
    <Pressable
      onPress={() => router.navigate(routes.appointment(id))}
      accessibilityRole="button"
      accessibilityLabel={[next, service.name, day, formatTime(start)].join(', ')}
      className="rounded-4xl bg-accent p-6 active:opacity-90"
    >
      <AppText className="font-medium text-accent-foreground">{next}</AppText>
      <AppText variant="figure" className="mt-3 text-accent-foreground">
        {day}
      </AppText>
      <BigTime start={start} size="detail" className="text-accent-foreground" />
      <AppText variant="title" className="mt-2 text-lg text-accent-foreground">
        {service.name}
      </AppText>
      <AppText className="text-accent-foreground">{formatDuration(duration)}</AppText>
    </Pressable>
  );
}
