import { cn } from 'heroui-native/utils';
import { Text, type TextProps } from 'react-native';

const VARIANTS = {
  /** Screen title. */
  screen: 'font-figure text-4xl text-foreground',
  /** Section heading. */
  section: 'font-figure text-2xl text-foreground',
  /** Prominent times, dates and figures. The size is set with className. */
  figure: 'font-figure text-3xl text-foreground',
  title: 'font-semibold text-base text-foreground',
  body: 'font-normal text-base text-foreground',
  detail: 'font-normal text-sm text-muted',
} as const;

interface Props extends TextProps {
  variant?: keyof typeof VARIANTS;
}

export function AppText({ variant = 'body', className, ...rest }: Props) {
  const isHeading = variant === 'screen' || variant === 'section';
  return (
    <Text
      accessibilityRole={isHeading ? 'header' : undefined}
      maxFontSizeMultiplier={1.5}
      {...rest}
      className={cn(VARIANTS[variant], className)}
    />
  );
}
