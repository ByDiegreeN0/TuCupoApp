import { useThemeColor } from 'heroui-native/hooks';
import { useState } from 'react';
import { View, type GestureResponderEvent } from 'react-native';
import { BarChart } from 'react-native-gifted-charts';
import Animated, { FadeIn } from 'react-native-reanimated';

import { textos } from '@/compartido/textos/es';
import { DURACION } from '@/compartido/ui/movimiento';
import { Texto } from '@/compartido/ui/Texto';

import { escala } from '../dominio/escala';
import { completarSerie, etiquetaEje, etiquetaPunto } from '../dominio/periodo';
import type { Periodo, PuntoSerie } from '../dominio/resumen';
import { PARTES, useColoresPartes } from './TotalesPeriodo';

const t = textos.dashboard;
const ALTO = 150;
const ANCHO_EJE = 28;
const ANCHO_ETIQUETA = 32;
const BARRA_MAXIMA = 24;
const SEPARACION = 2;

const totalDe = ({ completadas, pendientes, canceladas }: PuntoSerie) =>
  completadas + pendientes + canceladas;

interface Props {
  serie: PuntoSerie[];
  periodo: Periodo;
}

/** Barras apiladas por estado. Se tocan o se recorren con el dedo para leer cada punto. */
export function GraficaCitas({ serie, periodo }: Props) {
  const [ancho, setAncho] = useState(0);
  const [elegido, setElegido] = useState<number | null>(null);
  const colores = useColoresPartes();
  const [linea, apagado] = useThemeColor(['separator', 'muted']);

  const puntos = completarSerie(serie, periodo);
  const { paso, tramos } = escala(Math.max(...puntos.map(totalDe)));
  const maximo = paso * tramos;
  const espacio = ancho / puntos.length;
  const barra = Math.min(BARRA_MAXIMA, espacio * 0.68);

  const punto = elegido === null ? undefined : puntos[elegido];
  const tituloPunto = punto && etiquetaPunto(punto.posicion, periodo);

  const leer = ({ nativeEvent }: GestureResponderEvent) =>
    setElegido(
      Math.max(0, Math.min(puntos.length - 1, Math.floor(nativeEvent.locationX / espacio))),
    );
  const mover = (pasos: number) =>
    setElegido((actual) =>
      Math.max(0, Math.min(puntos.length - 1, actual === null ? 0 : actual + pasos)),
    );

  /** El espacio entre estados sale de la propia barra; en una muy corta se la comería. */
  const separar = (valor: number) => ((valor / maximo) * ALTO > SEPARACION * 2 ? SEPARACION : 0);
  const datos = puntos.map((actual) => ({
    stacks: PARTES.map(({ clave }, indice) => ({ value: actual[clave], color: colores[indice] }))
      // La librería falla con una pila sin partes: un punto sin citas conserva la primera, en cero.
      .filter(({ value }, indice) => value > 0 || (indice === 0 && totalDe(actual) === 0))
      .map((parte, indice) => ({
        ...parte,
        marginBottom: indice === 0 ? 0 : separar(parte.value),
      })),
  }));

  return (
    <View className="gap-3">
      <View>
        <Texto variante="titulo">{tituloPunto ?? t.grafica[periodo.tipo]}</Texto>
        <Texto variante="detalle">{punto ? t.detallePunto(punto) : t.ayudaGrafica}</Texto>
      </View>
      <View
        accessible
        accessibilityRole="adjustable"
        accessibilityLabel={t.grafica[periodo.tipo]}
        accessibilityValue={{
          text: punto ? `${tituloPunto}: ${t.detallePunto(punto)}` : t.ayudaGrafica,
        }}
        accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
        onAccessibilityAction={({ nativeEvent }) =>
          mover(nativeEvent.actionName === 'increment' ? 1 : -1)
        }
        onLayout={({ nativeEvent }) => setAncho(nativeEvent.layout.width - ANCHO_EJE)}
        style={{ minHeight: ALTO + 40 }}
      >
        {ancho > 0 && (
          // El contenedor ya se anuncia como un solo control: el dibujo no se lee pieza por pieza.
          <Animated.View
            entering={FadeIn.duration(DURACION.lenta)}
            importantForAccessibility="no-hide-descendants"
          >
            {elegido !== null && (
              <View
                className="absolute rounded-lg bg-surface-tertiary"
                style={{ left: ANCHO_EJE + espacio * elegido, width: espacio, height: ALTO + 12 }}
              />
            )}
            <BarChart
              stackData={datos}
              width={ancho}
              height={ALTO}
              barWidth={barra}
              spacing={espacio - barra}
              initialSpacing={(espacio - barra) / 2}
              endSpacing={0}
              maxValue={maximo}
              noOfSections={tramos}
              stepValue={paso}
              yAxisLabelWidth={ANCHO_EJE}
              yAxisThickness={0}
              xAxisColor={linea}
              rulesColor={linea}
              rulesType="solid"
              yAxisTextStyle={{ color: apagado, fontSize: 12, fontFamily: 'Barlow_400Regular' }}
              xAxisLabelsHeight={0}
              stackBorderTopLeftRadius={Math.min(4, barra / 2)}
              stackBorderTopRightRadius={Math.min(4, barra / 2)}
              disableScroll
              disablePress
            />
            {/* Etiquetas propias: las de la librería se cortan cuando la barra es angosta. */}
            <View className="h-5" style={{ marginLeft: ANCHO_EJE }}>
              {puntos.map(({ posicion }, indice) => {
                const etiqueta = etiquetaEje(posicion, periodo);
                if (!etiqueta) return null;
                return (
                  <Texto
                    key={posicion}
                    className="absolute text-center text-xs text-muted"
                    maxFontSizeMultiplier={1.1}
                    style={{
                      left: espacio * (indice + 0.5) - ANCHO_ETIQUETA / 2,
                      width: ANCHO_ETIQUETA,
                    }}
                  >
                    {etiqueta}
                  </Texto>
                );
              })}
            </View>
            <View
              className="absolute bottom-0 top-0"
              style={{ left: ANCHO_EJE, width: ancho }}
              onStartShouldSetResponder={() => true}
              onMoveShouldSetResponder={() => true}
              onResponderGrant={leer}
              onResponderMove={leer}
            />
          </Animated.View>
        )}
      </View>
    </View>
  );
}
