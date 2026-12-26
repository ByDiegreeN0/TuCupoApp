import type { PropsWithChildren } from 'react';
import Animated from 'react-native-reanimated';

import { staggeredEntering } from './motion';

/** Soft entrance for list items and sections. */
export function FadeInView({ index, children }: PropsWithChildren<{ index?: number }>) {
  return <Animated.View entering={staggeredEntering(index)}>{children}</Animated.View>;
}
