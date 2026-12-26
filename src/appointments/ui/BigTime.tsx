import { View } from 'react-native';

import { timeParts } from '@/shared/utils/dates';
import { AppText } from '@/shared/ui/AppText';

const SIZES = {
  list: { time: 'text-3xl', period: 'text-sm' },
  detail: { time: 'text-8xl', period: 'text-3xl' },
} as const;

interface Props {
  start: string;
  size: keyof typeof SIZES;
  /** Text color. */
  className?: string;
}

/** The appointment's time, the protagonist across the app. */
export function BigTime({ start, size, className = 'text-foreground' }: Props) {
  const { time, period } = timeParts(start);
  const classes = SIZES[size];
  return (
    <View className="flex-row items-baseline gap-1.5">
      <AppText
        variant="figure"
        className={`${classes.time} ${className}`}
        maxFontSizeMultiplier={1.2}
      >
        {time}
      </AppText>
      <AppText
        variant="figure"
        className={`${classes.period} ${className}`}
        maxFontSizeMultiplier={1.2}
      >
        {period}
      </AppText>
    </View>
  );
}
