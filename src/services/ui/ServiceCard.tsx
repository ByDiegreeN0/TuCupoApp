import type { ReactNode } from 'react';
import { View } from 'react-native';

import { texts } from '@/shared/texts/es';
import { formatDuration } from '@/shared/utils/dates';
import { formatCOP } from '@/shared/utils/currency';
import { Icon } from '@/shared/ui/Icon';
import { PendingIcon } from '@/shared/ui/icons';
import { AppText } from '@/shared/ui/AppText';

import type { Service } from '../domain/service';
import { ServiceImage } from './ServiceImage';

interface Props {
  service: Service;
  /** The card's button: book or edit, depending on permissions. */
  action: ReactNode;
}

export function ServiceCard({ service, action }: Props) {
  const { name, description, image, duration, price, active } = service;
  return (
    <View className="overflow-hidden rounded-3xl bg-surface">
      <ServiceImage uri={image} className={`aspect-[2/1] w-full ${active ? '' : 'opacity-40'}`} />
      <View className="gap-3 p-5">
        <View>
          <View className="flex-row items-start justify-between gap-3">
            <AppText variant="section" className="flex-1">
              {name}
            </AppText>
            <AppText variant="figure" className="text-2xl">
              {formatCOP(price)}
            </AppText>
          </View>
          {description !== '' && <AppText className="mt-1 text-muted">{description}</AppText>}
        </View>
        <View className="flex-row items-center justify-between gap-3">
          <View className="flex-row items-center gap-1.5">
            <Icon icon={PendingIcon} tone="muted" size={16} />
            <AppText variant="detail">{formatDuration(duration)}</AppText>
            {!active && (
              <AppText className="ml-2 text-sm font-medium text-warning">
                {texts.services.inactive}
              </AppText>
            )}
          </View>
          {action}
        </View>
      </View>
    </View>
  );
}
