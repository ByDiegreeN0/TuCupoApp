import type { LucideIcon } from 'lucide-react-native';
import { Pressable } from 'react-native';

import { Icono } from './Icono';

interface Props {
  icono: LucideIcon;
  etiqueta: string;
  onPress: () => void;
  deshabilitado?: boolean;
}

export function BotonIcono({ icono, etiqueta, onPress, deshabilitado = false }: Props) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={etiqueta}
      accessibilityState={{ disabled: deshabilitado }}
      disabled={deshabilitado}
      onPress={onPress}
      className="size-12 items-center justify-center rounded-full bg-surface active:bg-surface-tertiary disabled:opacity-40"
    >
      <Icono icono={icono} tamano={22} />
    </Pressable>
  );
}
