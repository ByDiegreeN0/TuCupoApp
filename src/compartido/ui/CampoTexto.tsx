import { Description } from 'heroui-native/description';
import { FieldError } from 'heroui-native/field-error';
import { Input } from 'heroui-native/input';
import { Label } from 'heroui-native/label';
import { TextField } from 'heroui-native/text-field';
import { useState } from 'react';
import { Controller, type Control, type FieldPath, type FieldValues } from 'react-hook-form';
import { Pressable, View, type TextInputProps } from 'react-native';

import { textos } from '@/compartido/textos/es';

import { Icono } from './Icono';
import { IconoOcultar, IconoVer } from './iconos';

/** HeroUI deja el borde transparente en reposo; sobre negro el campo casi no se distingue. */
export const BORDE_CAMPO = 'ios:outline-field-border android:border-field-border';

interface Props<T extends FieldValues>
  extends Omit<TextInputProps, 'value' | 'onChangeText' | 'onBlur' | 'className'> {
  control: Control<T>;
  nombre: FieldPath<T>;
  etiqueta: string;
  ayuda?: string;
  /** Agrega el botón para mostrar u ocultar lo escrito. */
  secreto?: boolean;
  /** Ajusta lo escrito antes de guardarlo, por ejemplo para dar formato a una fecha. */
  transformar?: (texto: string) => string;
}

/** Campo de formulario conectado a React Hook Form, con etiqueta, ayuda y error. */
export function CampoTexto<T extends FieldValues>({
  control,
  nombre,
  etiqueta,
  ayuda,
  secreto = false,
  transformar = (texto) => texto,
  multiline,
  ...entrada
}: Props<T>) {
  const [oculto, setOculto] = useState(secreto);
  return (
    <Controller
      control={control}
      name={nombre}
      render={({ field, fieldState }) => (
        <TextField isInvalid={fieldState.invalid}>
          <Label>
            <Label.Text className="font-medium text-foreground">{etiqueta}</Label.Text>
          </Label>
          <View className="justify-center">
            <Input
              {...entrada}
              ref={field.ref}
              value={field.value ?? ''}
              onChangeText={(texto) => field.onChange(transformar(texto))}
              onBlur={field.onBlur}
              multiline={multiline}
              secureTextEntry={oculto}
              accessibilityLabel={etiqueta}
              accessibilityHint={ayuda}
              textAlignVertical={multiline ? 'top' : 'center'}
              className={[
                !fieldState.invalid && BORDE_CAMPO,
                multiline && 'min-h-28 pt-3',
                secreto && 'pr-14',
              ]
                .filter(Boolean)
                .join(' ')}
            />
            {secreto && (
              <Pressable
                onPress={() => setOculto(!oculto)}
                accessibilityRole="button"
                accessibilityLabel={
                  oculto ? textos.autenticacion.verClave : textos.autenticacion.ocultarClave
                }
                className="absolute right-0 size-12 items-center justify-center"
              >
                <Icono icono={oculto ? IconoVer : IconoOcultar} tono="muted" />
              </Pressable>
            )}
          </View>
          {ayuda && <Description hideOnInvalid>{ayuda}</Description>}
          <FieldError>{fieldState.error?.message}</FieldError>
        </TextField>
      )}
    />
  );
}
