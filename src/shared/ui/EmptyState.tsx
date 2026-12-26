import type { LucideIcon } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { View } from 'react-native';
import Animated, { useReducedMotion } from 'react-native-reanimated';

import { Icon } from './Icon';
import { staggeredEntering } from './motion';
import { AppText } from './AppText';

const float = {
  from: { transform: [{ translateY: 0 }] },
  to: { transform: [{ translateY: -7 }] },
};

/** Even, to end where it started. Lasts under 5 s: longer would require a pause button. */
const SWINGS = 4;

const POSITIONS = [
  {
    textClass: 'size-14 -mr-3 mt-7',
    background: 'bg-surface-tertiary',
    tone: 'foreground',
    rotation: '-10deg',
    size: 24,
  },
  {
    textClass: 'size-20 z-10',
    background: 'bg-accent',
    tone: 'accent-foreground',
    rotation: '0deg',
    size: 36,
  },
  {
    textClass: 'size-14 -ml-3 mt-7',
    background: 'bg-surface-tertiary',
    tone: 'foreground',
    rotation: '10deg',
    size: 24,
  },
] as const;

interface Props {
  /** Left, center and right. With only one, the center one is shown. */
  icons: [LucideIcon, LucideIcon, LucideIcon] | [LucideIcon];
  title: string;
  detail?: string;
  action?: ReactNode;
}

export function EmptyState({ icons, title, detail, action }: Props) {
  const reducedMotion = useReducedMotion();
  const visible = icons.length === 1 ? [POSITIONS[1]] : POSITIONS;
  return (
    <Animated.View entering={staggeredEntering()} className="items-center gap-2 px-8 py-10">
      <View className="mb-4 flex-row items-start justify-center">
        {visible.map(({ textClass, background, tone, rotation, size }, index) => (
          <Animated.View
            key={textClass}
            className={textClass}
            style={
              !reducedMotion && {
                animationName: float,
                animationDuration: 1000,
                animationDelay: index * 200,
                animationIterationCount: SWINGS,
                animationDirection: 'alternate',
                animationTimingFunction: 'ease-in-out',
              }
            }
          >
            <View
              className={`size-full items-center justify-center rounded-3xl ${background}`}
              style={{ transform: [{ rotate: rotation }] }}
            >
              <Icon icon={icons[index] ?? icons[0]} size={size} tone={tone} />
            </View>
          </Animated.View>
        ))}
      </View>
      <AppText variant="section" className="text-center">
        {title}
      </AppText>
      {detail && (
        <AppText variant="body" className="text-center text-muted">
          {detail}
        </AppText>
      )}
      {action && <View className="mt-4 w-full">{action}</View>}
    </Animated.View>
  );
}
