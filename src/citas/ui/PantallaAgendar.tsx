import { Stack, useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback } from 'react';
import { useForm } from 'react-hook-form';
import { BackHandler, View } from 'react-native';
import Animated, { FadeInRight } from 'react-native-reanimated';

import { codigoDeError } from '@/compartido/dominio/errores';
import { rutas } from '@/compartido/navegacion/rutas';
import { textos } from '@/compartido/textos/es';
import { BarraAcciones } from '@/compartido/ui/BarraAcciones';
import { BarraProgreso } from '@/compartido/ui/BarraProgreso';
import { Boton } from '@/compartido/ui/Boton';
import { CampoTexto } from '@/compartido/ui/CampoTexto';
import { EsqueletoTarjetas } from '@/compartido/ui/Esqueletos';
import { EstadoConsulta } from '@/compartido/ui/EstadoConsulta';
import { Formulario } from '@/compartido/ui/Formulario';
import { DURACION } from '@/compartido/ui/movimiento';
import { Pantalla, useVolver } from '@/compartido/ui/Pantalla';
import { useAvisos } from '@/compartido/ui/useAvisos';
import { SelectorServicio, useServicio } from '@/servicios';

import { useAgendarCita } from '../aplicacion/acciones';
import { useReserva } from '../aplicacion/useReserva';
import { PASOS } from '../dominio/reserva';
import { ExitoReserva } from './ExitoReserva';
import { ResumenReserva } from './ResumenReserva';
import { SelectorDia } from './SelectorDia';
import { SelectorHora } from './SelectorHora';

const { reserva: t } = textos.citas;

/** El botón atrás de Android retrocede un paso en lugar de perder lo elegido. */
function useAtrasDeAndroid(alVolver: () => void) {
  useFocusEffect(
    useCallback(() => {
      const suscripcion = BackHandler.addEventListener('hardwareBackPress', () => {
        alVolver();
        return true;
      });
      return () => suscripcion.remove();
    }, [alVolver]),
  );
}

export function PantallaAgendar() {
  const router = useRouter();
  const avisos = useAvisos();
  const salir = useVolver();
  const { servicioId } = useLocalSearchParams<{ servicioId?: string }>();
  const [reserva, enviar] = useReserva(servicioId);
  const agendar = useAgendarCita();
  const { control, handleSubmit } = useForm({ defaultValues: { descripcion: '' } });

  const { paso } = reserva;
  const numero = PASOS.indexOf(paso) + 1;
  const primero = paso === 'servicio';
  const volver = () => {
    if (agendar.isSuccess || primero) salir();
    else enviar({ tipo: 'ATRAS' });
  };
  useAtrasDeAndroid(volver);

  function confirmar() {
    const { servicioId: servicio, inicio, descripcion } = reserva;
    if (!servicio || !inicio) return;
    agendar.mutate(
      { servicioId: servicio, inicio, descripcion },
      {
        onError: (error) => {
          avisos.error(error);
          const codigo = codigoDeError(error);
          if (codigo === 'CONFLICTO_HORARIO' || codigo === 'FECHA_PASADA') {
            enviar({ tipo: 'HORA_OCUPADA' });
          }
        },
      },
    );
  }

  if (agendar.data) {
    const { id } = agendar.data;
    return (
      <ExitoReserva
        cita={agendar.data}
        alVer={() => router.replace(rutas.cita(id))}
        alSalir={salir}
      />
    );
  }

  return (
    <Pantalla titulo={t[paso]} detalle={t.paso(numero, PASOS.length)} atras={volver}>
      {/* El gesto de iOS cerraría todo el asistente: solo se permite en el primer paso. */}
      <Stack.Screen options={{ gestureEnabled: primero }} />
      <BarraProgreso valor={numero / PASOS.length} />
      <Formulario key={paso}>
        <Animated.View entering={FadeInRight.duration(DURACION.media)}>
          {paso === 'servicio' && (
            <SelectorServicio
              valor={reserva.servicioId}
              alElegir={(elegido) => enviar({ tipo: 'SERVICIO', servicioId: elegido })}
            />
          )}
          {paso === 'dia' && (
            <SelectorDia valor={reserva.dia} alElegir={(dia) => enviar({ tipo: 'DIA', dia })} />
          )}
          {paso === 'hora' && (
            <SelectorHora
              dia={reserva.dia}
              servicioId={reserva.servicioId}
              valor={reserva.inicio}
              alElegir={(inicio) => enviar({ tipo: 'HORA', inicio })}
              accionVacia={
                <Boton
                  texto={t.cambiarDia}
                  variante="secondary"
                  onPress={() => enviar({ tipo: 'ATRAS' })}
                />
              }
            />
          )}
          {paso === 'descripcion' && (
            <CampoTexto
              control={control}
              nombre="descripcion"
              etiqueta={t.descripcionEtiqueta}
              placeholder={t.descripcionEjemplo}
              maxLength={300}
              multiline
            />
          )}
          {paso === 'resumen' && <Resumen {...reserva} />}
        </Animated.View>
      </Formulario>
      {paso === 'descripcion' && (
        <BarraAcciones alBorde sobreTeclado>
          <Boton
            texto={t.continuar}
            onPress={() =>
              void handleSubmit(({ descripcion }) => enviar({ tipo: 'DESCRIPCION', descripcion }))()
            }
          />
        </BarraAcciones>
      )}
      {paso === 'resumen' && (
        <BarraAcciones alBorde sobreTeclado>
          <Boton texto={t.confirmar} onPress={confirmar} cargando={agendar.isPending} />
        </BarraAcciones>
      )}
    </Pantalla>
  );
}

function Resumen({
  servicioId = '',
  inicio = '',
  descripcion,
}: {
  servicioId?: string;
  inicio?: string;
  descripcion: string;
}) {
  return (
    <EstadoConsulta
      consulta={useServicio(servicioId)}
      esqueleto={<EsqueletoTarjetas cantidad={1} alto="h-96" />}
    >
      {(servicio) => (
        <View>
          <ResumenReserva servicio={servicio} inicio={inicio} descripcion={descripcion} />
        </View>
      )}
    </EstadoConsulta>
  );
}
