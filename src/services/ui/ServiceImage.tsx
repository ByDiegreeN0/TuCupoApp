import { Image } from 'expo-image';
import { View } from 'react-native';

import { Icon } from '@/shared/ui/Icon';
import { ServicesIcon } from '@/shared/ui/icons';

/** The service's image, or the brand's scissors if it has none. The size is set with className. */
export function ServiceImage({ uri, className }: { uri: string | null; className: string }) {
  return (
    <View
      className={`items-center justify-center overflow-hidden bg-surface-tertiary ${className}`}
    >
      {uri ? (
        <Image
          source={{ uri }}
          style={{ width: '100%', height: '100%' }}
          contentFit="cover"
          transition={200}
          accessible={false}
        />
      ) : (
        <Icon icon={ServicesIcon} tone="muted" size={28} />
      )}
    </View>
  );
}
