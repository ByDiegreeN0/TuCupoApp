import { useRouter } from 'expo-router';
import type { PropsWithChildren, ReactNode } from 'react';
import { View } from 'react-native';

import { textos } from '@/compartido/textos/es';

import { BotonIcono } from './BotonIcono';
import { IconoAtras } from './iconos';
import { Texto } from './Texto';

interface Props extends PropsWithChildren {
  titulo: string;
  detalle?: string;
  /** Muestra la flecha. Acepta una acción propia, por ejemplo el paso anterior. */
  atras?: boolean | (() => void);
  accion?: ReactNode;
}

/** Vuelve atrás; si se llegó por un enlace directo, va al inicio. */
export function useVolver() {
  const router = useRouter();
  return () => (router.canGoBack() ? router.back() : router.replace('/'));
}

export function Pantalla({ titulo, detalle, atras = false, accion, children }: Props) {
  const volver = useVolver();
  return (
    <View className="flex-1 bg-background pt-safe">
      <View className="min-h-16 flex-row items-center gap-3 px-5 py-2">
        {atras && (
          <BotonIcono
            icono={IconoAtras}
            etiqueta={textos.comunes.volver}
            onPress={typeof atras === 'function' ? atras : volver}
          />
        )}
        <View className="flex-1">
          <Texto variante={atras ? 'seccion' : 'pantalla'} numberOfLines={2}>
            {titulo}
          </Texto>
          {detalle && <Texto variante="detalle">{detalle}</Texto>}
        </View>
        {accion}
      </View>
      {children}
    </View>
  );
}
