import type { ThemeColor } from 'heroui-native/hooks';
import type { LucideIcon } from 'lucide-react-native';
import { View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';

import { textos } from '@/compartido/textos/es';
import { Icono } from '@/compartido/ui/Icono';
import { IconoCancelada, IconoCompletada, IconoPendiente } from '@/compartido/ui/iconos';
import { DURACION } from '@/compartido/ui/movimiento';
import { Texto } from '@/compartido/ui/Texto';

import type { EstadoCita } from '../dominio/cita';

/** Cada estado se distingue por ícono y texto, además del color. */
export const ASPECTO_ESTADO: Record<
  EstadoCita,
  { icono: LucideIcon; tono: ThemeColor; clase: string }
> = {
  PENDIENTE: { icono: IconoPendiente, tono: 'warning', clase: 'text-warning' },
  COMPLETADA: { icono: IconoCompletada, tono: 'success', clase: 'text-success' },
  CANCELADA: { icono: IconoCancelada, tono: 'muted', clase: 'text-muted' },
};

export function EtiquetaEstado({ estado }: { estado: EstadoCita }) {
  const { icono, tono, clase } = ASPECTO_ESTADO[estado];
  return (
    // La clave hace que el cambio de estado entre con una transición suave.
    <Animated.View key={estado} entering={FadeIn.duration(DURACION.lenta)}>
      <View className="flex-row items-center gap-1.5">
        <Icono icono={icono} tono={tono} tamano={16} />
        <Texto className={`text-sm font-medium ${clase}`}>{textos.citas.estados[estado]}</Texto>
      </View>
    </Animated.View>
  );
}
