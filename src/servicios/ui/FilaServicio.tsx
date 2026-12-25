import { Pressable, View } from 'react-native';

import { formatoDuracion } from '@/compartido/utilidades/fechas';
import { formatoCOP } from '@/compartido/utilidades/moneda';
import { Icono } from '@/compartido/ui/Icono';
import { IconoListo } from '@/compartido/ui/iconos';
import { Texto } from '@/compartido/ui/Texto';

import type { Servicio } from '../dominio/servicio';
import { ImagenServicio } from './ImagenServicio';

interface Props {
  servicio: Servicio;
  elegido: boolean;
  onPress: () => void;
}

/** Servicio en una fila compacta, para elegirlo dentro de un formulario. */
export function FilaServicio({ servicio, elegido, onPress }: Props) {
  const { nombre, imagen, duracion, precio } = servicio;
  const datos = [formatoDuracion(duracion), formatoCOP(precio)];
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="radio"
      accessibilityLabel={[nombre, ...datos].join(', ')}
      accessibilityState={{ checked: elegido }}
      className={`flex-row items-center gap-4 rounded-3xl border bg-surface p-3 active:bg-surface-tertiary ${
        elegido ? 'border-accent' : 'border-transparent'
      }`}
    >
      <ImagenServicio uri={imagen} className="size-16 rounded-2xl" />
      <View className="flex-1 gap-0.5">
        <Texto variante="titulo">{nombre}</Texto>
        <Texto variante="detalle">{datos[0]}</Texto>
      </View>
      <Texto variante="cifra" className="text-2xl">
        {datos[1]}
      </Texto>
      {elegido && <Icono icono={IconoListo} tono="danger" />}
    </Pressable>
  );
}
