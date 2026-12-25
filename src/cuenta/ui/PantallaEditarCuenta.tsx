import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';

import { enmascararFecha, fechaVisible } from '@/compartido/dominio/validaciones';
import { textos } from '@/compartido/textos/es';
import { Boton } from '@/compartido/ui/Boton';
import { CampoTexto } from '@/compartido/ui/CampoTexto';
import { EsqueletoDetalle } from '@/compartido/ui/Esqueletos';
import { EstadoConsulta } from '@/compartido/ui/EstadoConsulta';
import { FilaDato } from '@/compartido/ui/FilaDato';
import { Formulario } from '@/compartido/ui/Formulario';
import { Pantalla, useVolver } from '@/compartido/ui/Pantalla';
import { SelectorImagen } from '@/compartido/ui/SelectorImagen';
import { Tarjeta } from '@/compartido/ui/Tarjeta';
import { Texto } from '@/compartido/ui/Texto';
import { useAvisos } from '@/compartido/ui/useAvisos';

import { useActualizarPerfil, usePerfil } from '../aplicacion/perfil';
import { esquemaPerfil } from '../dominio/esquema';
import type { Perfil } from '../dominio/perfil';

const t = textos.cuenta;

export function PantallaEditarCuenta() {
  return (
    <Pantalla titulo={t.editar} atras>
      <EstadoConsulta consulta={usePerfil()} esqueleto={<EsqueletoDetalle />}>
        {(perfil) => <FormularioPerfil perfil={perfil} />}
      </EstadoConsulta>
    </Pantalla>
  );
}

function FormularioPerfil({ perfil }: { perfil: Perfil }) {
  const avisos = useAvisos();
  const volver = useVolver();
  const { mutate, isPending } = useActualizarPerfil();
  const { control, handleSubmit } = useForm({
    resolver: zodResolver(esquemaPerfil),
    defaultValues: {
      nombre: perfil.nombre,
      telefono: perfil.telefono,
      fechaNacimiento: fechaVisible(perfil.fechaNacimiento),
      foto: perfil.foto,
    },
  });
  const guardar = handleSubmit((datos) =>
    mutate(datos, {
      onSuccess: () => {
        avisos.exito(t.guardado);
        volver();
      },
      onError: avisos.error,
    }),
  );

  return (
    <Formulario>
      <Controller
        control={control}
        name="foto"
        render={({ field }) => (
          <SelectorImagen
            valor={field.value}
            alCambiar={field.onChange}
            proporcion={[1, 1]}
            etiqueta={t.foto}
            redonda
          />
        )}
      />
      <CampoTexto control={control} nombre="nombre" etiqueta={t.nombre} autoComplete="name" />
      <CampoTexto
        control={control}
        nombre="telefono"
        etiqueta={t.telefono}
        keyboardType="phone-pad"
        autoComplete="tel"
      />
      <CampoTexto
        control={control}
        nombre="fechaNacimiento"
        etiqueta={t.nacimiento}
        placeholder={t.nacimientoEjemplo}
        keyboardType="number-pad"
        returnKeyType="done"
        transformar={enmascararFecha}
      />
      <Tarjeta className="py-2">
        <FilaDato etiqueta={t.correo} valor={perfil.correo} />
        <Texto variante="detalle" className="pb-3">
          {t.ayudaCorreo}
        </Texto>
      </Tarjeta>
      <Boton
        texto={textos.comunes.guardar}
        cargando={isPending}
        onPress={() => void guardar()}
      />
    </Formulario>
  );
}
