import { View } from 'react-native';

import { texts } from '@/shared/texts/es';
import { FadeInView } from '@/shared/ui/FadeInView';
import { CardsSkeleton } from '@/shared/ui/Skeletons';
import { QueryState } from '@/shared/ui/QueryState';
import { EmptyState } from '@/shared/ui/EmptyState';
import { ServicesIcon } from '@/shared/ui/icons';

import { useServices } from '../application/services';
import { ServiceRow } from './ServiceRow';

const t = texts.services;

interface Props {
  value?: string;
  onSelect: (serviceId: string) => void;
}

/** List of available services to choose from. */
export function ServicePicker({ value, onSelect }: Props) {
  return (
    <QueryState
      query={useServices()}
      skeleton={<CardsSkeleton height="h-22" />}
      isEmpty={(services) => services.length === 0}
      empty={<EmptyState icons={[ServicesIcon]} title={t.emptyTitle} detail={t.emptyClient} />}
    >
      {(services) => (
        <View className="gap-3" accessibilityRole="radiogroup" accessibilityLabel={t.title}>
          {services.map((service, index) => (
            <FadeInView key={service.id} index={index}>
              <ServiceRow
                service={service}
                selected={service.id === value}
                onPress={() => onSelect(service.id)}
              />
            </FadeInView>
          ))}
        </View>
      )}
    </QueryState>
  );
}
