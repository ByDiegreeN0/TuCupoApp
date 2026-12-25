import { useRouter } from 'expo-router';
import { View } from 'react-native';

import { Can, useSesion } from '@/autenticacion';
import { textos } from '@/compartido/textos/es';
import { Aparecer } from '@/compartido/ui/Aparecer';
import { BarraAcciones } from '@/compartido/ui/BarraAcciones';
import { Boton } from '@/compartido/ui/Boton';
import { EsqueletoTarjetas } from '@/compartido/ui/Esqueletos';
import { EstadoConsulta } from '@/compartido/ui/EstadoConsulta';
import { EstadoError } from '@/compartido/ui/EstadoError';
import { EstadoVacio } from '@/compartido/ui/EstadoVacio';
import {
  IconoCalendario,
  IconoCalendarioMas,
  IconoPendiente,
  IconoServicios,
} from '@/compartido/ui/iconos';
import { ListaPaginada } from '@/compartido/ui/ListaPaginada';
import { Pantalla } from '@/compartido/ui/Pantalla';
import { Texto } from '@/compartido/ui/Texto';

import { useCitas } from '../aplicacion/consultas';
import { TarjetaCita } from './TarjetaCita';
import { TarjetaProxima } from './TarjetaProxima';

const { inicio: t, agendar } = textos.citas;

export function PantallaInicio() {
  const router = useRouter();
  const nombre = useSesion(({ usuario }) => usuario?.nombre.split(' ')[0] ?? '');
  const proximas = useCitas({ vista: 'PROXIMAS', orden: 'asc' });
  const historico = useCitas({ vista: 'HISTORICO', orden: 'desc' });

  const irAgendar = () => router.push('/agendar');
  const refrescar = () => Promise.all([proximas.refetch(), historico.refetch()]);
  const fallaTodo = proximas.isError && historico.isError && !proximas.data && !historico.data;
  const sinNada = proximas.data?.total === 0 && historico.data?.total === 0;

  return (
    <Pantalla titulo={t.saludo(nombre)}>
      {sinNada ? (
        <View className="flex-1 justify-center">
          <EstadoVacio
            iconos={[IconoServicios, IconoCalendario, IconoPendiente]}
            titulo={t.vacioTitulo}
            detalle={t.vacioDetalle}
          />
        </View>
      ) : fallaTodo ? (
        <View className="flex-1 justify-center">
          <EstadoError
            error={proximas.error}
            reintentando={proximas.isFetching}
            alReintentar={() => void refrescar()}
          />
        </View>
      ) : (
        <ListaPaginada
          consulta={historico}
          clave={({ id }) => id}
          dibujar={(cita) => <TarjetaCita cita={cita} />}
          alRefrescar={refrescar}
          vacio={<Texto className="text-muted">{t.sinHistorico}</Texto>}
          encabezado={
            <View className="gap-3">
              <EstadoConsulta
                consulta={proximas}
                esqueleto={<EsqueletoTarjetas cantidad={1} alto="h-64" />}
                estaVacio={({ elementos }) => elementos.length === 0}
                vacio={<Texto className="text-muted">{t.sinProximas}</Texto>}
              >
                {({ elementos: [siguiente, ...otras] }) => (
                  <>
                    {siguiente && (
                      <Aparecer>
                        <TarjetaProxima cita={siguiente} />
                      </Aparecer>
                    )}
                    {otras.length > 0 && (
                      <Texto variante="seccion" className="mt-4">
                        {t.proximas}
                      </Texto>
                    )}
                    {otras.map((cita, indice) => (
                      <Aparecer key={cita.id} indice={indice + 1}>
                        <TarjetaCita cita={cita} />
                      </Aparecer>
                    ))}
                  </>
                )}
              </EstadoConsulta>
              <Texto variante="seccion" className="mt-4">
                {t.historico}
              </Texto>
            </View>
          }
        />
      )}
      <Can permission="appointments.own.create">
        <BarraAcciones>
          <Boton texto={agendar} icono={IconoCalendarioMas} onPress={irAgendar} />
        </BarraAcciones>
      </Can>
    </Pantalla>
  );
}
