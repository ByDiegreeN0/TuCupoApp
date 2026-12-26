import { zodResolver } from '@hookform/resolvers/zod';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { useForm } from 'react-hook-form';
import { View } from 'react-native';

import { BusinessHeader, useBusiness } from '@/business';
import { texts } from '@/shared/texts/es';
import { AppButton } from '@/shared/ui/AppButton';
import { FormTextField } from '@/shared/ui/FormTextField';
import { Form } from '@/shared/ui/Form';
import { AppText } from '@/shared/ui/AppText';
import { useNotices } from '@/shared/ui/useNotices';

import { useSignIn } from '../application/access';
import { signInSchema } from '../domain/schemas';
import { DevPanel } from './DevPanel';

const t = texts.auth;
const logo = require('@/assets/images/splash-icon.png');

export function SignInScreen() {
  const router = useRouter();
  const notices = useNotices();
  const business = useBusiness((state) => state.business);
  const { mutate, isPending } = useSignIn();
  const { control, handleSubmit } = useForm({
    resolver: zodResolver(signInSchema),
    defaultValues: { email: '', password: '' },
  });
  const signIn = handleSubmit((data) => mutate(data, { onError: notices.error }));

  return (
    <View className="flex-1 bg-background pt-safe">
      <Form>
        <View className="pb-4 pt-10">
          {business ? <BusinessHeader business={business} /> : <AppHeader />}
        </View>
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
          name="password"
          label={t.password}
          secret
          autoCapitalize="none"
          autoComplete="current-password"
          returnKeyType="go"
          onSubmitEditing={() => void signIn()}
        />
        <AppButton text={t.signIn} onPress={signIn} loading={isPending} />
        <View className="items-center">
          <AppText variant="detail">{t.noAccount}</AppText>
          <AppButton
            text={t.createAccount}
            variant="ghost"
            size="md"
            onPress={() => router.navigate('/sign-up')}
          />
        </View>
        <DevPanel />
      </Form>
    </View>
  );
}

/** On a phone where no business has been seen yet. */
function AppHeader() {
  return (
    <View className="flex-row items-center gap-4">
      <Image source={logo} style={{ width: 72, height: 72 }} accessible={false} />
      <View className="flex-1">
        <AppText variant="screen">{t.appName}</AppText>
        <AppText className="text-muted">{t.appTagline}</AppText>
      </View>
    </View>
  );
}
