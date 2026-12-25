import type { ReactNode } from 'react';
import { View } from 'react-native';

import { Texto } from './Texto';

/** Etiqueta y valor. Se leen juntos en el lector de pantalla. */
export function FilaDato({ etiqueta, valor }: { etiqueta: string; valor: ReactNode }) {
  return (
    <View accessible className="flex-row items-start justify-between gap-6 py-3">
      <Texto className="text-muted">{etiqueta}</Texto>
      <Texto className="flex-1 text-right font-medium" selectable>
        {valor}
      </Texto>
    </View>
  );
}
