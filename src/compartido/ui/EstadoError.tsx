import { View } from 'react-native';

import { codigoDeError } from '@/compartido/dominio/errores';
import { mensajeDeError, textos } from '@/compartido/textos/es';

import { Boton } from './Boton';
import { Icono } from './Icono';
import { IconoAlerta, IconoSinSenal } from './iconos';
import { Texto } from './Texto';

interface Props {
  error: unknown;
  titulo?: string;
  alReintentar: () => void;
  /** Cuando reintentar no sirve y la salida es otra, por ejemplo volver. */
  textoAccion?: string;
  reintentando?: boolean;
}

export function EstadoError({
  error,
  titulo = textos.comunes.errorTitulo,
  alReintentar,
  reintentando,
  textoAccion = textos.comunes.reintentar,
}: Props) {
  const codigo = codigoDeError(error);
  return (
    <View className="items-center gap-2 px-8 py-10" accessibilityRole="alert">
      <View className="mb-3 size-16 items-center justify-center rounded-full bg-danger/15">
        <Icono icono={codigo === 'RED' ? IconoSinSenal : IconoAlerta} tono="danger" tamano={28} />
      </View>
      <Texto variante="titulo" className="text-center text-lg">
        {titulo}
      </Texto>
      <Texto className="mb-3 text-center text-muted">{mensajeDeError(codigo)}</Texto>
      <Boton
        texto={textoAccion}
        variante="secondary"
        tamano="md"
        cargando={reintentando}
        onPress={alReintentar}
      />
    </View>
  );
}
