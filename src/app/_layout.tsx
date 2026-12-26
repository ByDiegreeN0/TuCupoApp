import '../global.css';

import { SplashScreen, Stack } from 'expo-router';

import { SessionGate, useEnterAfterSignIn, useSession } from '@/auth';
import { Providers } from '@/shared/ui/Providers';
import { useStackOptions } from '@/shared/ui/useNavigationOptions';

void SplashScreen.preventAutoHideAsync();

const hideSplash = () => void SplashScreen.hideAsync();

export default function RootLayout() {
  return (
    <Providers>
      <SessionGate onResolved={hideSplash}>
        <Navigation />
      </SessionGate>
    </Providers>
  );
}

function Navigation() {
  const active = useSession(({ status }) => status === 'active');
  useEnterAfterSignIn();
  return (
    <Stack screenOptions={useStackOptions()}>
      <Stack.Screen name="index" options={{ animation: 'none' }} />
      <Stack.Protected guard={active} redirectTo="sign-in">
        <Stack.Screen name="(app)" options={{ animation: 'fade' }} />
      </Stack.Protected>
      <Stack.Protected guard={!active} redirectTo="(app)">
        <Stack.Screen name="sign-in" options={{ animation: 'fade' }} />
        <Stack.Screen name="sign-up" />
      </Stack.Protected>
    </Stack>
  );
}
