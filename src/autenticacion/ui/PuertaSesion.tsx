import { useEffect, type PropsWithChildren } from 'react';
import { View } from 'react-native';

import { ErrorApp } from '@/compartido/dominio/errores';
import { textos } from '@/compartido/textos/es';
import { EstadoError } from '@/compartido/ui/EstadoError';

import { useSesion } from '../aplicacion/useSesion';

interface Props extends PropsWithChildren {
  /** Se llama cuando ya se sabe si hay sesión: momento de quitar la pantalla de arranque. */
  alResolver: () => void;
}

/** Restaura la sesión guardada y no deja ver la app hasta saber qué permisos hay. */
export function PuertaSesion({ alResolver, children }: Props) {
  const estado = useSesion((sesion) => sesion.estado);
  const restaurar = useSesion((sesion) => sesion.restaurar);

  useEffect(() => {
    if (useSesion.getState().estado === 'cargando') void restaurar();
  }, [restaurar]);

  useEffect(() => {
    if (estado !== 'cargando') alResolver();
  }, [estado, alResolver]);

  if (estado === 'cargando') return <View className="flex-1 bg-background" />;
  if (estado === 'error') {
    return (
      <View className="flex-1 justify-center bg-background">
        <EstadoError
          titulo={textos.autenticacion.errorSesion}
          error={new ErrorApp('RED')}
          alReintentar={() => void restaurar()}
        />
      </View>
    );
  }
  return <>{children}</>;
}
