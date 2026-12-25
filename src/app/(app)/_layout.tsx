import { Stack } from 'expo-router';

import { usePermissions } from '@/autenticacion';
import { useOpcionesStack } from '@/compartido/ui/useOpcionesNavegacion';

/** Un enlace directo a un detalle deja las pestañas debajo, para poder volver. */
export const unstable_settings = { anchor: '(pestanas)' };

export default function AppConSesion() {
  const { puede, puedeAlguno } = usePermissions();
  return (
    <Stack screenOptions={useOpcionesStack()}>
      <Stack.Screen name="(pestanas)" />
      <Stack.Protected guard={puede('appointments.own.create')} redirectTo="(pestanas)">
        <Stack.Screen name="agendar" />
      </Stack.Protected>
      <Stack.Protected
        guard={puedeAlguno('appointments.read', 'appointments.own.read')}
        redirectTo="(pestanas)"
      >
        <Stack.Screen name="citas/[id]/index" />
      </Stack.Protected>
      <Stack.Protected guard={puede('appointments.write')} redirectTo="(pestanas)">
        <Stack.Screen name="citas/[id]/editar" />
      </Stack.Protected>
      <Stack.Protected guard={puede('clients.read')} redirectTo="(pestanas)">
        <Stack.Screen name="clientes/[id]" />
      </Stack.Protected>
      <Stack.Protected guard={puede('services.write')} redirectTo="(pestanas)">
        <Stack.Screen name="servicios/nuevo" />
        <Stack.Screen name="servicios/[id]" />
      </Stack.Protected>
      <Stack.Protected guard={puede('account.write')} redirectTo="(pestanas)">
        <Stack.Screen name="cuenta/editar" />
      </Stack.Protected>
    </Stack>
  );
}
