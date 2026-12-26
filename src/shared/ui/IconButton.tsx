import type { LucideIcon } from 'lucide-react-native';
import { Pressable } from 'react-native';

import { Icon } from './Icon';

interface Props {
  icon: LucideIcon;
  label: string;
  onPress: () => void;
  disabled?: boolean;
}

export function IconButton({ icon, label, onPress, disabled = false }: Props) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      className="size-12 items-center justify-center rounded-full bg-surface active:bg-surface-tertiary disabled:opacity-40"
    >
      <Icon icon={icon} size={22} />
    </Pressable>
  );
}
