import { useRouter } from 'expo-router';
import { FlatList } from 'react-native';

import { Can, usePermissions } from '@/autenticacion';
import { rutas } from '@/compartido/navegacion/rutas';
import { textos } from '@/compartido/textos/es';
import { Aparecer } from '@/compartido/ui/Aparecer';
import { BarraAcciones } from '@/compartido/ui/BarraAcciones';
import { Boton } from '@/compartido/ui/Boton';
import { EsqueletoTarjetas } from '@/compartido/ui/Esqueletos';
import { EstadoConsulta } from '@/compartido/ui/EstadoConsulta';
import { EstadoVacio } from '@/compartido/ui/EstadoVacio';
import { IconoEditar, IconoMas, IconoServicios } from '@/compartido/ui/iconos';
import { Pantalla } from '@/compartido/ui/Pantalla';

import { useServicios } from '../aplicacion/servicios';
import type { Servicio } from '../dominio/servicio';
import { TarjetaServicio } from './TarjetaServicio';

const t = textos.servicios;

/** Catálogo. Quien administra ve también los inactivos y puede editarlos; el cliente agenda. */
export function PantallaServicios() {
  const router = useRouter();
  const { puede } = usePermissions();
  const administra = puede('services.write');
  const consulta = useServicios({ incluirInactivos: administra });

  return (
    <Pantalla titulo={t.titulo}>
      <FlatList
        data={consulta.data ?? []}
        keyExtractor={({ id }) => id}
        contentContainerStyle={{ padding: 20, paddingTop: 12, gap: 16, flexGrow: 1 }}
        renderItem={({ item, index }) => (
          <Aparecer indice={index}>
            <TarjetaServicio servicio={item} accion={<Accion servicio={item} />} />
          </Aparecer>
        )}
        ListEmptyComponent={
          <EstadoConsulta
            consulta={consulta}
            esqueleto={<EsqueletoTarjetas cantidad={3} alto="h-80" />}
            estaVacio={(servicios) => servicios.length === 0}
            vacio={
              <EstadoVacio
                iconos={[IconoServicios]}
                titulo={t.vacioTitulo}
                detalle={administra ? t.vacioAdmin : t.vacioCliente}
              />
            }
          >
            {() => null}
          </EstadoConsulta>
        }
      />
      <Can permission="services.write">
        <BarraAcciones>
          <Boton texto={t.nuevo} icono={IconoMas} onPress={() => router.push('/servicios/nuevo')} />
        </BarraAcciones>
      </Can>
    </Pantalla>
  );
}

function Accion({ servicio: { id, nombre } }: { servicio: Servicio }) {
  const router = useRouter();
  return (
    <>
      <Can permission="services.write">
        <Boton
          texto={textos.comunes.editar}
          etiqueta={`${textos.comunes.editar} ${nombre}`}
          icono={IconoEditar}
          variante="secondary"
          tamano="md"
          onPress={() => router.push(rutas.servicio(id))}
        />
      </Can>
      <Can permission="appointments.own.create">
        <Boton
          texto={t.agendar}
          etiqueta={`${t.agendar} ${nombre}`}
          tamano="md"
          onPress={() => router.push(rutas.agendar(id))}
        />
      </Can>
    </>
  );
}
