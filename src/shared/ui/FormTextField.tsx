import { Description } from 'heroui-native/description';
import { FieldError } from 'heroui-native/field-error';
import { Input } from 'heroui-native/input';
import { Label } from 'heroui-native/label';
import { TextField } from 'heroui-native/text-field';
import { useState } from 'react';
import { Controller, type Control, type FieldPath, type FieldValues } from 'react-hook-form';
import { Pressable, View, type TextInputProps } from 'react-native';
import { KeyboardController } from 'react-native-keyboard-controller';

import { texts } from '@/shared/texts/es';

import { Icon } from './Icon';
import { HideIcon, ShowIcon } from './icons';

/** HeroUI leaves the border transparent at rest; on black the field is barely visible. */
export const FIELD_BORDER = 'ios:outline-field-border android:border-field-border';

interface Props<T extends FieldValues, Validated> extends Omit<
  TextInputProps,
  'value' | 'onChangeText' | 'onBlur' | 'className'
> {
  control: Control<T, unknown, Validated>;
  name: FieldPath<T>;
  label: string;
  hint?: string;
  /** Adds the button to show or hide what was typed. */
  secret?: boolean;
  /** Adjusts the input before storing it, for example to format a date. */
  transform?: (text: string) => string;
}

/** The keyboard key moves to the next field, unless the screen decides otherwise. */
const GO_TO_NEXT: TextInputProps = {
  returnKeyType: 'next',
  submitBehavior: 'submit',
  onSubmitEditing: () => KeyboardController.setFocusTo('next'),
};

/** Form field connected to React Hook Form, with label, hint and error. */
export function FormTextField<T extends FieldValues, Validated>({
  control,
  name,
  label,
  hint,
  secret = false,
  transform = (text) => text,
  multiline,
  ...inputProps
}: Props<T, Validated>) {
  const [hidden, setHidden] = useState(secret);
  const { returnKeyType = 'next', onSubmitEditing } = inputProps;
  const decidedByScreen = multiline || onSubmitEditing || returnKeyType !== 'next';
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <TextField isInvalid={fieldState.invalid}>
          <Label>
            <Label.Text className="font-medium text-foreground">{label}</Label.Text>
          </Label>
          <View className="justify-center">
            <Input
              {...(!decidedByScreen && GO_TO_NEXT)}
              {...inputProps}
              ref={field.ref}
              value={field.value ?? ''}
              onChangeText={(text) => field.onChange(transform(text))}
              onBlur={field.onBlur}
              multiline={multiline}
              secureTextEntry={hidden}
              accessibilityLabel={label}
              accessibilityHint={hint}
              textAlignVertical={multiline ? 'top' : 'center'}
              className={[
                !fieldState.invalid && FIELD_BORDER,
                multiline && 'min-h-28 pt-3',
                secret && 'pr-14',
              ]
                .filter(Boolean)
                .join(' ')}
            />
            {secret && (
              <Pressable
                onPress={() => setHidden(!hidden)}
                accessibilityRole="button"
                accessibilityLabel={hidden ? texts.auth.showPassword : texts.auth.hidePassword}
                className="absolute right-0 size-12 items-center justify-center"
              >
                <Icon icon={hidden ? ShowIcon : HideIcon} tone="muted" />
              </Pressable>
            )}
          </View>
          {hint && <Description hideOnInvalid>{hint}</Description>}
          <FieldError>{fieldState.error?.message}</FieldError>
        </TextField>
      )}
    />
  );
}
