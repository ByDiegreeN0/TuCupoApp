import { useLocalSearchParams } from 'expo-router';
import { useReducer } from 'react';
import { useForm } from 'react-hook-form';
import { View } from 'react-native';

import { textos } from '@/compartido/textos/es';
import { claveDia, formatoHora } from '@/compartido/utilidades/fechas';
import { BarraAcciones } from '@/compartido/ui/BarraAcciones';
import { Boton } from '@/compartido/ui/Boton';
import { CampoTexto } from '@/compartido/ui/CampoTexto';
import { EsqueletoDetalle } from '@/compartido/ui/Esqueletos';
import { EstadoConsulta } from '@/compartido/ui/EstadoConsulta';
import { EstadoError } from '@/compartido/ui/EstadoError';
import { Formulario } from '@/compartido/ui/Formulario';
import { Opciones } from '@/compartido/ui/Opciones';
import { Pantalla, useVolver } from '@/compartido/ui/Pantalla';
import { Texto } from '@/compartido/ui/Texto';
import { useAvisos } from '@/compartido/ui/useAvisos';
import { ErrorApp } from '@/compartido/dominio/errores';
import { useServicios, type Servicio } from '@/servicios';

import { useEditarCita } from '../aplicacion/acciones';
import { useCita } from '../aplicacion/consultas';
import type { CitaConDetalle } from '../dominio/cita';
import { puedeModificarse } from '../dominio/reglas';
import { avanzarReserva } from '../dominio/reserva';
import { SelectorDia } from './SelectorDia';
import { SelectorHora } from './SelectorHora';

const { edicion: t, reserva: r } = textos.citas;

export function PantallaEditarCita() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const volver = useVolver();
  return (
    <Pantalla titulo={t.titulo} atras>
      <EstadoConsulta consulta={useCita(id)} esqueleto={<EsqueletoDetalle />}>
        {(cita) =>
          puedeModificarse(cita) ? (
            <FormularioCita cita={cita} />
          ) : (
            <EstadoError
              titulo={t.cerrada}
              error={new ErrorApp('CITA_NO_PENDIENTE')}
              textoAccion={textos.comunes.volver}
              alReintentar={volver}
            />
          )
        }
      </EstadoConsulta>
    </Pantalla>
  );
}

function FormularioCita({ cita }: { cita: CitaConDetalle }) {
  const avisos = useAvisos();
  const volver = useVolver();
  const { mutate, isPending } = useEditarCita(cita.id);
  const { control, handleSubmit } = useForm({ defaultValues: { descripcion: cita.descripcion } });
  // Mismas reglas que al agendar: otro servicio u otro día obligan a elegir la hora de nuevo.
  const [{ servicioId, dia, inicio }, enviar] = useReducer(avanzarReserva, {
    paso: 'resumen',
    servicioId: cita.servicioId,
    dia: claveDia(cita.inicio),
    inicio: cita.inicio,
    descripcion: cita.descripcion,
  });

  const guardar = handleSubmit(({ descripcion }) =>
    mutate(
      { servicioId, inicio, descripcion },
      {
        onSuccess: () => {
          avisos.exito(t.hecho);
          volver();
        },
        onError: avisos.error,
      },
    ),
  );

  return (
    <>
      <Formulario conBarra>
        <Seccion titulo={t.servicio}>
          <EstadoConsulta consulta={useServicios()} esqueleto={<View className="h-12" />}>
            {(servicios) => (
              <Opciones
                etiqueta={t.servicio}
                alBorde
                opciones={opcionesServicio(cita, servicios)}
                valor={servicioId ?? ''}
                alCambiar={(elegido) => enviar({ tipo: 'SERVICIO', servicioId: elegido })}
              />
            )}
          </EstadoConsulta>
          {servicioId !== cita.servicioId && <Texto variante="detalle">{t.avisoPrecio}</Texto>}
        </Seccion>
        <Seccion titulo={t.dia}>
          <SelectorDia valor={dia} alElegir={(elegido) => enviar({ tipo: 'DIA', dia: elegido })} />
        </Seccion>
        <Seccion titulo={t.hora}>
          {inicio === cita.inicio && (
            <Texto className="text-muted">{t.horaActual(formatoHora(inicio))}</Texto>
          )}
          <SelectorHora
            dia={dia}
            servicioId={servicioId}
            excluirCitaId={cita.id}
            valor={inicio}
            alElegir={(elegida) => enviar({ tipo: 'HORA', inicio: elegida })}
          />
        </Seccion>
        <CampoTexto
          control={control}
          nombre="descripcion"
          etiqueta={r.descripcionEtiqueta}
          maxLength={300}
          multiline
        />
      </Formulario>
      <BarraAcciones alBorde sobreTeclado>
        <Boton
          texto={textos.comunes.guardar}
          cargando={isPending}
          deshabilitado={!inicio}
          onPress={() => void guardar()}
        />
      </BarraAcciones>
    </>
  );
}

/** El servicio de la cita va primero, para que se vea de entrada, y aparece aunque ya esté inactivo. */
function opcionesServicio({ servicio }: CitaConDetalle, activos: Servicio[]) {
  const otros = activos.filter(({ id }) => id !== servicio.id);
  return [servicio, ...otros].map(({ id, nombre }) => ({ valor: id, texto: nombre }));
}

function Seccion({ titulo, children }: { titulo: string; children: React.ReactNode }) {
  return (
    <View className="gap-3">
      <Texto variante="seccion">{titulo}</Texto>
      {children}
    </View>
  );
}
