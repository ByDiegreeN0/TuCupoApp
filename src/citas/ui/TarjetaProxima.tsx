import { useRouter } from 'expo-router';
import { Pressable, View } from 'react-native';

import { rutas } from '@/compartido/navegacion/rutas';
import { textos } from '@/compartido/textos/es';
import {
  claveDia,
  formatoDiaRelativo,
  formatoDuracion,
  formatoHora,
} from '@/compartido/utilidades/fechas';
import { Franjas } from '@/compartido/ui/Franjas';
import { Texto } from '@/compartido/ui/Texto';

import type { CitaConDetalle } from '../dominio/cita';
import { HoraGrande } from './HoraGrande';

/** La próxima cita del cliente: lo primero que se busca al abrir la app. */
export function TarjetaProxima({ cita }: { cita: CitaConDetalle }) {
  const router = useRouter();
  const { id, inicio, servicio, duracion } = cita;
  const dia = formatoDiaRelativo(claveDia(inicio), new Date());
  const { siguiente } = textos.citas.inicio;

  return (
    <Pressable
      onPress={() => router.push(rutas.cita(id))}
      accessibilityRole="button"
      accessibilityLabel={[siguiente, servicio.nombre, dia, formatoHora(inicio)].join(', ')}
      className="flex-row overflow-hidden rounded-4xl bg-accent active:opacity-90"
    >
      <View className="flex-1 p-6">
        <Texto className="font-medium text-accent-foreground">{siguiente}</Texto>
        <Texto variante="cifra" className="mt-3 text-accent-foreground">
          {dia}
        </Texto>
        <HoraGrande inicio={inicio} tamano="detalle" className="text-accent-foreground" />
        <Texto variante="titulo" className="mt-2 text-lg text-accent-foreground">
          {servicio.nombre}
        </Texto>
        <Texto className="text-accent-foreground">{formatoDuracion(duracion)}</Texto>
      </View>
      <Franjas className="w-7" />
    </Pressable>
  );
}
