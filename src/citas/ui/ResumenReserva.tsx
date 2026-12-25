import { View } from 'react-native';

import { textos } from '@/compartido/textos/es';
import { claveDia, formatoDiaRelativo, formatoDuracion } from '@/compartido/utilidades/fechas';
import { formatoCOP } from '@/compartido/utilidades/moneda';
import { FilaDato } from '@/compartido/ui/FilaDato';
import { Tarjeta } from '@/compartido/ui/Tarjeta';
import { Texto } from '@/compartido/ui/Texto';
import type { Servicio } from '@/servicios';

import { HoraGrande } from './HoraGrande';

const { detalle: t } = textos.citas;

interface Props {
  servicio: Servicio;
  inicio: string;
  descripcion: string;
}

export function ResumenReserva({ servicio, inicio, descripcion }: Props) {
  return (
    <Tarjeta>
      <Texto variante="cifra" className="text-2xl">
        {formatoDiaRelativo(claveDia(inicio), new Date())}
      </Texto>
      <HoraGrande inicio={inicio} tamano="detalle" />
      <View className="mt-4 divide-y divide-separator border-t border-separator">
        <FilaDato etiqueta={t.servicio} valor={servicio.nombre} />
        <FilaDato etiqueta={t.duracion} valor={formatoDuracion(servicio.duracion)} />
        <FilaDato etiqueta={t.precio} valor={formatoCOP(servicio.precio)} />
        <FilaDato etiqueta={t.descripcion} valor={descripcion || t.sinDescripcion} />
      </View>
    </Tarjeta>
  );
}
