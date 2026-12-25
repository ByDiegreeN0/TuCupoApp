import type { PropsWithChildren } from 'react';
import { View } from 'react-native';
import { KeyboardStickyView } from 'react-native-keyboard-controller';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

interface Props extends PropsWithChildren {
  /** true cuando debajo no hay pestañas y toca respetar el borde del teléfono. */
  alBorde?: boolean;
  /** Sube con el teclado: para formularios donde el botón debe seguir a la vista. */
  sobreTeclado?: boolean;
}

/** Acciones fijas al pie de la pantalla, siempre a la mano. */
export function BarraAcciones({ alBorde = false, sobreTeclado = false, children }: Props) {
  const { bottom } = useSafeAreaInsets();
  const barra = (
    <View
      className={`gap-2 border-t border-separator bg-background px-5 pt-3 ${
        alBorde ? 'pb-safe-offset-3' : 'pb-3'
      }`}
    >
      {children}
    </View>
  );
  if (!sobreTeclado) return barra;
  return <KeyboardStickyView offset={{ opened: bottom }}>{barra}</KeyboardStickyView>;
}
