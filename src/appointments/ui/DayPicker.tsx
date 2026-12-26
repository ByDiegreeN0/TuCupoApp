import dayjs from 'dayjs';
import { cn } from 'heroui-native/utils';
import { useState } from 'react';
import { Text, useWindowDimensions, View } from 'react-native';
import DateTimePicker, { type CalendarDay, type DateType } from 'react-native-ui-datepicker';

import { texts } from '@/shared/texts/es';
import { toDayKey, formatMonth, firstDayOfMonth, type DayKey } from '@/shared/utils/dates';
import { IconButton } from '@/shared/ui/IconButton';
import { CardsSkeleton } from '@/shared/ui/Skeletons';
import { QueryState } from '@/shared/ui/QueryState';
import { ForwardIcon, BackIcon } from '@/shared/ui/icons';
import { AppCard } from '@/shared/ui/AppCard';
import { AppText } from '@/shared/ui/AppText';

import { useBusinessHours } from '../application/queries';
import { isOpenOn, lastBookableDay } from '../domain/businessHours';

/** Heights at the normal font size. The weekday names grow with it; the days keep their height. */
const WEEKDAYS_HEIGHT = 25;
const DAYS_HEIGHT = 275;

const { calendar: t } = texts.appointments;

/** The calendar works with days without a time zone: only the "YYYY-MM-DD" it shows matters. */
const toKey = (date: DateType): DayKey => dayjs(date).format('YYYY-MM-DD');

/** The library marks the phone's day as today, which may not be the business's: days are drawn here. */
function Day({ day, today, selected }: { day: CalendarDay; today: DayKey; selected: boolean }) {
  const isToday = toKey(day.date) === today;
  return (
    <View
      testID={isToday ? 'today' : undefined}
      className={cn(
        'size-full items-center justify-center rounded-full',
        isToday && 'border border-field-border',
        selected && 'bg-accent',
        day.isDisabled && 'opacity-30',
      )}
    >
      <Text
        className={cn(
          'font-medium text-base text-foreground',
          selected && 'text-accent-foreground',
        )}
      >
        {day.text}
      </Text>
    </View>
  );
}

interface Props {
  value?: DayKey;
  onSelect: (day: DayKey) => void;
}

/** Calendar with closed, past and too distant days disabled. */
export function DayPicker({ value, onSelect }: Props) {
  const now = new Date();
  const today = toDayKey(now);
  const [month, setMonth] = useState(firstDayOfMonth(value ?? today));
  const weekdaysHeight = WEEKDAYS_HEIGHT * Math.max(1, useWindowDimensions().fontScale);
  const hasMonth = value !== undefined && firstDayOfMonth(value) === month;

  return (
    <QueryState query={useBusinessHours()} skeleton={<CardsSkeleton count={1} height="h-96" />}>
      {(businessHours) => (
        <AppCard>
          <View className="flex-row items-center justify-between pb-3">
            <IconButton
              icon={BackIcon}
              label={t.previousMonth}
              disabled={month <= firstDayOfMonth(today)}
              onPress={() => setMonth(firstDayOfMonth(month, -1))}
            />
            {/* It wraps with large fonts, so it never pushes the arrows out. */}
            <AppText
              variant="figure"
              className="flex-1 text-center text-2xl"
              accessibilityLiveRegion="polite"
            >
              {formatMonth(month)}
            </AppText>
            <IconButton
              icon={ForwardIcon}
              label={t.nextMonth}
              disabled={month >= firstDayOfMonth(lastBookableDay(now, businessHours))}
              onPress={() => setMonth(firstDayOfMonth(month, 1))}
            />
          </View>
          <DateTimePicker
            key={month}
            mode="single"
            locale="es"
            firstDayOfWeek={1}
            hideHeader
            weekdaysHeight={weekdaysHeight}
            containerHeight={DAYS_HEIGHT + weekdaysHeight}
            // The calendar opens on the month of `date`; without a chosen day it is only used for that.
            date={hasMonth ? value : month}
            minDate={today}
            maxDate={lastBookableDay(now, businessHours)}
            disabledDates={(date) => !isOpenOn(toKey(date), businessHours)}
            onChange={({ date }) => onSelect(toKey(date))}
            classNames={{ weekday_label: 'font-medium text-sm text-muted' }}
            components={{
              Day: (day) => (
                <Day day={day} today={today} selected={hasMonth && toKey(day.date) === value} />
              ),
            }}
          />
        </AppCard>
      )}
    </QueryState>
  );
}
