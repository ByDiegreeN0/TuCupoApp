import { Image } from 'expo-image';
import { launchImageLibraryAsync } from 'expo-image-picker';
import { Pressable, View } from 'react-native';

import { textos } from '@/compartido/textos/es';

import { Boton } from './Boton';
import { Icono } from './Icono';
import { IconoCamara } from './iconos';

interface Props {
  valor: string | null;
  alCambiar: (uri: string | null) => void;
  /** Proporción del recorte: [2, 1] para servicios, [1, 1] para personas. */
  proporcion: [number, number];
  etiqueta: string;
  redonda?: boolean;
}

/** Abre la galería del teléfono. No necesita permiso previo: el sistema muestra su propio selector. */
export function SelectorImagen({ valor, alCambiar, proporcion, etiqueta, redonda = false }: Props) {
  async function elegir() {
    const resultado = await launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: proporcion,
      quality: 0.7,
    });
    const [imagen] = resultado.assets ?? [];
    if (!resultado.canceled && imagen) alCambiar(imagen.uri);
  }

  return (
    <View className="items-center gap-2">
      <Pressable
        onPress={elegir}
        accessibilityRole="button"
        accessibilityLabel={`${etiqueta}. ${textos.comunes.elegirFoto}`}
        className={`items-center justify-center overflow-hidden bg-surface-secondary active:opacity-80 ${
          redonda ? 'size-28 rounded-full' : 'aspect-[2/1] w-full rounded-3xl'
        }`}
      >
        {valor ? (
          <Image
            source={{ uri: valor }}
            style={{ width: '100%', height: '100%' }}
            contentFit="cover"
          />
        ) : (
          <Icono icono={IconoCamara} tono="muted" tamano={32} />
        )}
      </Pressable>
      <View className="flex-row gap-2">
        <Boton texto={textos.comunes.elegirFoto} variante="ghost" tamano="md" onPress={elegir} />
        {valor && (
          <Boton
            texto={textos.comunes.quitarFoto}
            variante="ghost"
            tamano="md"
            onPress={() => alCambiar(null)}
          />
        )}
      </View>
    </View>
  );
}
