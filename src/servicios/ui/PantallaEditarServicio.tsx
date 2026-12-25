import { useLocalSearchParams } from 'expo-router';

import { textos } from '@/compartido/textos/es';
import { EsqueletoDetalle } from '@/compartido/ui/Esqueletos';
import { EstadoConsulta } from '@/compartido/ui/EstadoConsulta';
import { Pantalla } from '@/compartido/ui/Pantalla';

import { useServicio } from '../aplicacion/servicios';
import { FormularioServicio } from './FormularioServicio';

export function PantallaEditarServicio() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return (
    <Pantalla titulo={textos.servicios.editar} atras>
      <EstadoConsulta consulta={useServicio(id)} esqueleto={<EsqueletoDetalle />}>
        {(servicio) => <FormularioServicio servicio={servicio} />}
      </EstadoConsulta>
    </Pantalla>
  );
}
