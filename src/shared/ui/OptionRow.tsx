import { useThemeColor } from 'heroui-native/hooks';
import { Pressable, ScrollView } from 'react-native';
import Animated from 'react-native-reanimated';

import { useCssTransition } from './motion';
import { AppText } from './AppText';

interface OptionPillProps {
  text: string;
  selected: boolean;
  onPress: () => void;
}

/** Selectable 48 px pill. The color changes with a CSS transition. */
export function OptionPill({ text, selected, onPress }: OptionPillProps) {
  const [selectedBackground, defaultBackground] = useThemeColor(['accent', 'surface-secondary']);
  const transition = useCssTransition('backgroundColor');
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="radio"
      accessibilityLabel={text}
      accessibilityState={{ checked: selected }}
    >
      <Animated.View
        className="min-h-12 items-center justify-center rounded-full px-5"
        style={[{ backgroundColor: selected ? selectedBackground : defaultBackground }, transition]}
      >
        <AppText
          variant="title"
          className={selected ? 'text-accent-foreground' : 'text-foreground'}
        >
          {text}
        </AppText>
      </Animated.View>
    </Pressable>
  );
}

interface OptionRowProps<T extends string> {
  options: readonly { value: T; text: string }[];
  value: T;
  onChange: (value: T) => void;
  label: string;
  /** Scrolls to the edge of the screen, beyond the content's 20 px margin. */
  atEdge?: boolean;
}

/** Horizontally scrolling row of filters. */
export function OptionRow<T extends string>({
  options,
  value,
  onChange,
  label,
  atEdge = false,
}: OptionRowProps<T>) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      accessibilityRole="radiogroup"
      accessibilityLabel={label}
      className={atEdge ? '-mx-5' : undefined}
      contentContainerClassName={atEdge ? 'gap-2 px-5' : 'gap-2'}
    >
      {options.map((option) => (
        <OptionPill
          key={option.value}
          text={option.text}
          selected={option.value === value}
          onPress={() => onChange(option.value)}
        />
      ))}
    </ScrollView>
  );
}
