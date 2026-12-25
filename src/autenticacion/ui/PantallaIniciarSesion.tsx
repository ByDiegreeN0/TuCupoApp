import { zodResolver } from '@hookform/resolvers/zod';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { useForm } from 'react-hook-form';
import { View } from 'react-native';

import { NEGOCIO } from '@/compartido/configuracion/negocio';
import { textos } from '@/compartido/textos/es';
import { Boton } from '@/compartido/ui/Boton';
import { CampoTexto } from '@/compartido/ui/CampoTexto';
import { Formulario } from '@/compartido/ui/Formulario';
import { Texto } from '@/compartido/ui/Texto';
import { useAvisos } from '@/compartido/ui/useAvisos';

import { useIniciarSesion } from '../aplicacion/acceso';
import { esquemaIngreso } from '../dominio/esquemas';
import { PanelDesarrollo } from './PanelDesarrollo';

const t = textos.autenticacion;
const marca = require('@/assets/images/splash-icon.png');

export function PantallaIniciarSesion() {
  const router = useRouter();
  const avisos = useAvisos();
  const { mutate, isPending } = useIniciarSesion();
  const { control, handleSubmit } = useForm({
    resolver: zodResolver(esquemaIngreso),
    defaultValues: { correo: '', clave: '' },
  });
  const entrar = handleSubmit((datos) => mutate(datos, { onError: avisos.error }));

  return (
    <View className="flex-1 bg-background pt-safe">
      <Formulario>
        <View className="flex-row items-center gap-4 pb-4 pt-10">
          <Image source={marca} style={{ width: 72, height: 112 }} contentFit="cover" />
          <View className="flex-1">
            <Texto variante="pantalla" className="text-5xl">
              {NEGOCIO.nombre}
            </Texto>
            <Texto className="text-muted">{NEGOCIO.lema}</Texto>
          </View>
        </View>
        <CampoTexto
          control={control}
          nombre="correo"
          etiqueta={t.correo}
          keyboardType="email-address"
          autoCapitalize="none"
          autoComplete="email"
          returnKeyType="next"
        />
        <CampoTexto
          control={control}
          nombre="clave"
          etiqueta={t.clave}
          secreto
          autoCapitalize="none"
          autoComplete="current-password"
          returnKeyType="go"
          onSubmitEditing={() => void entrar()}
        />
        <Boton texto={t.iniciarSesion} onPress={entrar} cargando={isPending} />
        <View className="items-center">
          <Texto variante="detalle">{t.sinCuenta}</Texto>
          <Boton
            texto={t.crearCuenta}
            variante="ghost"
            tamano="md"
            onPress={() => router.push('/registro')}
          />
        </View>
        <PanelDesarrollo />
      </Formulario>
    </View>
  );
}
