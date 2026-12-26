import type { PropsWithChildren } from 'react';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';

interface Props extends PropsWithChildren {
  /** There is an `ActionBar` that rises with the keyboard: the field must stay above it. */
  hasActionBar?: boolean;
}

/** Scrollable content that keeps the field being typed in visible. */
export function Form({ hasActionBar = false, children }: Props) {
  return (
    <KeyboardAwareScrollView
      bottomOffset={hasActionBar ? 150 : 110}
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={{ padding: 20, gap: 20, paddingBottom: 48, flexGrow: 1 }}
    >
      {children}
    </KeyboardAwareScrollView>
  );
}
