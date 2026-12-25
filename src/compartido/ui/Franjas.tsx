import { useThemeColor } from 'heroui-native/hooks';
import { StyleSheet, View } from 'react-native';
import Svg, { Defs, Pattern, Rect } from 'react-native-svg';
import { useCSSVariable } from 'uniwind';

/**
 * El adorno de la marca: aquí, las franjas de un poste de barbería. Es decorativo.
 * Otro negocio puede dibujar el suyo aquí, o devolver `null` para no tener.
 */
export function Franjas({ className }: { className?: string }) {
  const acento = useThemeColor('accent');
  const claro = String(useCSSVariable('--ilustracion-claro'));
  return (
    <View className={className} aria-hidden importantForAccessibility="no-hide-descendants">
      {/* Absoluto: así toma el alto del contenedor en vez de estirarlo. */}
      <Svg width="100%" height="100%" style={StyleSheet.absoluteFill}>
        <Defs>
          <Pattern
            id="franjas"
            patternUnits="userSpaceOnUse"
            width={26}
            height={26}
            patternTransform="rotate(-32)"
          >
            <Rect width={26} height={26} fill={acento} />
            <Rect width={26} height={12} fill={claro} />
          </Pattern>
        </Defs>
        <Rect width="100%" height="100%" fill="url(#franjas)" />
      </Svg>
    </View>
  );
}
