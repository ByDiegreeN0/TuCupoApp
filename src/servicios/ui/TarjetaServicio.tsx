import type { ReactNode } from 'react';
import { View } from 'react-native';

import { textos } from '@/compartido/textos/es';
import { formatoDuracion } from '@/compartido/utilidades/fechas';
import { formatoCOP } from '@/compartido/utilidades/moneda';
import { Icono } from '@/compartido/ui/Icono';
import { IconoPendiente } from '@/compartido/ui/iconos';
import { Texto } from '@/compartido/ui/Texto';

import type { Servicio } from '../dominio/servicio';
import { ImagenServicio } from './ImagenServicio';

interface Props {
  servicio: Servicio;
  /** Botón de la tarjeta: agendar o editar, según los permisos. */
  accion: ReactNode;
}

export function TarjetaServicio({ servicio, accion }: Props) {
  const { nombre, descripcion, imagen, duracion, precio, activo } = servicio;
  return (
    <View className="overflow-hidden rounded-3xl bg-surface">
      <ImagenServicio
        uri={imagen}
        className={`aspect-[2/1] w-full ${activo ? '' : 'opacity-40'}`}
      />
      <View className="gap-3 p-5">
        <View>
          <View className="flex-row items-start justify-between gap-3">
            <Texto variante="seccion" className="flex-1">
              {nombre}
            </Texto>
            <Texto variante="cifra" className="text-2xl">
              {formatoCOP(precio)}
            </Texto>
          </View>
          {descripcion !== '' && <Texto className="mt-1 text-muted">{descripcion}</Texto>}
        </View>
        <View className="flex-row items-center justify-between gap-3">
          <View className="flex-row items-center gap-1.5">
            <Icono icono={IconoPendiente} tono="muted" tamano={16} />
            <Texto variante="detalle">{formatoDuracion(duracion)}</Texto>
            {!activo && (
              <Texto className="ml-2 text-sm font-medium text-warning">
                {textos.servicios.inactivo}
              </Texto>
            )}
          </View>
          {accion}
        </View>
      </View>
    </View>
  );
}
