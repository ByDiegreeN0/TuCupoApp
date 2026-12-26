import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';

import { texts } from '@/shared/texts/es';
import { AppButton } from '@/shared/ui/AppButton';
import { FormTextField } from '@/shared/ui/FormTextField';
import { Form } from '@/shared/ui/Form';
import { Screen } from '@/shared/ui/Screen';
import { AppText } from '@/shared/ui/AppText';
import { useNotices } from '@/shared/ui/useNotices';

import { useSignUp } from '../application/access';
import { signUpSchema } from '../domain/schemas';

const t = texts.auth;

export function SignUpScreen() {
  const notices = useNotices();
  const { mutate, isPending } = useSignUp();
  const { control, handleSubmit } = useForm({
    resolver: zodResolver(signUpSchema),
    defaultValues: { name: '', email: '', phone: '', password: '', repeatPassword: '' },
  });
  const create = handleSubmit(({ repeatPassword: _, ...data }) =>
    mutate(data, { onError: notices.error }),
  );

  return (
    <Screen title={t.signUpTitle} back>
      <Form>
        <AppText className="text-muted">{t.signUpDetail}</AppText>
        <FormTextField control={control} name="name" label={t.name} autoComplete="name" />
        <FormTextField
          control={control}
          name="email"
          label={t.email}
          keyboardType="email-address"
          autoCapitalize="none"
          autoComplete="email"
        />
        <FormTextField
          control={control}
          name="phone"
          label={t.phone}
          keyboardType="phone-pad"
          autoComplete="tel"
        />
        <FormTextField
          control={control}
          name="password"
          label={t.password}
          hint={t.passwordHint}
          secret
          autoCapitalize="none"
          autoComplete="new-password"
        />
        <FormTextField
          control={control}
          name="repeatPassword"
          label={t.repeatPassword}
          secret
          returnKeyType="done"
          onSubmitEditing={() => void create()}
          autoCapitalize="none"
          autoComplete="new-password"
        />
        <AppButton text={t.createAccount} onPress={create} loading={isPending} />
      </Form>
    </Screen>
  );
}
