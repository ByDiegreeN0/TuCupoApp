import { useRouter } from 'expo-router';
import { View } from 'react-native';

import { textos } from '@/compartido/textos/es';

import { Boton } from './Boton';
import { EstadoVacio } from './EstadoVacio';
import { IconoAlerta } from './iconos';

const t = textos.noEncontrada;

export function PantallaNoEncontrada() {
  const router = useRouter();
  return (
    <View className="flex-1 justify-center bg-background">
      <EstadoVacio
        iconos={[IconoAlerta]}
        titulo={t.titulo}
        detalle={t.detalle}
        accion={<Boton texto={t.ir} onPress={() => router.replace('/')} />}
      />
    </View>
  );
}
