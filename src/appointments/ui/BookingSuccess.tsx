import { View } from 'react-native';
import Animated, { FadeIn, FadeInDown, ZoomIn } from 'react-native-reanimated';

import { texts } from '@/shared/texts/es';
import { toDayKey, formatRelativeDay, formatTime } from '@/shared/utils/dates';
import { AppButton } from '@/shared/ui/AppButton';
import { Stripes } from '@/shared/ui/Stripes';
import { Icon } from '@/shared/ui/Icon';
import { CheckIcon } from '@/shared/ui/icons';
import { DURATION } from '@/shared/ui/motion';
import { AppText } from '@/shared/ui/AppText';

import type { AppointmentWithDetails } from '../domain/appointment';

const { booking: t } = texts.appointments;

interface Props {
  appointment: AppointmentWithDetails;
  onView: () => void;
  onExit: () => void;
}

/** End of the booking: the brand's seal appears, then the check mark and finally the details. */
export function BookingSuccess({ appointment, onView, onExit }: Props) {
  const day = formatRelativeDay(toDayKey(appointment.start), new Date()).toLowerCase();
  const spoken = /^(hoy|mañana)/.test(day) ? day : `el ${day}`;
  return (
    <View className="flex-1 bg-background px-5 pb-safe-offset-5 pt-safe">
      <View className="flex-1 items-center justify-center gap-2" accessibilityLiveRegion="polite">
        <Animated.View
          entering={ZoomIn.duration(DURATION.slow)}
          className="mb-6 size-36 items-center justify-center overflow-hidden rounded-full"
        >
          <Stripes className="absolute inset-0" />
          <View className="size-28 items-center justify-center rounded-full bg-background">
            <Animated.View entering={ZoomIn.duration(DURATION.slow).delay(DURATION.fast)}>
              <Icon icon={CheckIcon} tone="success" size={56} />
            </Animated.View>
          </View>
        </Animated.View>
        <Animated.View
          entering={FadeInDown.duration(DURATION.slow).delay(DURATION.slow)}
          className="items-center gap-2"
        >
          <AppText variant="screen" className="text-center text-5xl">
            {t.successTitle}
          </AppText>
          <AppText className="text-center text-lg text-muted">
            {t.successDetail(spoken, formatTime(appointment.start))}
          </AppText>
        </Animated.View>
      </View>
      <Animated.View
        entering={FadeIn.duration(DURATION.slow).delay(DURATION.slow * 2)}
        className="gap-2"
      >
        <AppButton text={t.viewAppointment} onPress={onView} />
        <AppButton text={t.goHome} variant="ghost" onPress={onExit} />
      </Animated.View>
    </View>
  );
}
