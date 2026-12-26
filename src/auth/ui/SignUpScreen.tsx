import { zodResolver } from '@hookform/resolvers/zod';
import { Stack } from 'expo-router';
import { useState } from 'react';
import { useForm } from 'react-hook-form';

import { BusinessCodeForm, BusinessHeader, type Business } from '@/business';
import { errorCodeOf } from '@/shared/domain/errors';
import { texts } from '@/shared/texts/es';
import { AppButton } from '@/shared/ui/AppButton';
import { FormTextField } from '@/shared/ui/FormTextField';
import { Form } from '@/shared/ui/Form';
import { Screen, useGoBack } from '@/shared/ui/Screen';
import { AppText } from '@/shared/ui/AppText';
import { useAndroidBack } from '@/shared/ui/useAndroidBack';
import { useNotices } from '@/shared/ui/useNotices';

import { useSignUp } from '../application/access';
import { signUpSchema } from '../domain/schemas';

const t = texts.auth;

/** Two steps: which business, then the person's data. */
export function SignUpScreen() {
  const notices = useNotices();
  const exit = useGoBack();
  const [business, setBusiness] = useState<Business | null>(null);
  const { mutate, isPending } = useSignUp();
  // Here and not in the second step: going back to change the code keeps what was written.
  const { control, handleSubmit } = useForm({
    resolver: zodResolver(signUpSchema),
    defaultValues: { name: '', email: '', phone: '', password: '', repeatPassword: '' },
  });
  const goBack = () => (business ? setBusiness(null) : exit());
  useAndroidBack(goBack);

  if (!business) {
    return (
      <Screen title={texts.business.codeTitle} back={goBack}>
        <Stack.Screen options={{ gestureEnabled: true }} />
        <BusinessCodeForm onFound={setBusiness} />
      </Screen>
    );
  }

  const create = handleSubmit(({ repeatPassword: _, ...data }) =>
    mutate(
      { ...data, businessCode: business.code },
      {
        onError: (error) => {
          notices.error(error);
          // The business closed or changed its code in the meantime.
          if (errorCodeOf(error) === 'NOT_FOUND') setBusiness(null);
        },
      },
    ),
  );

  return (
    <Screen title={t.signUpTitle} back={goBack}>
      {/* The iOS gesture would leave the sign-up: here it only goes back one step. */}
      <Stack.Screen options={{ gestureEnabled: false }} />
      <Form>
        <BusinessHeader business={business} />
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
