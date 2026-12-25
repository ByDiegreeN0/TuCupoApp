import { useThemeColor } from 'heroui-native/hooks';
import { Pressable, ScrollView } from 'react-native';
import Animated from 'react-native-reanimated';

import { useTransicion } from './movimiento';
import { Texto } from './Texto';

interface OpcionProps {
  texto: string;
  elegida: boolean;
  onPress: () => void;
}

/** Píldora seleccionable de 48 px. El color cambia con una transición CSS. */
export function Opcion({ texto, elegida, onPress }: OpcionProps) {
  const [elegidaFondo, normalFondo] = useThemeColor(['accent', 'surface-secondary']);
  const transicion = useTransicion('backgroundColor');
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="radio"
      accessibilityLabel={texto}
      accessibilityState={{ checked: elegida }}
    >
      <Animated.View
        className="min-h-12 items-center justify-center rounded-full px-5"
        style={[{ backgroundColor: elegida ? elegidaFondo : normalFondo }, transicion]}
      >
        <Texto variante="titulo" className={elegida ? 'text-accent-foreground' : 'text-foreground'}>
          {texto}
        </Texto>
      </Animated.View>
    </Pressable>
  );
}

interface OpcionesProps<T extends string> {
  opciones: readonly { valor: T; texto: string }[];
  valor: T;
  alCambiar: (valor: T) => void;
  etiqueta: string;
}

/** Fila de filtros que se desplaza en horizontal. */
export function Opciones<T extends string>({ opciones, valor, alCambiar, etiqueta }: OpcionesProps<T>) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      accessibilityRole="radiogroup"
      accessibilityLabel={etiqueta}
      contentContainerClassName="gap-2"
    >
      {opciones.map((opcion) => (
        <Opcion
          key={opcion.valor}
          texto={opcion.texto}
          elegida={opcion.valor === valor}
          onPress={() => alCambiar(opcion.valor)}
        />
      ))}
    </ScrollView>
  );
}
