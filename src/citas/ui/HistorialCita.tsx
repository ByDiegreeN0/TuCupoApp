import { View } from 'react-native';

import { textos } from '@/compartido/textos/es';
import { claveDia, formatoDiaRelativo, formatoHora } from '@/compartido/utilidades/fechas';
import { Texto } from '@/compartido/ui/Texto';

import type { CambioCita } from '../dominio/cita';

const { acciones, detalle: t } = textos.citas;

/** Cambios de la cita, del más reciente al más antiguo. */
export function HistorialCita({ cambios }: { cambios: CambioCita[] }) {
  const recientes = [...cambios].reverse();
  return (
    <View>
      {recientes.map(({ fecha, accion, autor, detalle }, indice) => (
        <View key={`${fecha}-${accion}`} accessible className="flex-row gap-4">
          <View className="items-center pt-2">
            <View
              className={`size-2.5 rounded-full ${indice === 0 ? 'bg-accent' : 'bg-field-border'}`}
            />
            {indice < recientes.length - 1 && <View className="w-px flex-1 bg-separator" />}
          </View>
          <View className="flex-1 pb-5">
            <Texto variante="titulo">{acciones[accion]}</Texto>
            {detalle && <Texto>{detalle}</Texto>}
            <Texto variante="detalle">
              {formatoDiaRelativo(claveDia(fecha), new Date())}, {formatoHora(fecha)}
            </Texto>
            <Texto variante="detalle">{t.por(autor)}</Texto>
          </View>
        </View>
      ))}
    </View>
  );
}
