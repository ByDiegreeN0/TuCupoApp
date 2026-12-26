import { Button, type ButtonRootProps } from 'heroui-native/button';
import { useThemeColor } from 'heroui-native/hooks';
import { Spinner } from 'heroui-native/spinner';
import type { LucideIcon } from 'lucide-react-native';

import { texts } from '@/shared/texts/es';

import { Icon } from './Icon';

const TONES = {
  primary: 'accent-foreground',
  secondary: 'foreground',
  outline: 'foreground',
  ghost: 'foreground',
  'danger-soft': 'danger',
} as const;

const TEXT_CLASSES = {
  'accent-foreground': 'text-accent-foreground',
  foreground: 'text-foreground',
  danger: 'text-danger',
} as const;

interface Props {
  text: string;
  onPress: () => void;
  icon?: LucideIcon;
  variant?: keyof typeof TONES;
  size?: Extract<ButtonRootProps['size'], 'md' | 'lg'>;
  loading?: boolean;
  disabled?: boolean;
  /** When the text is not enough out of context, for example "Agendar" on each card. */
  label?: string;
  className?: string;
}

/** The app's button: always 48 px or more, with a loading state included. */
export function AppButton({
  text,
  onPress,
  icon,
  variant = 'primary',
  size = 'lg',
  loading = false,
  disabled = false,
  label,
  className,
}: Props) {
  const tone = TONES[variant];
  const color = useThemeColor(tone);
  return (
    <Button
      variant={variant}
      size={size}
      onPress={onPress}
      isDisabled={disabled || loading}
      accessibilityLabel={label ?? text}
      accessibilityState={{ disabled: disabled || loading, busy: loading }}
      className={className}
    >
      {loading ? (
        <Spinner
          size="sm"
          color={color}
          accessibilityLabel={texts.common.loading}
          // Keeps spinning. Without this, its exit animation leaves an empty button on screen on unmount.
          animation="disabled"
        />
      ) : (
        icon && <Icon icon={icon} tone={tone} />
      )}
      <Button.Label
        className={`shrink font-semibold ${TEXT_CLASSES[tone]}`}
        maxFontSizeMultiplier={1.4}
        numberOfLines={1}
        adjustsFontSizeToFit
      >
        {text}
      </Button.Label>
    </Button>
  );
}
