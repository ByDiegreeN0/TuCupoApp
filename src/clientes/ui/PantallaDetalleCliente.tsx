import { useLocalSearchParams } from 'expo-router';
import { useState, type ReactElement } from 'react';
import { View } from 'react-native';

import { ESTADOS_CITA, TarjetaCita, useCitas, type EstadoCita } from '@/citas';
import { textos } from '@/compartido/textos/es';
import { claveDia, formatoDiaRelativo, formatoFecha } from '@/compartido/utilidades/fechas';
import { Aparecer } from '@/compartido/ui/Aparecer';
import { AvatarPersona } from '@/compartido/ui/AvatarPersona';
import { EsqueletoDetalle } from '@/compartido/ui/Esqueletos';
import { EstadoConsulta } from '@/compartido/ui/EstadoConsulta';
import { FilaDato } from '@/compartido/ui/FilaDato';
import { ListaPaginada } from '@/compartido/ui/ListaPaginada';
import { Opciones } from '@/compartido/ui/Opciones';
import { Pantalla } from '@/compartido/ui/Pantalla';
import { Tarjeta } from '@/compartido/ui/Tarjeta';
import { Texto } from '@/compartido/ui/Texto';

import { useCliente } from '../aplicacion/consultas';
import type { ClienteDetalle } from '../dominio/cliente';

const t = textos.clientes;
type Filtro = EstadoCita | 'TODAS';
const FILTROS: { valor: Filtro; texto: string }[] = [
  { valor: 'TODAS', texto: textos.citas.filtros.todas },
  ...ESTADOS_CITA.map((valor) => ({ valor, texto: textos.citas.filtros[valor] })),
];

/** Datos del cliente (solo lectura) y su historial de citas. */
export function PantallaDetalleCliente() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const consulta = useCliente(id);
  return (
    <Pantalla titulo={consulta.data?.nombre ?? t.titulo} atras>
      <EstadoConsulta consulta={consulta} esqueleto={<EsqueletoDetalle />}>
        {(cliente) => (
          <Historial
            clienteId={id}
            alRefrescar={consulta.refetch}
            encabezado={<FichaCliente cliente={cliente} />}
          />
        )}
      </EstadoConsulta>
    </Pantalla>
  );
}

interface HistorialProps {
  clienteId: string;
  encabezado: ReactElement;
  alRefrescar: () => Promise<unknown>;
}

function Historial({ clienteId, encabezado, alRefrescar }: HistorialProps) {
  const [filtro, setFiltro] = useState<Filtro>('TODAS');
  const citas = useCitas({
    clienteId,
    estado: filtro === 'TODAS' ? undefined : filtro,
    orden: 'desc',
  });
  return (
    <ListaPaginada
      consulta={citas}
      clave={(cita) => cita.id}
      dibujar={(cita) => <TarjetaCita cita={cita} />}
      alRefrescar={() => Promise.all([alRefrescar(), citas.refetch()])}
      vacio={<Texto className="py-4 text-muted">{textos.citas.sinCitas}</Texto>}
      encabezado={
        <View className="gap-3">
          {encabezado}
          <Texto variante="seccion" className="mt-4">
            {t.historico}
          </Texto>
          <Opciones
            opciones={FILTROS}
            valor={filtro}
            alCambiar={setFiltro}
            etiqueta={t.filtro}
            alBorde
          />
        </View>
      }
    />
  );
}

function FichaCliente({ cliente }: { cliente: ClienteDetalle }) {
  const { nombre, foto, correo, telefono, fechaNacimiento, fechaRegistro, notas } = cliente;
  const { totalVisitas, ultimaVisita } = cliente;
  return (
    <Aparecer>
      <View className="gap-3">
        <View className="flex-row items-center gap-5 pb-2">
          <AvatarPersona nombre={nombre} foto={foto} tamano="lg" />
          <View accessible>
            <Texto variante="cifra" className="text-5xl" maxFontSizeMultiplier={1.2}>
              {totalVisitas}
            </Texto>
            <Texto variante="detalle">{t.visitas}</Texto>
          </View>
          <View accessible className="flex-1">
            <Texto variante="cifra" className="text-2xl" numberOfLines={2}>
              {ultimaVisita ? formatoDiaRelativo(claveDia(ultimaVisita), new Date()) : t.sinVisitas}
            </Texto>
            <Texto variante="detalle">{t.ultimaVisita}</Texto>
          </View>
        </View>
        <Tarjeta className="divide-y divide-separator py-2">
          <FilaDato etiqueta={t.correo} valor={correo} />
          <FilaDato etiqueta={t.telefono} valor={telefono} />
          <FilaDato
            etiqueta={t.nacimiento}
            valor={fechaNacimiento ? formatoFecha(fechaNacimiento) : t.sinDato}
          />
          <FilaDato etiqueta={t.registro} valor={formatoFecha(claveDia(fechaRegistro))} />
          <FilaDato etiqueta={t.notas} valor={notas || t.sinNotas} />
        </Tarjeta>
      </View>
    </Aparecer>
  );
}
