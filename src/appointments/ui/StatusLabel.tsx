import type { ThemeColor } from 'heroui-native/hooks';
import type { LucideIcon } from 'lucide-react-native';
import { View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';

import { texts } from '@/shared/texts/es';
import { Icon } from '@/shared/ui/Icon';
import { CanceledIcon, CompletedIcon, PendingIcon } from '@/shared/ui/icons';
import { DURATION } from '@/shared/ui/motion';
import { AppText } from '@/shared/ui/AppText';

import type { AppointmentStatus } from '../domain/appointment';

/** Each status is told apart by icon and text, besides color. */
export const STATUS_LOOK: Record<
  AppointmentStatus,
  { icon: LucideIcon; tone: ThemeColor; textClass: string }
> = {
  PENDING: { icon: PendingIcon, tone: 'warning', textClass: 'text-warning' },
  COMPLETED: { icon: CompletedIcon, tone: 'success', textClass: 'text-success' },
  CANCELED: { icon: CanceledIcon, tone: 'muted', textClass: 'text-muted' },
};

export function StatusLabel({ status }: { status: AppointmentStatus }) {
  const { icon, tone, textClass } = STATUS_LOOK[status];
  return (
    // The key makes the status change enter with a smooth transition.
    <Animated.View key={status} entering={FadeIn.duration(DURATION.slow)}>
      <View className="flex-row items-center gap-1.5">
        <Icon icon={icon} tone={tone} size={16} />
        <AppText className={`text-sm font-medium ${textClass}`}>
          {texts.appointments.statuses[status]}
        </AppText>
      </View>
    </Animated.View>
  );
}
