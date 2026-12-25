import { Switch } from 'heroui-native/switch';
import { View } from 'react-native';

import { textos } from '@/compartido/textos/es';
import { Boton } from '@/compartido/ui/Boton';
import { Tarjeta } from '@/compartido/ui/Tarjeta';
import { Texto } from '@/compartido/ui/Texto';
import { useAvisos } from '@/compartido/ui/useAvisos';

import { useDesarrollo } from '../aplicacion/useDesarrollo';

const { desarrollo: t } = textos.autenticacion;

/** Cambia de usuario y simula fallas. No se dibuja en producción ni con el backend real. */
export function PanelDesarrollo() {
  const herramientas = useDesarrollo();
  const avisos = useAvisos();
  if (!herramientas) return null;
  const { entrarComo, cambiando, redCaida, simularFalla } = herramientas;
  const entrar = (quien: 'admin' | 'cliente') => entrarComo(quien).catch(avisos.error);

  return (
    <Tarjeta variant="secondary" className="gap-4">
      <View>
        <Texto variante="titulo">{t.titulo}</Texto>
        <Texto variante="detalle">{t.detalle}</Texto>
      </View>
      <View className="gap-2">
        <Boton
          texto={t.entrarAdmin}
          variante="outline"
          tamano="md"
          deshabilitado={cambiando}
          onPress={() => entrar('admin')}
        />
        <Boton
          texto={t.entrarCliente}
          variante="outline"
          tamano="md"
          deshabilitado={cambiando}
          onPress={() => entrar('cliente')}
        />
      </View>
      <View className="min-h-12 flex-row items-center justify-between">
        <Texto>{t.simularFalla}</Texto>
        <Switch
          isSelected={redCaida}
          onSelectedChange={simularFalla}
          accessibilityLabel={t.simularFalla}
          hitSlop={12}
          className="border border-field-border"
        />
      </View>
    </Tarjeta>
  );
}
