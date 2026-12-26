import { useThemeColor, type ThemeColor } from 'heroui-native/hooks';
import type { LucideIcon } from 'lucide-react-native';

interface Props {
  icon: LucideIcon;
  tone?: ThemeColor;
  size?: number;
}

/** Icons are decorative: the accessible label goes on the control that contains them. */
export function Icon({ icon: Figure, tone = 'foreground', size = 20 }: Props) {
  const color = useThemeColor(tone);
  return <Figure size={size} color={color} strokeWidth={2} aria-hidden />;
}
