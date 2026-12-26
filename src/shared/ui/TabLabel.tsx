import type { ColorValue } from 'react-native';

import { AppText } from './AppText';

interface Props {
  color: ColorValue;
  children: string;
}

/** Bottom bar name. It grows less than the rest: each tab has a quarter of the screen. */
export function TabLabel({ color, children }: Props) {
  return (
    <AppText
      className="font-semibold text-xs"
      style={{ color }}
      maxFontSizeMultiplier={1.3}
      numberOfLines={1}
    >
      {children}
    </AppText>
  );
}
