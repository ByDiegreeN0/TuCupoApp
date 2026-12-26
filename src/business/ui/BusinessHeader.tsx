import { View } from 'react-native';

import { AppText } from '@/shared/ui/AppText';

import type { Business } from '../domain/business';
import { BusinessLogo } from './BusinessLogo';

/** Logo, name and tagline: tells people which business they are about to enter. */
export function BusinessHeader({ business }: { business: Business }) {
  const { name, tagline } = business;
  return (
    <View className="flex-row items-center gap-4">
      <BusinessLogo business={business} />
      <View className="flex-1">
        <AppText variant="screen">{name}</AppText>
        {tagline !== '' && <AppText className="text-muted">{tagline}</AppText>}
      </View>
    </View>
  );
}
