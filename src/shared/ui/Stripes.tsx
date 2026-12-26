import { useThemeColor } from 'heroui-native/hooks';
import { StyleSheet, View } from 'react-native';
import Svg, { Defs, Pattern, Rect } from 'react-native-svg';
import { useCSSVariable } from 'uniwind';

/**
 * The brand's ornament: here, the stripes of a barber pole. It is decorative.
 * Another business can draw its own here, or return `null` to have none.
 */
export function Stripes({ className }: { className?: string }) {
  const accentColor = useThemeColor('accent');
  const light = String(useCSSVariable('--illustration-light'));
  return (
    <View className={className} aria-hidden importantForAccessibility="no-hide-descendants">
      {/* Absolute: this way it takes the container's height instead of stretching it. */}
      <Svg width="100%" height="100%" style={StyleSheet.absoluteFill}>
        <Defs>
          <Pattern
            id="stripes"
            patternUnits="userSpaceOnUse"
            width={26}
            height={26}
            patternTransform="rotate(-32)"
          >
            <Rect width={26} height={26} fill={accentColor} />
            <Rect width={26} height={12} fill={light} />
          </Pattern>
        </Defs>
        <Rect width="100%" height="100%" fill="url(#stripes)" />
      </Svg>
    </View>
  );
}
