import { Avatar } from 'heroui-native/avatar';

import { initials } from '@/shared/utils/text';

import { Icon } from './Icon';
import { AccountIcon } from './icons';

interface Props {
  name: string;
  photo: string | null;
  size?: 'md' | 'lg';
  className?: string;
}

export function PersonAvatar({ name, photo, size = 'md', className }: Props) {
  const letters = initials(name);
  return (
    // Without the key, removing the photo leaves the avatar waiting for it, with nothing inside.
    <Avatar key={photo ? 'photo' : 'initials'} size={size} alt={name} className={className}>
      {photo && <Avatar.Image source={{ uri: photo }} />}
      <Avatar.Fallback classNames={{ text: 'font-semibold text-foreground' }}>
        {letters || <Icon icon={AccountIcon} />}
      </Avatar.Fallback>
    </Avatar>
  );
}
