import type { ReactNode } from 'react';
import { View } from 'react-native';

import { textos } from '@/compartido/textos/es';

import { EstadoError } from './EstadoError';

/** Lo mínimo de una consulta de TanStack Query que hace falta para dibujarla. */
interface Consulta<T> {
  data: T | undefined;
  error: unknown;
  isError: boolean;
  isFetching: boolean;
  refetch: () => unknown;
}

interface Props<T> {
  consulta: Consulta<T>;
  esqueleto: ReactNode;
  vacio?: ReactNode;
  estaVacio?: (datos: T) => boolean;
  children: (datos: T) => ReactNode;
}

/** Los cuatro estados de toda pantalla: cargando, error con reintento, vacío y con datos. */
export function EstadoConsulta<T>({ consulta, esqueleto, vacio, estaVacio, children }: Props<T>) {
  const { data, error, isError, isFetching, refetch } = consulta;
  if (data !== undefined) return <>{estaVacio?.(data) ? vacio : children(data)}</>;
  if (isError) {
    return (
      <EstadoError error={error} reintentando={isFetching} alReintentar={() => void refetch()} />
    );
  }
  return (
    <View accessible accessibilityRole="progressbar" accessibilityLabel={textos.comunes.cargando}>
      {esqueleto}
    </View>
  );
}
