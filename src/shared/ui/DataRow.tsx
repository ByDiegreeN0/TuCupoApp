import type { ReactNode } from 'react';
import { View } from 'react-native';

import { AppText } from './AppText';

/** Label and value. Screen readers read them together. */
export function DataRow({ label, value }: { label: string; value: ReactNode }) {
  return (
    <View accessible className="flex-row items-start justify-between gap-6 py-3">
      <AppText className="text-muted">{label}</AppText>
      <AppText className="flex-1 text-right font-medium" selectable>
        {value}
      </AppText>
    </View>
  );
}
