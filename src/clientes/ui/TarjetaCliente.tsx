import { useRouter } from 'expo-router';
import { Pressable, View } from 'react-native';

import { rutas } from '@/compartido/navegacion/rutas';
import { AvatarPersona } from '@/compartido/ui/AvatarPersona';
import { Icono } from '@/compartido/ui/Icono';
import { IconoAdelante } from '@/compartido/ui/iconos';
import { Texto } from '@/compartido/ui/Texto';

import type { Cliente } from '../dominio/cliente';

export function TarjetaCliente({ cliente }: { cliente: Cliente }) {
  const router = useRouter();
  const { id, nombre, telefono, correo, foto } = cliente;
  return (
    <Pressable
      onPress={() => router.push(rutas.cliente(id))}
      accessibilityRole="button"
      accessibilityLabel={`${nombre}, ${telefono}, ${correo}`}
      className="flex-row items-center gap-4 rounded-3xl bg-surface p-4 active:bg-surface-tertiary"
    >
      <AvatarPersona nombre={nombre} foto={foto} />
      <View className="flex-1">
        <Texto variante="titulo" numberOfLines={1}>
          {nombre}
        </Texto>
        <Texto variante="detalle">{telefono}</Texto>
        <Texto variante="detalle" numberOfLines={1}>
          {correo}
        </Texto>
      </View>
      <Icono icono={IconoAdelante} tono="muted" />
    </Pressable>
  );
}
