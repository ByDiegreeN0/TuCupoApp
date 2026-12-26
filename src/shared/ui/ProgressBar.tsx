import { View } from 'react-native';
import Animated from 'react-native-reanimated';

import { useCssTransition } from './motion';

/** Progress of a multi-step process, from 0 to 1. */
export function ProgressBar({ value }: { value: number }) {
  const transition = useCssTransition('width');
  return (
    <View
      className="mx-5 h-1 overflow-hidden rounded-full bg-surface-tertiary"
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 0, max: 100, now: Math.round(value * 100) }}
    >
      <Animated.View
        className="h-full rounded-full bg-accent"
        style={[{ width: `${value * 100}%` }, transition]}
      />
    </View>
  );
}
