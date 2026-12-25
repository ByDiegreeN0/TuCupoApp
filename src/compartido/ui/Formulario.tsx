import type { PropsWithChildren } from 'react';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';

interface Props extends PropsWithChildren {
  /** Hay una `BarraAcciones` que sube con el teclado: el campo debe quedar por encima de ella. */
  conBarra?: boolean;
}

/** Contenido desplazable que mantiene visible el campo que se está escribiendo. */
export function Formulario({ conBarra = false, children }: Props) {
  return (
    <KeyboardAwareScrollView
      bottomOffset={conBarra ? 150 : 110}
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={{ padding: 20, gap: 20, paddingBottom: 48, flexGrow: 1 }}
    >
      {children}
    </KeyboardAwareScrollView>
  );
}
