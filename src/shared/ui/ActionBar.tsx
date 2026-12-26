import type { PropsWithChildren } from 'react';
import { View } from 'react-native';
import { KeyboardStickyView } from 'react-native-keyboard-controller';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

interface Props extends PropsWithChildren {
  /** true when there are no tabs below and the phone's edge must be respected. */
  atEdge?: boolean;
  /** Rises with the keyboard: for forms whose button must stay in view. */
  aboveKeyboard?: boolean;
}

/** Actions fixed at the bottom of the screen, always at hand. */
export function ActionBar({ atEdge = false, aboveKeyboard = false, children }: Props) {
  const { bottom } = useSafeAreaInsets();
  const bar = (
    <View
      className={`gap-2 border-t border-separator bg-background px-5 pt-3 ${
        atEdge ? 'pb-safe-offset-3' : 'pb-3'
      }`}
    >
      {children}
    </View>
  );
  if (!aboveKeyboard) return bar;
  return <KeyboardStickyView offset={{ opened: bottom }}>{bar}</KeyboardStickyView>;
}
