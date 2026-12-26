import { useThemeColor } from 'heroui-native/hooks';
import { View } from 'react-native';
import Animated from 'react-native-reanimated';

import { STATUS_LOOK } from '@/appointments';
import { texts } from '@/shared/texts/es';
import { withThousands } from '@/shared/utils/currency';
import { Icon } from '@/shared/ui/Icon';
import { useCssTransition } from '@/shared/ui/motion';
import { AppText } from '@/shared/ui/AppText';

import type { Totals } from '../domain/summary';

const t = texts.dashboard;

/** Same order and colors as the bars: it doubles as the chart's legend. */
export const PARTS = [
  { key: 'completed', status: 'COMPLETED' },
  { key: 'pending', status: 'PENDING' },
  { key: 'canceled', status: 'CANCELED' },
] as const;

export function usePartColors() {
  return useThemeColor([
    STATUS_LOOK.COMPLETED.tone,
    STATUS_LOOK.PENDING.tone,
    STATUS_LOOK.CANCELED.tone,
  ]);
}

export function PeriodTotals({ totals }: { totals: Totals }) {
  const colors = usePartColors();
  const transition = useCssTransition('flexGrow');
  return (
    <View className="gap-4">
      <View accessible className="flex-row items-baseline gap-3">
        <AppText variant="figure" className="text-7xl" maxFontSizeMultiplier={1.2}>
          {withThousands(totals.booked)}
        </AppText>
        <AppText className="text-muted">{t.booked(totals.booked)}</AppText>
      </View>
      {totals.booked > 0 && (
        <View className="h-2 flex-row gap-0.5 overflow-hidden rounded-full">
          {PARTS.map(({ key }, index) => (
            <Animated.View
              key={key}
              style={[{ flexGrow: totals[key], backgroundColor: colors[index] }, transition]}
            />
          ))}
        </View>
      )}
      <View className="flex-row gap-3">
        {PARTS.map(({ key, status }) => (
          <View key={key} accessible className="flex-1 gap-0.5">
            <View className="flex-row items-center gap-1.5">
              <Icon icon={STATUS_LOOK[status].icon} tone={STATUS_LOOK[status].tone} size={18} />
              <AppText variant="figure" className="text-2xl">
                {withThousands(totals[key])}
              </AppText>
            </View>
            <AppText variant="detail" numberOfLines={1} adjustsFontSizeToFit>
              {t[key]}
            </AppText>
          </View>
        ))}
      </View>
    </View>
  );
}
