import { useState } from 'react';
import { View } from 'react-native';

import { textos } from '@/compartido/textos/es';
import { CampoBusqueda } from '@/compartido/ui/CampoBusqueda';
import { EstadoVacio } from '@/compartido/ui/EstadoVacio';
import { IconoBuscar, IconoClientes } from '@/compartido/ui/iconos';
import { ListaPaginada } from '@/compartido/ui/ListaPaginada';
import { Pantalla } from '@/compartido/ui/Pantalla';
import { useTextoEstable } from '@/compartido/ui/useTextoEstable';

import { useClientes } from '../aplicacion/consultas';
import { TarjetaCliente } from './TarjetaCliente';

const t = textos.clientes;

/** Solo consulta: administración no crea ni modifica clientes. */
export function PantallaClientes() {
  const [busqueda, setBusqueda] = useState('');
  const estable = useTextoEstable(busqueda.trim());
  const consulta = useClientes(estable);
  const total = consulta.data?.total;

  return (
    <Pantalla
      titulo={t.titulo}
      detalle={estable === '' && total !== undefined ? t.total(total) : undefined}
    >
      <View className="px-5 pb-2 pt-1">
        <CampoBusqueda valor={busqueda} alCambiar={setBusqueda} ayuda={t.buscar} />
      </View>
      <ListaPaginada
        consulta={consulta}
        clave={({ id }) => id}
        dibujar={(cliente) => <TarjetaCliente cliente={cliente} />}
        vacio={
          estable === '' ? (
            <EstadoVacio iconos={[IconoClientes]} titulo={t.vacioTitulo} detalle={t.vacioDetalle} />
          ) : (
            <EstadoVacio
              iconos={[IconoBuscar]}
              titulo={t.sinResultados}
              detalle={t.sinResultadosDetalle}
            />
          )
        }
      />
    </Pantalla>
  );
}
