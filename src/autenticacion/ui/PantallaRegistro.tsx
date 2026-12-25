import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';

import { textos } from '@/compartido/textos/es';
import { Boton } from '@/compartido/ui/Boton';
import { CampoTexto } from '@/compartido/ui/CampoTexto';
import { Formulario } from '@/compartido/ui/Formulario';
import { Pantalla } from '@/compartido/ui/Pantalla';
import { Texto } from '@/compartido/ui/Texto';
import { useAvisos } from '@/compartido/ui/useAvisos';

import { useRegistrarse } from '../aplicacion/acceso';
import { esquemaRegistro } from '../dominio/esquemas';

const t = textos.autenticacion;

export function PantallaRegistro() {
  const avisos = useAvisos();
  const { mutate, isPending } = useRegistrarse();
  const { control, handleSubmit } = useForm({
    resolver: zodResolver(esquemaRegistro),
    defaultValues: { nombre: '', correo: '', telefono: '', clave: '', repetirClave: '' },
  });
  const crear = handleSubmit(({ repetirClave: _, ...datos }) =>
    mutate(datos, { onError: avisos.error }),
  );

  return (
    <Pantalla titulo={t.tituloRegistro} atras>
      <Formulario>
        <Texto className="text-muted">{t.detalleRegistro}</Texto>
        <CampoTexto control={control} nombre="nombre" etiqueta={t.nombre} autoComplete="name" />
        <CampoTexto
          control={control}
          nombre="correo"
          etiqueta={t.correo}
          keyboardType="email-address"
          autoCapitalize="none"
          autoComplete="email"
        />
        <CampoTexto
          control={control}
          nombre="telefono"
          etiqueta={t.telefono}
          keyboardType="phone-pad"
          autoComplete="tel"
        />
        <CampoTexto
          control={control}
          nombre="clave"
          etiqueta={t.clave}
          ayuda={t.ayudaClave}
          secreto
          autoCapitalize="none"
          autoComplete="new-password"
        />
        <CampoTexto
          control={control}
          nombre="repetirClave"
          etiqueta={t.repetirClave}
          secreto
          returnKeyType="done"
          onSubmitEditing={() => void crear()}
          autoCapitalize="none"
          autoComplete="new-password"
        />
        <Boton texto={t.crearCuenta} onPress={crear} cargando={isPending} />
      </Formulario>
    </Pantalla>
  );
}
