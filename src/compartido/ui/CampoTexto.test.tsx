import { fireEvent, render, screen } from '@testing-library/react-native';
import { HeroUINativeProvider } from 'heroui-native/provider';
import { useForm } from 'react-hook-form';
import type { TextInputProps } from 'react-native';
import { KeyboardController } from 'react-native-keyboard-controller';

import { CampoTexto } from './CampoTexto';

function Formulario(opciones: TextInputProps) {
  const { control } = useForm({ defaultValues: { correo: '' } });
  return (
    <HeroUINativeProvider config={{ devInfo: { stylingPrinciples: false } }}>
      <CampoTexto control={control} nombre="correo" etiqueta="Correo" {...opciones} />
    </HeroUINativeProvider>
  );
}

describe('CampoTexto', () => {
  const alSiguiente = jest.spyOn(KeyboardController, 'setFocusTo');
  beforeEach(() => alSiguiente.mockClear());

  it.each([{}, { returnKeyType: 'next' as const }])(
    'la tecla del teclado lleva al campo siguiente (%o)',
    async (opciones) => {
      await render(<Formulario {...opciones} />);
      await fireEvent(screen.getByLabelText('Correo'), 'submitEditing');
      expect(alSiguiente).toHaveBeenCalledWith('next');
    },
  );

  it('respeta lo que decida la pantalla', async () => {
    const enviar = jest.fn();
    await render(<Formulario onSubmitEditing={enviar} />);
    await fireEvent(screen.getByLabelText('Correo'), 'submitEditing');
    expect(enviar).toHaveBeenCalled();
    expect(alSiguiente).not.toHaveBeenCalled();
  });
});
