import type { LucideIcon } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { View } from 'react-native';
import Animated, { useReducedMotion } from 'react-native-reanimated';

import { Icono } from './Icono';
import { entradaEscalonada } from './movimiento';
import { Texto } from './Texto';

const flotar = {
  from: { transform: [{ translateY: 0 }] },
  to: { transform: [{ translateY: -7 }] },
};

/** Par, para terminar donde empezó. Dura menos de 5 s: más tiempo exigiría un botón de pausa. */
const VAIVENES = 4;

const POSICIONES = [
  { clase: 'size-14 -mr-3 mt-7', fondo: 'bg-surface-tertiary', giro: '-10deg', tamano: 24 },
  { clase: 'size-20 z-10', fondo: 'bg-accent', giro: '0deg', tamano: 36 },
  { clase: 'size-14 -ml-3 mt-7', fondo: 'bg-surface-tertiary', giro: '10deg', tamano: 24 },
] as const;

interface Props {
  /** Izquierda, centro y derecha. Con uno solo se muestra el del centro. */
  iconos: [LucideIcon, LucideIcon, LucideIcon] | [LucideIcon];
  titulo: string;
  detalle?: string;
  accion?: ReactNode;
}

export function EstadoVacio({ iconos, titulo, detalle, accion }: Props) {
  const reducido = useReducedMotion();
  const visibles = iconos.length === 1 ? [POSICIONES[1]] : POSICIONES;
  return (
    <Animated.View entering={entradaEscalonada()} className="items-center gap-2 px-8 py-10">
      <View className="mb-4 flex-row items-start justify-center">
        {visibles.map(({ clase, fondo, giro, tamano }, indice) => (
          <Animated.View
            key={clase}
            className={clase}
            style={
              !reducido && {
                animationName: flotar,
                animationDuration: 1000,
                animationDelay: indice * 200,
                animationIterationCount: VAIVENES,
                animationDirection: 'alternate',
                animationTimingFunction: 'ease-in-out',
              }
            }
          >
            <View
              className={`size-full items-center justify-center rounded-3xl ${fondo}`}
              style={{ transform: [{ rotate: giro }] }}
            >
              <Icono icono={iconos[indice] ?? iconos[0]} tamano={tamano} tono="accent-foreground" />
            </View>
          </Animated.View>
        ))}
      </View>
      <Texto variante="seccion" className="text-center">
        {titulo}
      </Texto>
      {detalle && (
        <Texto variante="cuerpo" className="text-center text-muted">
          {detalle}
        </Texto>
      )}
      {accion && <View className="mt-4 w-full">{accion}</View>}
    </Animated.View>
  );
}
