import { useLocalSearchParams } from 'expo-router';

import { texts } from '@/shared/texts/es';
import { DetailSkeleton } from '@/shared/ui/Skeletons';
import { QueryState } from '@/shared/ui/QueryState';
import { Screen } from '@/shared/ui/Screen';

import { useService } from '../application/services';
import { ServiceForm } from './ServiceForm';

export function EditServiceScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return (
    <Screen title={texts.services.edit} back>
      <QueryState query={useService(id)} skeleton={<DetailSkeleton />}>
        {(service) => <ServiceForm service={service} />}
      </QueryState>
    </Screen>
  );
}
