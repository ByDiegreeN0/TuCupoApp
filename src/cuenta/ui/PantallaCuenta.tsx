import { useRouter } from 'expo-router';
import { useState } from 'react';
import { ScrollView, View } from 'react-native';

import { Can, PanelDesarrollo, useSesion } from '@/autenticacion';
import { textos } from '@/compartido/textos/es';
import { formatoFecha } from '@/compartido/utilidades/fechas';
import { Aparecer } from '@/compartido/ui/Aparecer';
import { AvatarPersona } from '@/compartido/ui/AvatarPersona';
import { Boton } from '@/compartido/ui/Boton';
import { Dialogo } from '@/compartido/ui/Dialogo';
import { EsqueletoTarjetas } from '@/compartido/ui/Esqueletos';
import { EstadoConsulta } from '@/compartido/ui/EstadoConsulta';
import { FilaDato } from '@/compartido/ui/FilaDato';
import { IconoEditar, IconoSalir } from '@/compartido/ui/iconos';
import { Pantalla } from '@/compartido/ui/Pantalla';
import { Tarjeta } from '@/compartido/ui/Tarjeta';
import { Texto } from '@/compartido/ui/Texto';

import { usePerfil } from '../aplicacion/perfil';
import type { Perfil } from '../dominio/perfil';

const t = textos.cuenta;

export function PantallaCuenta() {
  const [saliendo, setSaliendo] = useState(false);
  return (
    <Pantalla titulo={t.titulo}>
      <ScrollView
        contentContainerStyle={{ padding: 20, paddingTop: 12, gap: 16, paddingBottom: 40 }}
      >
        <EstadoConsulta
          consulta={usePerfil()}
          esqueleto={<EsqueletoTarjetas cantidad={1} alto="h-80" />}
        >
          {(perfil) => <Datos perfil={perfil} />}
        </EstadoConsulta>
        {/* Fuera del estado de la consulta: siempre se puede salir, aunque falle la red. */}
        <Boton
          texto={t.cerrarSesion}
          icono={IconoSalir}
          variante="danger-soft"
          onPress={() => setSaliendo(true)}
        />
        <PanelDesarrollo />
      </ScrollView>
      <DialogoSalir abierto={saliendo} alCerrar={() => setSaliendo(false)} />
    </Pantalla>
  );
}

function Datos({ perfil }: { perfil: Perfil }) {
  const router = useRouter();
  const { nombre, correo, telefono, foto, fechaNacimiento } = perfil;
  return (
    <Aparecer>
      <Tarjeta className="gap-4">
        <View className="flex-row items-center gap-4">
          <AvatarPersona nombre={nombre} foto={foto} tamano="lg" />
          <Texto variante="seccion" className="flex-1">
            {nombre}
          </Texto>
        </View>
        <View className="divide-y divide-separator">
          <FilaDato etiqueta={t.correo} valor={correo} />
          <FilaDato etiqueta={t.telefono} valor={telefono} />
          <FilaDato
            etiqueta={t.nacimientoCorto}
            valor={fechaNacimiento ? formatoFecha(fechaNacimiento) : t.sinDato}
          />
        </View>
        <Can permission="account.write">
          <Boton
            texto={t.editar}
            icono={IconoEditar}
            variante="secondary"
            onPress={() => router.push('/cuenta/editar')}
          />
        </Can>
      </Tarjeta>
    </Aparecer>
  );
}

function DialogoSalir({ abierto, alCerrar }: { abierto: boolean; alCerrar: () => void }) {
  const cerrarSesion = useSesion((sesion) => sesion.cerrar);
  const [cerrando, setCerrando] = useState(false);
  const salir = () => {
    setCerrando(true);
    void cerrarSesion();
  };
  return (
    <Dialogo
      abierto={abierto}
      alCerrar={alCerrar}
      titulo={t.cerrarTitulo}
      detalle={t.cerrarDetalle}
    >
      <View className="gap-2">
        <Boton texto={t.cerrarSesion} variante="danger-soft" cargando={cerrando} onPress={salir} />
        <Boton texto={t.seguir} variante="ghost" deshabilitado={cerrando} onPress={alCerrar} />
      </View>
    </Dialogo>
  );
}
