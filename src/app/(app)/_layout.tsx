import { Stack } from 'expo-router';

import { usePermissions } from '@/auth';
import { useStackOptions } from '@/shared/ui/useNavigationOptions';

/** A direct link to a detail keeps the tabs underneath, so there is a way back. */
export const unstable_settings = { anchor: '(tabs)' };

export default function AppWithSession() {
  const { can, canAny } = usePermissions();
  return (
    <Stack screenOptions={useStackOptions()}>
      <Stack.Screen name="(tabs)" />
      <Stack.Protected guard={can('appointments.own.create')} redirectTo="(tabs)">
        <Stack.Screen name="book" />
      </Stack.Protected>
      <Stack.Protected
        guard={canAny('appointments.read', 'appointments.own.read')}
        redirectTo="(tabs)"
      >
        <Stack.Screen name="appointments/[id]" />
      </Stack.Protected>
      <Stack.Protected guard={can('appointments.write')} redirectTo="(tabs)">
        <Stack.Screen name="appointments/[id]/edit" />
      </Stack.Protected>
      <Stack.Protected guard={can('clients.read')} redirectTo="(tabs)">
        <Stack.Screen name="clients/[id]" />
      </Stack.Protected>
      <Stack.Protected guard={can('services.write')} redirectTo="(tabs)">
        <Stack.Screen name="services/new" />
        <Stack.Screen name="services/[id]" />
      </Stack.Protected>
      <Stack.Protected guard={can('account.write')} redirectTo="(tabs)">
        <Stack.Screen name="account/edit" />
      </Stack.Protected>
    </Stack>
  );
}
