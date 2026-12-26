import { View } from 'react-native';

import { texts } from '@/shared/texts/es';
import { toDayKey, formatRelativeDay, formatTime } from '@/shared/utils/dates';
import { AppText } from '@/shared/ui/AppText';

import type { AppointmentChange } from '../domain/appointment';

const { actions, detail: t } = texts.appointments;

/** Changes to the appointment, from newest to oldest. */
export function AppointmentHistory({ changes }: { changes: AppointmentChange[] }) {
  const recent = [...changes].reverse();
  return (
    <View>
      {recent.map(({ date, action, author, detail }, index) => (
        <View key={`${date}-${action}`} accessible className="flex-row gap-4">
          <View className="items-center pt-2">
            <View
              className={`size-2.5 rounded-full ${index === 0 ? 'bg-accent' : 'bg-field-border'}`}
            />
            {index < recent.length - 1 && <View className="w-px flex-1 bg-separator" />}
          </View>
          <View className="flex-1 pb-5">
            <AppText variant="title">{actions[action]}</AppText>
            {detail && <AppText>{detail}</AppText>}
            <AppText variant="detail">
              {formatRelativeDay(toDayKey(date), new Date())}, {formatTime(date)}
            </AppText>
            <AppText variant="detail">{t.by(author)}</AppText>
          </View>
        </View>
      ))}
    </View>
  );
}
