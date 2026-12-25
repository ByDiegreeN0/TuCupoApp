import { View } from 'react-native';

import { partesHora } from '@/compartido/utilidades/fechas';
import { Texto } from '@/compartido/ui/Texto';

const TAMANOS = {
  lista: { hora: 'text-3xl', periodo: 'text-sm' },
  detalle: { hora: 'text-8xl', periodo: 'text-3xl' },
} as const;

interface Props {
  inicio: string;
  tamano: keyof typeof TAMANOS;
  /** Color del texto. */
  className?: string;
}

/** La hora de la cita, protagonista en toda la app. */
export function HoraGrande({ inicio, tamano, className = 'text-foreground' }: Props) {
  const { hora, periodo } = partesHora(inicio);
  const clases = TAMANOS[tamano];
  return (
    <View className="flex-row items-baseline gap-1.5">
      <Texto variante="cifra" className={`${clases.hora} ${className}`} maxFontSizeMultiplier={1.2}>
        {hora}
      </Texto>
      <Texto
        variante="cifra"
        className={`${clases.periodo} ${className}`}
        maxFontSizeMultiplier={1.2}
      >
        {periodo}
      </Texto>
    </View>
  );
}
