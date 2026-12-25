import { useThemeColor } from 'heroui-native/hooks';
import { StyleSheet, View } from 'react-native';
import Svg, { Defs, Pattern, Rect } from 'react-native-svg';

/** Franjas del poste de barbería: la firma visual de la marca. Es decorativo. */
export function Poste({ className }: { className?: string }) {
  const [rojo, crema] = useThemeColor(['accent', 'foreground']);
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
            <Rect width={26} height={26} fill={rojo} />
            <Rect width={26} height={12} fill={crema} />
          </Pattern>
        </Defs>
        <Rect width="100%" height="100%" fill="url(#franjas)" />
      </Svg>
    </View>
  );
}
