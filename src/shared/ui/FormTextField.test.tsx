import { fireEvent, render, screen } from '@testing-library/react-native';
import { HeroUINativeProvider } from 'heroui-native/provider';
import { useForm } from 'react-hook-form';
import type { TextInputProps } from 'react-native';
import { KeyboardController } from 'react-native-keyboard-controller';

import { FormTextField } from './FormTextField';

function Form(options: TextInputProps) {
  const { control } = useForm({ defaultValues: { email: '' } });
  return (
    <HeroUINativeProvider config={{ devInfo: { stylingPrinciples: false } }}>
      <FormTextField control={control} name="email" label="Correo" {...options} />
    </HeroUINativeProvider>
  );
}

describe('FormTextField', () => {
  const goToNext = jest.spyOn(KeyboardController, 'setFocusTo');
  beforeEach(() => goToNext.mockClear());

  it.each([{}, { returnKeyType: 'next' as const }])(
    'the keyboard key moves to the next field (%o)',
    async (options) => {
      await render(<Form {...options} />);
      await fireEvent(screen.getByLabelText('Correo'), 'submitEditing');
      expect(goToNext).toHaveBeenCalledWith('next');
    },
  );

  it('respects what the screen decides', async () => {
    const submit = jest.fn();
    await render(<Form onSubmitEditing={submit} />);
    await fireEvent(screen.getByLabelText('Correo'), 'submitEditing');
    expect(submit).toHaveBeenCalled();
    expect(goToNext).not.toHaveBeenCalled();
  });
});
