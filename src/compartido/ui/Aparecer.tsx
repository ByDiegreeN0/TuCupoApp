import type { PropsWithChildren } from 'react';
import Animated from 'react-native-reanimated';

import { entradaEscalonada } from './movimiento';

/** Entrada suave para elementos de lista y secciones. */
export function Aparecer({ indice, children }: PropsWithChildren<{ indice?: number }>) {
  return <Animated.View entering={entradaEscalonada(indice)}>{children}</Animated.View>;
}
