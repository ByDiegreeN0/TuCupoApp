import type { PropsWithChildren } from 'react';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';

/** Contenido desplazable que mantiene visible el campo que se está escribiendo. */
export function Formulario({ children }: PropsWithChildren) {
  return (
    <KeyboardAwareScrollView
      bottomOffset={110}
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={{ padding: 20, gap: 20, paddingBottom: 48, flexGrow: 1 }}
    >
      {children}
    </KeyboardAwareScrollView>
  );
}
