import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'expo-router';
import { Switch } from 'heroui-native/switch';
import { Controller, useForm } from 'react-hook-form';
import { View } from 'react-native';

import { textos } from '@/compartido/textos/es';
import { formatoDuracion } from '@/compartido/utilidades/fechas';
import { BarraAcciones } from '@/compartido/ui/BarraAcciones';
import { Boton } from '@/compartido/ui/Boton';
import { CampoTexto } from '@/compartido/ui/CampoTexto';
import { Formulario } from '@/compartido/ui/Formulario';
import { Opciones } from '@/compartido/ui/Opciones';
import { SelectorImagen } from '@/compartido/ui/SelectorImagen';
import { Tarjeta } from '@/compartido/ui/Tarjeta';
import { Texto } from '@/compartido/ui/Texto';
import { useAvisos } from '@/compartido/ui/useAvisos';

import { useGuardarServicio } from '../aplicacion/servicios';
import {
  DURACIONES,
  enmascararPrecio,
  esquemaServicio,
  precioVisible,
} from '../dominio/esquema';
import type { Servicio } from '../dominio/servicio';
import { EliminarServicio } from './EliminarServicio';

const t = textos.servicios;

/** Sin servicio, crea uno nuevo; con servicio, lo edita y permite eliminarlo. */
export function FormularioServicio({ servicio }: { servicio?: Servicio }) {
  const router = useRouter();
  const avisos = useAvisos();
  const { mutate, isPending } = useGuardarServicio(servicio?.id);
  const { control, handleSubmit } = useForm({
    resolver: zodResolver(esquemaServicio),
    defaultValues: {
      nombre: servicio?.nombre ?? '',
      descripcion: servicio?.descripcion ?? '',
      precio: servicio ? precioVisible(servicio.precio) : '',
      duracion: servicio?.duracion ?? 30,
      imagen: servicio?.imagen ?? null,
      activo: servicio?.activo ?? true,
    },
  });
  // Un servicio puede traer del servidor una duración fuera de la lista: se conserva como opción.
  const duraciones = [...new Set([...DURACIONES, servicio?.duracion ?? 30])].sort((a, b) => a - b);

  const guardar = handleSubmit((datos) =>
    mutate(datos, {
      onSuccess: () => {
        avisos.exito(servicio ? t.guardado : t.creado);
        router.dismissTo('/servicios');
      },
      onError: avisos.error,
    }),
  );

  return (
    <>
      <View className="flex-1">
        <Formulario conBarra>
          <Controller
            control={control}
            name="imagen"
            render={({ field }) => (
              <SelectorImagen
                valor={field.value}
                alCambiar={field.onChange}
                proporcion={[2, 1]}
                etiqueta={t.imagen}
              />
            )}
          />
          <CampoTexto control={control} nombre="nombre" etiqueta={t.nombre} maxLength={60} />
          <CampoTexto
            control={control}
            nombre="precio"
            etiqueta={t.precio}
            keyboardType="number-pad"
            transformar={enmascararPrecio}
          />
          <CampoTexto
            control={control}
            nombre="descripcion"
            etiqueta={t.descripcion}
            multiline
            maxLength={200}
          />
          <Controller
            control={control}
            name="duracion"
            render={({ field }) => (
              <View className="gap-2">
                <Texto className="font-medium">{t.duracion}</Texto>
                <Opciones
                  opciones={duraciones.map((minutos) => ({
                    valor: String(minutos),
                    texto: formatoDuracion(minutos),
                  }))}
                  valor={String(field.value)}
                  alCambiar={(valor) => field.onChange(Number(valor))}
                  etiqueta={t.duracion}
                  alBorde
                />
              </View>
            )}
          />
          <Controller
            control={control}
            name="activo"
            render={({ field }) => (
              <Tarjeta className="flex-row items-center gap-4">
                <View className="flex-1">
                  <Texto variante="titulo">{t.activo}</Texto>
                  <Texto variante="detalle">{t.activoDetalle}</Texto>
                </View>
                <Switch
                  isSelected={field.value}
                  onSelectedChange={field.onChange}
                  accessibilityLabel={t.activo}
                  hitSlop={12}
                  className="border border-field-border"
                />
              </Tarjeta>
            )}
          />
          {servicio && <EliminarServicio servicioId={servicio.id} />}
        </Formulario>
      </View>
      <BarraAcciones alBorde sobreTeclado>
        <Boton
          texto={servicio ? textos.comunes.guardar : t.crear}
          cargando={isPending}
          onPress={() => void guardar()}
        />
      </BarraAcciones>
    </>
  );
}
