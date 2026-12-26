import { Image } from 'expo-image';
import { useState } from 'react';
import { View } from 'react-native';

import { AppText } from '@/shared/ui/AppText';
import { initials } from '@/shared/utils/text';

import type { Business } from '../domain/business';

/** The logo or, if there is none or it does not load, the initials on the primary color. */
export function BusinessLogo({ business: { name, logo } }: { business: Business }) {
  const [failed, setFailed] = useState<string | null>(null);
  if (logo && logo !== failed) {
    return (
      <Image
        source={{ uri: logo }}
        style={{ width: 72, height: 72 }}
        contentFit="contain"
        onError={() => setFailed(logo)}
        accessible={false}
      />
    );
  }
  return (
    <View
      className="size-18 items-center justify-center rounded-2xl bg-accent"
      aria-hidden
      importantForAccessibility="no-hide-descendants"
    >
      <AppText variant="section" className="text-accent-foreground" maxFontSizeMultiplier={1.2}>
        {initials(name)}
      </AppText>
    </View>
  );
}
