import { View } from 'react-native';
import Animated, { FadeIn, FadeInDown, ZoomIn } from 'react-native-reanimated';

import { textos } from '@/compartido/textos/es';
import { claveDia, formatoDiaRelativo, formatoHora } from '@/compartido/utilidades/fechas';
import { Boton } from '@/compartido/ui/Boton';
import { Franjas } from '@/compartido/ui/Franjas';
import { Icono } from '@/compartido/ui/Icono';
import { IconoListo } from '@/compartido/ui/iconos';
import { DURACION } from '@/compartido/ui/movimiento';
import { Texto } from '@/compartido/ui/Texto';

import type { CitaConDetalle } from '../dominio/cita';

const { reserva: t } = textos.citas;

interface Props {
  cita: CitaConDetalle;
  alVer: () => void;
  alSalir: () => void;
}

/** Cierre de la reserva: el sello de la marca aparece, luego el visto bueno y por último los datos. */
export function ExitoReserva({ cita, alVer, alSalir }: Props) {
  const dia = formatoDiaRelativo(claveDia(cita.inicio), new Date()).toLowerCase();
  const dicho = /^(hoy|mañana)/.test(dia) ? dia : `el ${dia}`;
  return (
    <View className="flex-1 bg-background px-5 pb-safe-offset-5 pt-safe">
      <View className="flex-1 items-center justify-center gap-2" accessibilityLiveRegion="polite">
        <Animated.View
          entering={ZoomIn.duration(DURACION.lenta)}
          className="mb-6 size-36 items-center justify-center overflow-hidden rounded-full"
        >
          <Franjas className="absolute inset-0" />
          <View className="size-28 items-center justify-center rounded-full bg-background">
            <Animated.View entering={ZoomIn.duration(DURACION.lenta).delay(DURACION.rapida)}>
              <Icono icono={IconoListo} tono="success" tamano={56} />
            </Animated.View>
          </View>
        </Animated.View>
        <Animated.View
          entering={FadeInDown.duration(DURACION.lenta).delay(DURACION.lenta)}
          className="items-center gap-2"
        >
          <Texto variante="pantalla" className="text-center text-5xl">
            {t.exitoTitulo}
          </Texto>
          <Texto className="text-center text-lg text-muted">
            {t.exitoDetalle(dicho, formatoHora(cita.inicio))}
          </Texto>
        </Animated.View>
      </View>
      <Animated.View
        entering={FadeIn.duration(DURACION.lenta).delay(DURACION.lenta * 2)}
        className="gap-2"
      >
        <Boton texto={t.verCita} onPress={alVer} />
        <Boton texto={t.irInicio} variante="ghost" onPress={alSalir} />
      </Animated.View>
    </View>
  );
}
