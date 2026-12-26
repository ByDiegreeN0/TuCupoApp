import type { ReactNode } from 'react';
import { View } from 'react-native';

import { errorCodeOf } from '@/shared/domain/errors';
import { texts } from '@/shared/texts/es';
import { formatTime, minutesOfDay } from '@/shared/utils/dates';
import { FadeInView } from '@/shared/ui/FadeInView';
import { CardsSkeleton } from '@/shared/ui/Skeletons';
import { QueryState } from '@/shared/ui/QueryState';
import { EmptyState } from '@/shared/ui/EmptyState';
import { PendingIcon } from '@/shared/ui/icons';
import { OptionPill } from '@/shared/ui/OptionRow';
import { AppText } from '@/shared/ui/AppText';

import { useAvailability } from '../application/queries';
import type { AvailabilityQuery } from '../domain/AppointmentRepository';
import { isServiceGone } from '../domain/booking';

const { booking: t } = texts.appointments;
const NOON = 12 * 60;

interface Props extends Partial<AvailabilityQuery> {
  value?: string;
  onSelect: (start: string) => void;
  /** What to offer when that day has no times left. */
  emptyAction?: ReactNode;
  /** What to show if the service stopped being offered. */
  serviceGone?: ReactNode;
}

/** Free times of the day, split into morning and afternoon. */
export function TimePicker({ value, onSelect, emptyAction, serviceGone, ...query }: Props) {
  const availability = useAvailability(query);
  if (serviceGone && isServiceGone(errorCodeOf(availability.error))) return serviceGone;
  return (
    <QueryState
      query={availability}
      skeleton={<CardsSkeleton count={3} height="h-14" />}
      isEmpty={(times) => times.length === 0}
      empty={
        <EmptyState
          icons={[PendingIcon]}
          title={t.noTimesTitle}
          detail={t.noTimesDetail}
          action={emptyAction}
        />
      }
    >
      {(times) => {
        const groups = [
          { title: t.morning, times: times.filter((time) => minutesOfDay(time) < NOON) },
          { title: t.afternoon, times: times.filter((time) => minutesOfDay(time) >= NOON) },
        ];
        return (
          <View className="gap-5">
            {groups.map(
              (group, index) =>
                group.times.length > 0 && (
                  <FadeInView key={group.title} index={index}>
                    <AppText variant="title" className="pb-3">
                      {group.title}
                    </AppText>
                    <View
                      className="flex-row flex-wrap gap-2"
                      accessibilityRole="radiogroup"
                      accessibilityLabel={group.title}
                    >
                      {group.times.map((time) => (
                        <OptionPill
                          key={time}
                          text={formatTime(time)}
                          selected={time === value}
                          onPress={() => onSelect(time)}
                        />
                      ))}
                    </View>
                  </FadeInView>
                ),
            )}
          </View>
        );
      }}
    </QueryState>
  );
}
