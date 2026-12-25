import { View } from 'react-native';

import { textos } from '@/compartido/textos/es';
import { BotonIcono } from '@/compartido/ui/BotonIcono';
import { IconoAdelante, IconoAtras, IconoCalendario } from '@/compartido/ui/iconos';
import { Opciones } from '@/compartido/ui/Opciones';
import { Texto } from '@/compartido/ui/Texto';

import { contieneHoy, moverPeriodo, periodoActual, tituloPeriodo } from '../dominio/periodo';
import type { Periodo, TipoPeriodo } from '../dominio/resumen';

const t = textos.dashboard;
const TIPOS = (['DIA', 'MES', 'ANIO'] as const).map((valor) => ({
  valor,
  texto: t.periodos[valor],
}));

interface Props {
  periodo: Periodo;
  alCambiar: (periodo: Periodo) => void;
}

/** Día, mes o año, con flechas para moverse y un atajo para volver a hoy. */
export function SelectorPeriodo({ periodo, alCambiar }: Props) {
  const ahora = new Date();
  const incluyeHoy = contieneHoy(periodo, ahora);
  // Si se está viendo el presente, cambiar de tipo sigue mostrando el presente.
  const cambiarTipo = (tipo: TipoPeriodo) =>
    alCambiar(incluyeHoy ? periodoActual(tipo, ahora) : { ...periodo, tipo });

  return (
    <View className="gap-3 px-5 pb-2 pt-1">
      <View className="flex-row items-center justify-between">
        <Opciones
          opciones={TIPOS}
          valor={periodo.tipo}
          alCambiar={cambiarTipo}
          etiqueta={t.agruparPor}
        />
        <BotonIcono
          icono={IconoCalendario}
          etiqueta={t.actual}
          deshabilitado={incluyeHoy}
          onPress={() => alCambiar(periodoActual(periodo.tipo, ahora))}
        />
      </View>
      <View className="flex-row items-center gap-2">
        <BotonIcono
          icono={IconoAtras}
          etiqueta={t.anterior}
          onPress={() => alCambiar(moverPeriodo(periodo, -1))}
        />
        <Texto
          variante="cifra"
          className="flex-1 text-center text-2xl"
          accessibilityLiveRegion="polite"
          numberOfLines={1}
          adjustsFontSizeToFit
        >
          {tituloPeriodo(periodo, ahora)}
        </Texto>
        <BotonIcono
          icono={IconoAdelante}
          etiqueta={t.siguiente}
          onPress={() => alCambiar(moverPeriodo(periodo, 1))}
        />
      </View>
    </View>
  );
}
