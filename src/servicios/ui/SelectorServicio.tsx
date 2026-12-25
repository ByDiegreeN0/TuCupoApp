import { View } from 'react-native';

import { textos } from '@/compartido/textos/es';
import { Aparecer } from '@/compartido/ui/Aparecer';
import { EsqueletoTarjetas } from '@/compartido/ui/Esqueletos';
import { EstadoConsulta } from '@/compartido/ui/EstadoConsulta';
import { EstadoVacio } from '@/compartido/ui/EstadoVacio';
import { IconoServicios } from '@/compartido/ui/iconos';

import { useServicios } from '../aplicacion/servicios';
import { FilaServicio } from './FilaServicio';

const t = textos.servicios;

interface Props {
  valor?: string;
  alElegir: (servicioId: string) => void;
}

/** Lista de servicios disponibles para elegir uno. */
export function SelectorServicio({ valor, alElegir }: Props) {
  return (
    <EstadoConsulta
      consulta={useServicios()}
      esqueleto={<EsqueletoTarjetas alto="h-22" />}
      estaVacio={(servicios) => servicios.length === 0}
      vacio={
        <EstadoVacio iconos={[IconoServicios]} titulo={t.vacioTitulo} detalle={t.vacioCliente} />
      }
    >
      {(servicios) => (
        <View className="gap-3" accessibilityRole="radiogroup" accessibilityLabel={t.titulo}>
          {servicios.map((servicio, indice) => (
            <Aparecer key={servicio.id} indice={indice}>
              <FilaServicio
                servicio={servicio}
                elegido={servicio.id === valor}
                onPress={() => alElegir(servicio.id)}
              />
            </Aparecer>
          ))}
        </View>
      )}
    </EstadoConsulta>
  );
}
