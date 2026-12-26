import { Pressable, View } from 'react-native';

import { formatDuration } from '@/shared/utils/dates';
import { formatCOP } from '@/shared/utils/currency';
import { Icon } from '@/shared/ui/Icon';
import { CheckIcon } from '@/shared/ui/icons';
import { AppText } from '@/shared/ui/AppText';

import type { Service } from '../domain/service';
import { ServiceImage } from './ServiceImage';

interface Props {
  service: Service;
  selected: boolean;
  onPress: () => void;
}

/** Service in a compact row, to choose it within a form. */
export function ServiceRow({ service, selected, onPress }: Props) {
  const { name, image, duration, price } = service;
  const data = [formatDuration(duration), formatCOP(price)];
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="radio"
      accessibilityLabel={[name, ...data].join(', ')}
      accessibilityState={{ checked: selected }}
      className={`flex-row items-center gap-4 rounded-3xl border bg-surface p-3 active:bg-surface-tertiary ${
        selected ? 'border-accent' : 'border-transparent'
      }`}
    >
      <ServiceImage uri={image} className="size-16 rounded-2xl" />
      <View className="flex-1 gap-0.5">
        <AppText variant="title">{name}</AppText>
        <AppText variant="detail">{data[0]}</AppText>
      </View>
      <AppText variant="figure" className="text-2xl">
        {data[1]}
      </AppText>
      {selected && <Icon icon={CheckIcon} tone="danger" />}
    </Pressable>
  );
}
