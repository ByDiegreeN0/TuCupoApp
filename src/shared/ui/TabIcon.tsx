import { useThemeColor } from 'heroui-native/hooks';
import type { LucideIcon } from 'lucide-react-native';
import Animated from 'react-native-reanimated';

import { Icon } from './Icon';
import { useCssTransition } from './motion';

/** Bottom bar icon. The active tab is marked with shape and color, not color alone. */
export function TabIcon({ icon, active }: { icon: LucideIcon; active: boolean }) {
  const accentColor = useThemeColor('accent');
  const transition = useCssTransition(['backgroundColor', 'width']);
  return (
    <Animated.View
      className="h-8 items-center justify-center rounded-full"
      style={[
        { width: active ? 56 : 32, backgroundColor: active ? accentColor : 'transparent' },
        transition,
      ]}
    >
      <Icon icon={icon} tone={active ? 'accent-foreground' : 'muted'} size={22} />
    </Animated.View>
  );
}
