import { useRouter } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { textos } from '@/compartido/textos/es';
import { Boton } from '@/compartido/ui/Boton';
import { Dialogo } from '@/compartido/ui/Dialogo';
import { IconoEliminar } from '@/compartido/ui/iconos';
import { useAvisos } from '@/compartido/ui/useAvisos';

import { useEliminarServicio } from '../aplicacion/servicios';

const t = textos.servicios;

export function EliminarServicio({ servicioId }: { servicioId: string }) {
  const router = useRouter();
  const avisos = useAvisos();
  const [abierto, setAbierto] = useState(false);
  const { mutate, isPending } = useEliminarServicio();
  const cerrar = () => setAbierto(false);

  const eliminar = () =>
    mutate(servicioId, {
      onSuccess: ({ resultado }) => {
        // El servidor decide: con citas, el servicio se desactiva y su historial se conserva.
        avisos.exito(resultado === 'ELIMINADO' ? t.eliminado : t.desactivado);
        router.dismissTo('/servicios');
      },
      onError: avisos.error,
      onSettled: cerrar,
    });

  return (
    <>
      <Boton
        texto={t.eliminar}
        icono={IconoEliminar}
        variante="danger-soft"
        onPress={() => setAbierto(true)}
      />
      <Dialogo
        abierto={abierto}
        alCerrar={cerrar}
        titulo={t.eliminarTitulo}
        detalle={t.eliminarDetalle}
      >
        <View className="gap-2">
          <Boton
            texto={t.eliminarConfirmar}
            variante="danger-soft"
            cargando={isPending}
            onPress={eliminar}
          />
          <Boton texto={t.conservar} variante="ghost" deshabilitado={isPending} onPress={cerrar} />
        </View>
      </Dialogo>
    </>
  );
}
