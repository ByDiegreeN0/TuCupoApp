import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';

import { Can } from '@/autenticacion';
import { rutas } from '@/compartido/navegacion/rutas';
import { textos } from '@/compartido/textos/es';
import { claveDia, formatoDiaRelativo, formatoDuracion } from '@/compartido/utilidades/fechas';
import { formatoCOP } from '@/compartido/utilidades/moneda';
import { Aparecer } from '@/compartido/ui/Aparecer';
import { AvatarPersona } from '@/compartido/ui/AvatarPersona';
import { BarraAcciones } from '@/compartido/ui/BarraAcciones';
import { Boton } from '@/compartido/ui/Boton';
import { EsqueletoDetalle } from '@/compartido/ui/Esqueletos';
import { EstadoConsulta } from '@/compartido/ui/EstadoConsulta';
import { FilaDato } from '@/compartido/ui/FilaDato';
import { Icono } from '@/compartido/ui/Icono';
import { IconoAdelante, IconoEditar } from '@/compartido/ui/iconos';
import { Pantalla } from '@/compartido/ui/Pantalla';
import { Tarjeta } from '@/compartido/ui/Tarjeta';
import { Texto } from '@/compartido/ui/Texto';

import { useCita } from '../aplicacion/consultas';
import type { CitaConDetalle } from '../dominio/cita';
import { puedeModificarse } from '../dominio/reglas';
import { DialogoCancelar } from './DialogoCancelar';
import { DialogoEstado } from './DialogoEstado';
import { EtiquetaEstado } from './EtiquetaEstado';
import { HistorialCita } from './HistorialCita';
import { HoraGrande } from './HoraGrande';

const { detalle: t } = textos.citas;

/** La misma pantalla sirve a administración y al cliente: cada bloque se muestra según permisos. */
export function PantallaDetalleCita() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return (
    <Pantalla titulo={t.titulo} atras>
      <EstadoConsulta consulta={useCita(id)} esqueleto={<EsqueletoDetalle />}>
        {(cita) => (
          <>
            <Contenido cita={cita} />
            {puedeModificarse(cita) && <Acciones citaId={cita.id} />}
          </>
        )}
      </EstadoConsulta>
    </Pantalla>
  );
}

function Contenido({ cita }: { cita: CitaConDetalle }) {
  const { inicio, estado, servicio, duracion, precio, descripcion, motivoCancelacion } = cita;
  return (
    <ScrollView contentContainerStyle={{ padding: 20, gap: 12, paddingBottom: 40 }}>
      <Aparecer>
        <EtiquetaEstado estado={estado} />
        <Texto variante="cifra" className="mt-2">
          {formatoDiaRelativo(claveDia(inicio), new Date())}
        </Texto>
        <HoraGrande inicio={inicio} tamano="detalle" />
      </Aparecer>
      <Can permission="appointments.read">
        <Aparecer indice={1}>
          <EnlaceCliente {...cita.cliente} />
        </Aparecer>
      </Can>
      <Aparecer indice={2}>
        <Tarjeta className="divide-y divide-separator py-2">
          <FilaDato etiqueta={t.servicio} valor={servicio.nombre} />
          <FilaDato etiqueta={t.duracion} valor={formatoDuracion(duracion)} />
          <FilaDato etiqueta={t.precio} valor={formatoCOP(precio)} />
          <FilaDato etiqueta={t.descripcion} valor={descripcion || t.sinDescripcion} />
          {estado === 'CANCELADA' && (
            <FilaDato etiqueta={t.motivo} valor={motivoCancelacion ?? t.sinMotivo} />
          )}
        </Tarjeta>
      </Aparecer>
      <Aparecer indice={3}>
        <Texto variante="seccion" className="pb-4 pt-4">
          {t.historial}
        </Texto>
        <HistorialCita cambios={cita.historial} />
      </Aparecer>
    </ScrollView>
  );
}

function EnlaceCliente({ id, nombre, telefono, foto }: CitaConDetalle['cliente']) {
  const router = useRouter();
  return (
    <Pressable
      onPress={() => router.push(rutas.cliente(id))}
      accessibilityRole="link"
      accessibilityLabel={`${t.cliente}: ${nombre}, ${telefono}`}
      className="flex-row items-center gap-4 rounded-3xl bg-surface p-4 active:bg-surface-tertiary"
    >
      <AvatarPersona nombre={nombre} foto={foto} />
      <View className="flex-1">
        <Texto variante="titulo">{nombre}</Texto>
        <Texto variante="detalle">{telefono}</Texto>
      </View>
      <Icono icono={IconoAdelante} tono="muted" />
    </Pressable>
  );
}

function Acciones({ citaId }: { citaId: string }) {
  const router = useRouter();
  const [abierto, setAbierto] = useState<'estado' | 'cancelar' | null>(null);
  const cerrar = () => setAbierto(null);

  return (
    <Can permission={['appointments.write', 'appointments.own.cancel']}>
      <BarraAcciones alBorde>
        <Can permission="appointments.write">
          <View className="flex-row gap-2">
            <Boton
              texto={t.editar}
              icono={IconoEditar}
              variante="secondary"
              className="flex-1"
              onPress={() => router.push(rutas.editarCita(citaId))}
            />
            <Boton
              texto={t.cambiarEstado}
              className="flex-1"
              onPress={() => setAbierto('estado')}
            />
          </View>
          <DialogoEstado
            citaId={citaId}
            abierto={abierto === 'estado'}
            alCerrar={cerrar}
            alCancelarCita={() => setAbierto('cancelar')}
          />
        </Can>
        <Boton texto={t.cancelar} variante="danger-soft" onPress={() => setAbierto('cancelar')} />
        <DialogoCancelar citaId={citaId} abierto={abierto === 'cancelar'} alCerrar={cerrar} />
      </BarraAcciones>
    </Can>
  );
}
