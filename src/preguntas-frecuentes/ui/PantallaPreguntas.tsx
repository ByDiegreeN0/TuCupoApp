import { Accordion } from 'heroui-native/accordion';
import { useState } from 'react';
import { ScrollView, View } from 'react-native';

import { textos } from '@/compartido/textos/es';
import { CampoBusqueda } from '@/compartido/ui/CampoBusqueda';
import { EsqueletoTarjetas } from '@/compartido/ui/Esqueletos';
import { EstadoConsulta } from '@/compartido/ui/EstadoConsulta';
import { EstadoVacio } from '@/compartido/ui/EstadoVacio';
import { IconoBuscar, IconoPreguntas } from '@/compartido/ui/iconos';
import { Pantalla } from '@/compartido/ui/Pantalla';
import { Texto } from '@/compartido/ui/Texto';

import { usePreguntas } from '../aplicacion/usePreguntas';
import { filtrarPreguntas, type PreguntaFrecuente } from '../dominio/preguntaFrecuente';

const t = textos.preguntas;

export function PantallaPreguntas() {
  const [busqueda, setBusqueda] = useState('');
  return (
    <Pantalla titulo={t.titulo}>
      <View className="px-5 pb-2">
        <CampoBusqueda valor={busqueda} alCambiar={setBusqueda} ayuda={t.buscar} />
      </View>
      <ScrollView
        contentContainerStyle={{ padding: 20, paddingTop: 12, paddingBottom: 40 }}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
      >
        <EstadoConsulta
          consulta={usePreguntas()}
          esqueleto={<EsqueletoTarjetas cantidad={6} alto="h-16" />}
          estaVacio={(preguntas) => preguntas.length === 0}
          vacio={
            <EstadoVacio
              iconos={[IconoPreguntas]}
              titulo={t.vacioTitulo}
              detalle={t.vacioDetalle}
            />
          }
        >
          {(preguntas) => <Lista preguntas={filtrarPreguntas(preguntas, busqueda)} />}
        </EstadoConsulta>
      </ScrollView>
    </Pantalla>
  );
}

function Lista({ preguntas }: { preguntas: PreguntaFrecuente[] }) {
  if (preguntas.length === 0) {
    return (
      <EstadoVacio
        iconos={[IconoBuscar]}
        titulo={t.sinResultados}
        detalle={t.sinResultadosDetalle}
      />
    );
  }
  return (
    <Accordion selectionMode="single" variant="surface" className="rounded-3xl">
      {preguntas.map(({ id, pregunta, respuesta }) => (
        <Accordion.Item key={id} value={id}>
          <Accordion.Trigger className="min-h-16 gap-4">
            <Texto variante="titulo" className="flex-1">
              {pregunta}
            </Texto>
            <Accordion.Indicator iconProps={{ size: 18 }} />
          </Accordion.Trigger>
          <Accordion.Content>
            <Texto className="text-muted">{respuesta}</Texto>
          </Accordion.Content>
        </Accordion.Item>
      ))}
    </Accordion>
  );
}
