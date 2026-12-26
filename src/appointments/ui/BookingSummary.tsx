import { View } from 'react-native';

import { texts } from '@/shared/texts/es';
import { toDayKey, formatRelativeDay, formatDuration } from '@/shared/utils/dates';
import { formatCOP } from '@/shared/utils/currency';
import { DataRow } from '@/shared/ui/DataRow';
import { AppCard } from '@/shared/ui/AppCard';
import { AppText } from '@/shared/ui/AppText';
import type { Service } from '@/services';

import { BigTime } from './BigTime';

const { detail: t } = texts.appointments;

interface Props {
  service: Service;
  start: string;
  description: string;
}

export function BookingSummary({ service, start, description }: Props) {
  return (
    <AppCard>
      <AppText variant="figure" className="text-2xl">
        {formatRelativeDay(toDayKey(start), new Date())}
      </AppText>
      <BigTime start={start} size="detail" />
      <View className="mt-4 divide-y divide-separator border-t border-separator">
        <DataRow label={t.service} value={service.name} />
        <DataRow label={t.duration} value={formatDuration(service.duration)} />
        <DataRow label={t.price} value={formatCOP(service.price)} />
        <DataRow label={t.description} value={description || t.noDescription} />
      </View>
    </AppCard>
  );
}
