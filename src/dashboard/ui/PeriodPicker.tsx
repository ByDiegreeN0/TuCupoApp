import { View } from 'react-native';

import { texts } from '@/shared/texts/es';
import { IconButton } from '@/shared/ui/IconButton';
import { ForwardIcon, BackIcon, CalendarIcon } from '@/shared/ui/icons';
import { OptionRow } from '@/shared/ui/OptionRow';
import { AppText } from '@/shared/ui/AppText';

import { containsToday, shiftPeriod, currentPeriod, periodTitle } from '../domain/period';
import type { Period, PeriodType } from '../domain/summary';

const t = texts.dashboard;
const TYPES = (['DAY', 'MONTH', 'YEAR'] as const).map((value) => ({
  value,
  text: t.periods[value],
}));

interface Props {
  period: Period;
  onChange: (period: Period) => void;
}

/** Day, month or year, with arrows to move and a shortcut back to today. */
export function PeriodPicker({ period, onChange }: Props) {
  const now = new Date();
  const includesToday = containsToday(period, now);
  // When looking at the present, changing the type keeps showing the present.
  const changeType = (type: PeriodType) =>
    onChange(includesToday ? currentPeriod(type, now) : { ...period, type });

  return (
    <View className="gap-3 px-5 pb-2 pt-1">
      <View className="flex-row items-center justify-between">
        <OptionRow options={TYPES} value={period.type} onChange={changeType} label={t.groupBy} />
        <IconButton
          icon={CalendarIcon}
          label={t.current}
          disabled={includesToday}
          onPress={() => onChange(currentPeriod(period.type, now))}
        />
      </View>
      <View className="flex-row items-center gap-2">
        <IconButton
          icon={BackIcon}
          label={t.previous}
          onPress={() => onChange(shiftPeriod(period, -1))}
        />
        <AppText
          variant="figure"
          className="flex-1 text-center text-2xl"
          accessibilityLiveRegion="polite"
          numberOfLines={1}
          adjustsFontSizeToFit
        >
          {periodTitle(period, now)}
        </AppText>
        <IconButton
          icon={ForwardIcon}
          label={t.next}
          onPress={() => onChange(shiftPeriod(period, 1))}
        />
      </View>
    </View>
  );
}
