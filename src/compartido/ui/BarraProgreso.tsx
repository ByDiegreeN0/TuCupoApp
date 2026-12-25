import { View } from 'react-native';
import Animated from 'react-native-reanimated';

import { useTransicion } from './movimiento';

/** Avance de un proceso por pasos, de 0 a 1. */
export function BarraProgreso({ valor }: { valor: number }) {
  const transicion = useTransicion('width');
  return (
    <View
      className="mx-5 h-1 overflow-hidden rounded-full bg-surface-tertiary"
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 0, max: 100, now: Math.round(valor * 100) }}
    >
      <Animated.View
        className="h-full rounded-full bg-accent"
        style={[{ width: `${valor * 100}%` }, transicion]}
      />
    </View>
  );
}
