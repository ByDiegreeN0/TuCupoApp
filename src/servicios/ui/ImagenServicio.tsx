import { Image } from 'expo-image';
import { View } from 'react-native';

import { Icono } from '@/compartido/ui/Icono';
import { IconoServicios } from '@/compartido/ui/iconos';

/** Imagen del servicio, o las tijeras de la marca si no tiene. El tamaño se define con className. */
export function ImagenServicio({ uri, className }: { uri: string | null; className: string }) {
  return (
    <View
      className={`items-center justify-center overflow-hidden bg-surface-tertiary ${className}`}
    >
      {uri ? (
        <Image
          source={{ uri }}
          style={{ width: '100%', height: '100%' }}
          contentFit="cover"
          transition={200}
          accessible={false}
        />
      ) : (
        <Icono icono={IconoServicios} tono="muted" tamano={28} />
      )}
    </View>
  );
}
