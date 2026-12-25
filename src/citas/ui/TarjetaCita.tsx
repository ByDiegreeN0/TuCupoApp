import { useRouter } from 'expo-router';
import { Pressable, View } from 'react-native';

import { rutas } from '@/compartido/navegacion/rutas';
import { textos } from '@/compartido/textos/es';
import { claveDia, formatoDiaRelativo, formatoHora } from '@/compartido/utilidades/fechas';
import { Texto } from '@/compartido/ui/Texto';

import type { CitaConDetalle } from '../dominio/cita';
import { EtiquetaEstado } from './EtiquetaEstado';
import { HoraGrande } from './HoraGrande';

interface Props {
  cita: CitaConDetalle;
  /** Administración necesita saber de quién es la cita; el cliente ya lo sabe. */
  mostrarCliente?: boolean;
  /** Dentro de un solo día la fecha sobra. */
  ocultarDia?: boolean;
}

/** Cita en una lista. Abre el detalle. */
export function TarjetaCita({ cita, mostrarCliente = false, ocultarDia = false }: Props) {
  const router = useRouter();
  const { id, inicio, servicio, cliente, estado } = cita;
  const dia = formatoDiaRelativo(claveDia(inicio), new Date());
  const titulo = mostrarCliente ? cliente.nombre : servicio.nombre;
  const detalles = [mostrarCliente && servicio.nombre, !ocultarDia && dia].filter(Boolean);

  return (
    <Pressable
      onPress={() => router.push(rutas.cita(id))}
      accessibilityRole="button"
      accessibilityLabel={[
        titulo,
        ...detalles,
        formatoHora(inicio),
        textos.citas.estados[estado],
      ].join(', ')}
      className="flex-row items-center gap-4 rounded-3xl bg-surface p-4 active:bg-surface-tertiary"
    >
      <View className="w-24">
        <HoraGrande
          inicio={inicio}
          tamano="lista"
          className={estado === 'CANCELADA' ? 'text-muted line-through' : undefined}
        />
      </View>
      <View className="flex-1 gap-0.5">
        <Texto variante="titulo" numberOfLines={1}>
          {titulo}
        </Texto>
        {detalles.map((detalle) => (
          <Texto key={String(detalle)} variante="detalle" numberOfLines={1}>
            {detalle}
          </Texto>
        ))}
        <EtiquetaEstado estado={estado} />
      </View>
    </Pressable>
  );
}
