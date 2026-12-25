import { textos } from '@/compartido/textos/es';
import { Pantalla } from '@/compartido/ui/Pantalla';

import { FormularioServicio } from './FormularioServicio';

export function PantallaNuevoServicio() {
  return (
    <Pantalla titulo={textos.servicios.nuevo} atras>
      <FormularioServicio />
    </Pantalla>
  );
}
