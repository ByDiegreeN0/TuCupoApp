import { useThemeColor } from 'heroui-native/hooks';
import { useReducedMotion } from 'react-native-reanimated';

/** Shared Stack options: no native header and the brand's background. */
export function useStackOptions() {
  const background = useThemeColor('background');
  const reducedMotion = useReducedMotion();
  return {
    headerShown: false,
    contentStyle: { backgroundColor: background },
    animation: reducedMotion ? 'none' : 'slide_from_right',
    animationDuration: 250,
  } as const;
}

export function useTabsOptions() {
  const [background, border, active, inactive] = useThemeColor([
    'surface',
    'border',
    'foreground',
    'muted',
  ]);
  return {
    headerShown: false,
    tabBarActiveTintColor: active,
    tabBarInactiveTintColor: inactive,
    tabBarHideOnKeyboard: true,
    tabBarStyle: { backgroundColor: background, borderTopColor: border },
    tabBarItemStyle: { minHeight: 48 },
  } as const;
}
