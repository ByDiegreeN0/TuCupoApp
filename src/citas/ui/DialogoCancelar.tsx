import { useForm } from 'react-hook-form';
import { View } from 'react-native';

import { textos } from '@/compartido/textos/es';
import { Boton } from '@/compartido/ui/Boton';
import { CampoTexto } from '@/compartido/ui/CampoTexto';
import { Dialogo } from '@/compartido/ui/Dialogo';
import { useAvisos } from '@/compartido/ui/useAvisos';

import { useCancelarCita } from '../aplicacion/acciones';

const { cancelacion: t } = textos.citas;

interface Props {
  citaId: string;
  abierto: boolean;
  alCerrar: () => void;
}

/** Cancelar no se puede deshacer: siempre pide confirmación. */
export function DialogoCancelar({ citaId, abierto, alCerrar }: Props) {
  const avisos = useAvisos();
  const { mutate, isPending } = useCancelarCita(citaId);
  const { control, handleSubmit } = useForm({ defaultValues: { motivo: '' } });

  const cancelar = handleSubmit(({ motivo }) =>
    mutate(motivo, {
      onSuccess: () => avisos.exito(t.hecho),
      onError: avisos.error,
      onSettled: alCerrar,
    }),
  );

  return (
    <Dialogo abierto={abierto} alCerrar={alCerrar} titulo={t.titulo} detalle={t.detalle}>
      <CampoTexto
        control={control}
        nombre="motivo"
        etiqueta={t.motivo}
        maxLength={200}
        returnKeyType="done"
      />
      <View className="gap-2">
        <Boton
          texto={t.confirmar}
          variante="danger-soft"
          cargando={isPending}
          onPress={() => void cancelar()}
        />
        <Boton texto={t.conservar} variante="ghost" deshabilitado={isPending} onPress={alCerrar} />
      </View>
    </Dialogo>
  );
}
