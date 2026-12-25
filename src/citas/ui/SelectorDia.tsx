import dayjs from 'dayjs';
import { useState } from 'react';
import { View } from 'react-native';
import DateTimePicker, { type DateType } from 'react-native-ui-datepicker';

import { NEGOCIO } from '@/compartido/configuracion/negocio';
import { textos } from '@/compartido/textos/es';
import {
  claveDia,
  formatoMes,
  primerDiaDelMes,
  sumarDias,
  type ClaveDia,
} from '@/compartido/utilidades/fechas';
import { BotonIcono } from '@/compartido/ui/BotonIcono';
import { EsqueletoTarjetas } from '@/compartido/ui/Esqueletos';
import { EstadoConsulta } from '@/compartido/ui/EstadoConsulta';
import { IconoAdelante, IconoAtras } from '@/compartido/ui/iconos';
import { Tarjeta } from '@/compartido/ui/Tarjeta';
import { Texto } from '@/compartido/ui/Texto';

import { useHorario } from '../aplicacion/consultas';
import { abreEseDia } from '../dominio/horario';

const { calendario: t } = textos.citas;

/** El calendario trabaja con días sin zona horaria: solo importa el "AAAA-MM-DD" que muestra. */
const aClave = (fecha: DateType): ClaveDia => dayjs(fecha).format('YYYY-MM-DD');

const ESTILO_CALENDARIO = {
  weekday_label: 'font-medium text-sm text-muted',
  day: 'rounded-full active:bg-surface-tertiary',
  day_label: 'font-medium text-base text-foreground',
  today: 'border border-field-border',
  disabled: 'opacity-30',
} as const;

const ESTILO_ELEGIDO = { selected: 'bg-accent', selected_label: 'text-accent-foreground' } as const;

interface Props {
  valor?: ClaveDia;
  alElegir: (dia: ClaveDia) => void;
}

/** Calendario con los días cerrados, pasados y demasiado lejanos deshabilitados. */
export function SelectorDia({ valor, alElegir }: Props) {
  const hoy = claveDia(new Date());
  const ultimo = sumarDias(hoy, NEGOCIO.diasMaximosReserva);
  const [mes, setMes] = useState(primerDiaDelMes(valor ?? hoy));
  const estaElMes = valor !== undefined && primerDiaDelMes(valor) === mes;

  return (
    <EstadoConsulta
      consulta={useHorario()}
      esqueleto={<EsqueletoTarjetas cantidad={1} alto="h-96" />}
    >
      {(horario) => (
        <Tarjeta>
          <View className="flex-row items-center justify-between pb-3">
            <BotonIcono
              icono={IconoAtras}
              etiqueta={t.mesAnterior}
              deshabilitado={mes <= primerDiaDelMes(hoy)}
              onPress={() => setMes(primerDiaDelMes(mes, -1))}
            />
            <Texto variante="cifra" className="text-2xl" accessibilityLiveRegion="polite">
              {formatoMes(mes)}
            </Texto>
            <BotonIcono
              icono={IconoAdelante}
              etiqueta={t.mesSiguiente}
              deshabilitado={mes >= primerDiaDelMes(ultimo)}
              onPress={() => setMes(primerDiaDelMes(mes, 1))}
            />
          </View>
          <DateTimePicker
            key={mes}
            mode="single"
            locale="es"
            firstDayOfWeek={1}
            hideHeader
            // El calendario abre en el mes de `date`; sin día elegido solo sirve para eso.
            date={estaElMes ? valor : mes}
            minDate={hoy}
            maxDate={ultimo}
            disabledDates={(fecha) => !abreEseDia(aClave(fecha), horario)}
            onChange={({ date }) => alElegir(aClave(date))}
            classNames={estaElMes ? { ...ESTILO_CALENDARIO, ...ESTILO_ELEGIDO } : ESTILO_CALENDARIO}
          />
        </Tarjeta>
      )}
    </EstadoConsulta>
  );
}
