import { useThemeColor } from 'heroui-native/hooks';
import type { LucideIcon } from 'lucide-react-native';
import Animated from 'react-native-reanimated';

import { Icono } from './Icono';
import { useTransicion } from './movimiento';

/** Ícono de la barra inferior. La pestaña activa se marca con forma y color, no solo color. */
export function IconoPestana({ icono, activa }: { icono: LucideIcon; activa: boolean }) {
  const acento = useThemeColor('accent');
  const transicion = useTransicion(['backgroundColor', 'width']);
  return (
    <Animated.View
      className="h-8 items-center justify-center rounded-full"
      style={[
        { width: activa ? 56 : 32, backgroundColor: activa ? acento : 'transparent' },
        transicion,
      ]}
    >
      <Icono icono={icono} tono={activa ? 'accent-foreground' : 'muted'} tamano={22} />
    </Animated.View>
  );
}
