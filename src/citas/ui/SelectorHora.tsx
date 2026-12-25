import type { ReactNode } from 'react';
import { View } from 'react-native';

import { textos } from '@/compartido/textos/es';
import { formatoHora, minutosDelDia } from '@/compartido/utilidades/fechas';
import { Aparecer } from '@/compartido/ui/Aparecer';
import { EsqueletoTarjetas } from '@/compartido/ui/Esqueletos';
import { EstadoConsulta } from '@/compartido/ui/EstadoConsulta';
import { EstadoVacio } from '@/compartido/ui/EstadoVacio';
import { IconoPendiente } from '@/compartido/ui/iconos';
import { Opcion } from '@/compartido/ui/Opciones';
import { Texto } from '@/compartido/ui/Texto';

import { useDisponibilidad } from '../aplicacion/consultas';
import type { ConsultaDisponibilidad } from '../dominio/RepositorioCitas';

const { reserva: t } = textos.citas;
const MEDIODIA = 12 * 60;

interface Props extends Partial<ConsultaDisponibilidad> {
  valor?: string;
  alElegir: (inicio: string) => void;
  /** Qué ofrecer si ese día ya no quedan horas. */
  accionVacia?: ReactNode;
}

/** Horas libres del día, separadas en mañana y tarde. */
export function SelectorHora({ valor, alElegir, accionVacia, ...consulta }: Props) {
  return (
    <EstadoConsulta
      consulta={useDisponibilidad(consulta)}
      esqueleto={<EsqueletoTarjetas cantidad={3} alto="h-14" />}
      estaVacio={(horas) => horas.length === 0}
      vacio={
        <EstadoVacio
          iconos={[IconoPendiente]}
          titulo={t.sinHorasTitulo}
          detalle={t.sinHorasDetalle}
          accion={accionVacia}
        />
      }
    >
      {(horas) => {
        const grupos = [
          { titulo: t.manana, horas: horas.filter((hora) => minutosDelDia(hora) < MEDIODIA) },
          { titulo: t.tarde, horas: horas.filter((hora) => minutosDelDia(hora) >= MEDIODIA) },
        ];
        return (
          <View className="gap-5">
            {grupos.map(
              (grupo, indice) =>
                grupo.horas.length > 0 && (
                  <Aparecer key={grupo.titulo} indice={indice}>
                    <Texto variante="titulo" className="pb-3">
                      {grupo.titulo}
                    </Texto>
                    <View
                      className="flex-row flex-wrap gap-2"
                      accessibilityRole="radiogroup"
                      accessibilityLabel={grupo.titulo}
                    >
                      {grupo.horas.map((hora) => (
                        <Opcion
                          key={hora}
                          texto={formatoHora(hora)}
                          elegida={hora === valor}
                          onPress={() => alElegir(hora)}
                        />
                      ))}
                    </View>
                  </Aparecer>
                ),
            )}
          </View>
        );
      }}
    </EstadoConsulta>
  );
}
