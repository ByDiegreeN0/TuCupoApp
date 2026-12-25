import { useThemeColor } from 'heroui-native/hooks';
import { View } from 'react-native';
import Animated from 'react-native-reanimated';

import { ASPECTO_ESTADO } from '@/citas';
import { textos } from '@/compartido/textos/es';
import { conMiles } from '@/compartido/utilidades/moneda';
import { Icono } from '@/compartido/ui/Icono';
import { useTransicion } from '@/compartido/ui/movimiento';
import { Texto } from '@/compartido/ui/Texto';

import type { Totales } from '../dominio/resumen';

const t = textos.dashboard;

/** Mismo orden y colores que las barras: también hace de leyenda de la gráfica. */
export const PARTES = [
  { clave: 'completadas', estado: 'COMPLETADA' },
  { clave: 'pendientes', estado: 'PENDIENTE' },
  { clave: 'canceladas', estado: 'CANCELADA' },
] as const;

export function useColoresPartes() {
  return useThemeColor([
    ASPECTO_ESTADO.COMPLETADA.tono,
    ASPECTO_ESTADO.PENDIENTE.tono,
    ASPECTO_ESTADO.CANCELADA.tono,
  ]);
}

export function TotalesPeriodo({ totales }: { totales: Totales }) {
  const colores = useColoresPartes();
  const transicion = useTransicion('flexGrow');
  return (
    <View className="gap-4">
      <View accessible className="flex-row items-baseline gap-3">
        <Texto variante="cifra" className="text-7xl" maxFontSizeMultiplier={1.2}>
          {conMiles(totales.agendadas)}
        </Texto>
        <Texto className="text-muted">{t.agendadas(totales.agendadas)}</Texto>
      </View>
      {totales.agendadas > 0 && (
        <View className="h-2 flex-row gap-0.5 overflow-hidden rounded-full">
          {PARTES.map(({ clave }, indice) => (
            <Animated.View
              key={clave}
              style={[{ flexGrow: totales[clave], backgroundColor: colores[indice] }, transicion]}
            />
          ))}
        </View>
      )}
      <View className="flex-row gap-3">
        {PARTES.map(({ clave, estado }) => (
          <View key={clave} accessible className="flex-1 gap-0.5">
            <View className="flex-row items-center gap-1.5">
              <Icono
                icono={ASPECTO_ESTADO[estado].icono}
                tono={ASPECTO_ESTADO[estado].tono}
                tamano={18}
              />
              <Texto variante="cifra" className="text-2xl">
                {conMiles(totales[clave])}
              </Texto>
            </View>
            <Texto variante="detalle" numberOfLines={1} adjustsFontSizeToFit>
              {t[clave]}
            </Texto>
          </View>
        ))}
      </View>
    </View>
  );
}
