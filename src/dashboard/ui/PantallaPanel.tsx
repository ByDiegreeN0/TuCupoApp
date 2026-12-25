import { useMemo, useState } from 'react';
import { View } from 'react-native';

import { TarjetaCita, useCitas } from '@/citas';
import { textos } from '@/compartido/textos/es';
import { Aparecer } from '@/compartido/ui/Aparecer';
import { Hueso } from '@/compartido/ui/Esqueletos';
import { EstadoConsulta } from '@/compartido/ui/EstadoConsulta';
import { EstadoError } from '@/compartido/ui/EstadoError';
import { EstadoVacio } from '@/compartido/ui/EstadoVacio';
import { IconoCalendario } from '@/compartido/ui/iconos';
import { ListaPaginada } from '@/compartido/ui/ListaPaginada';
import { Pantalla } from '@/compartido/ui/Pantalla';
import { Tarjeta } from '@/compartido/ui/Tarjeta';
import { Texto } from '@/compartido/ui/Texto';

import { useResumen } from '../aplicacion/useResumen';
import { consultaDePeriodo, periodoActual } from '../dominio/periodo';
import type { Periodo } from '../dominio/resumen';
import { GraficaCitas } from './GraficaCitas';
import { SelectorPeriodo } from './SelectorPeriodo';
import { TotalesPeriodo } from './TotalesPeriodo';

const t = textos.dashboard;

export function PantallaPanel() {
  const [periodo, setPeriodo] = useState<Periodo>(() => periodoActual('DIA', new Date()));
  const consulta = useMemo(() => consultaDePeriodo(periodo), [periodo]);
  const { desde, hasta } = consulta;
  const esDia = periodo.tipo === 'DIA';
  const resumen = useResumen(consulta);
  // El día se lee como agenda, de la primera cita a la última; lo demás, de lo reciente a lo antiguo.
  const citas = useCitas({ desde, hasta, orden: esDia ? 'asc' : 'desc' });
  const refrescar = () => Promise.all([resumen.refetch(), citas.refetch()]);

  return (
    <Pantalla titulo={t.titulo}>
      <SelectorPeriodo periodo={periodo} alCambiar={setPeriodo} />
      {resumen.isError && !resumen.data ? (
        <View className="flex-1 justify-center">
          <EstadoError
            error={resumen.error}
            reintentando={resumen.isFetching}
            alReintentar={() => void refrescar()}
          />
        </View>
      ) : (
        <ListaPaginada
          consulta={citas}
          clave={({ id }) => id}
          dibujar={(cita) => <TarjetaCita cita={cita} mostrarCliente ocultarDia={esDia} />}
          alRefrescar={refrescar}
          vacio={
            <EstadoVacio
              iconos={[IconoCalendario]}
              titulo={t.vacioTitulo}
              detalle={t.vacioDetalle}
            />
          }
          encabezado={
            <View className="gap-3">
              <EstadoConsulta consulta={resumen} esqueleto={<Hueso className="h-120 w-full" />}>
                {({ totales, serie }) => (
                  <Aparecer key={`${periodo.tipo}-${periodo.ancla}`}>
                    <Tarjeta className="gap-6">
                      <TotalesPeriodo totales={totales} />
                      {totales.agendadas > 0 && <GraficaCitas serie={serie} periodo={periodo} />}
                    </Tarjeta>
                  </Aparecer>
                )}
              </EstadoConsulta>
              {citas.data?.total !== 0 && (
                <Texto variante="seccion" className="mt-4">
                  {t.lista}
                </Texto>
              )}
            </View>
          }
        />
      )}
    </Pantalla>
  );
}
