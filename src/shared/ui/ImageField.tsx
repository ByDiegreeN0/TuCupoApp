import { Image } from 'expo-image';
import { launchImageLibraryAsync } from 'expo-image-picker';
import { Pressable, View } from 'react-native';

import { texts } from '@/shared/texts/es';

import { AppButton } from './AppButton';
import { Icon } from './Icon';
import { CameraIcon } from './icons';

interface Props {
  value: string | null;
  onChange: (uri: string | null) => void;
  /** Crop ratio: [2, 1] for services, [1, 1] for people. */
  aspectRatio: [number, number];
  label: string;
  round?: boolean;
}

/** Opens the phone's gallery. No prior permission needed: the system shows its own picker. */
export function ImageField({ value, onChange, aspectRatio, label, round = false }: Props) {
  async function pick() {
    const result = await launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: aspectRatio,
      quality: 0.7,
    });
    const [image] = result.assets ?? [];
    if (!result.canceled && image) onChange(image.uri);
  }

  return (
    <View className="items-center gap-2">
      <Pressable
        onPress={pick}
        accessibilityRole="button"
        accessibilityLabel={`${label}. ${texts.common.choosePhoto}`}
        className={`items-center justify-center overflow-hidden bg-surface-secondary active:opacity-80 ${
          round ? 'size-28 rounded-full' : 'aspect-[2/1] w-full rounded-3xl'
        }`}
      >
        {value ? (
          <Image
            source={{ uri: value }}
            style={{ width: '100%', height: '100%' }}
            contentFit="cover"
          />
        ) : (
          <Icon icon={CameraIcon} tone="muted" size={32} />
        )}
      </Pressable>
      <View className="flex-row gap-2">
        <AppButton text={texts.common.choosePhoto} variant="ghost" size="md" onPress={pick} />
        {value && (
          <AppButton
            text={texts.common.removePhoto}
            variant="ghost"
            size="md"
            onPress={() => onChange(null)}
          />
        )}
      </View>
    </View>
  );
}
