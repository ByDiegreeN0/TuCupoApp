import { View } from 'react-native';

import { textos } from '@/compartido/textos/es';
import { Boton } from '@/compartido/ui/Boton';
import { Dialogo } from '@/compartido/ui/Dialogo';
import { IconoCancelada, IconoCompletada } from '@/compartido/ui/iconos';
import { useAvisos } from '@/compartido/ui/useAvisos';

import { useCompletarCita } from '../aplicacion/acciones';

const { estadoDialogo: t } = textos.citas;

interface Props {
  citaId: string;
  abierto: boolean;
  alCerrar: () => void;
  /** Cancelar tiene su propia confirmación. */
  alCancelarCita: () => void;
}

/** Estados a los que puede pasar una cita pendiente. */
export function DialogoEstado({ citaId, abierto, alCerrar, alCancelarCita }: Props) {
  const avisos = useAvisos();
  const { mutate, isPending } = useCompletarCita(citaId);

  const completar = () =>
    mutate(undefined, {
      onSuccess: () => avisos.exito(t.hecho),
      onError: avisos.error,
      onSettled: alCerrar,
    });

  return (
    <Dialogo abierto={abierto} alCerrar={alCerrar} titulo={t.titulo} detalle={t.detalle}>
      <View className="gap-2">
        <Boton
          texto={t.completar}
          icono={IconoCompletada}
          cargando={isPending}
          onPress={completar}
        />
        <Boton
          texto={t.cancelar}
          icono={IconoCancelada}
          variante="danger-soft"
          deshabilitado={isPending}
          onPress={alCancelarCita}
        />
        <Boton
          texto={textos.comunes.volver}
          variante="ghost"
          deshabilitado={isPending}
          onPress={alCerrar}
        />
      </View>
    </Dialogo>
  );
}
