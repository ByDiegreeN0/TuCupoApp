import '../global.css';

import { SplashScreen, Stack } from 'expo-router';

import { PuertaSesion, useEntrarTrasIniciarSesion, useSesion } from '@/autenticacion';
import { Proveedores } from '@/compartido/ui/Proveedores';
import { useOpcionesStack } from '@/compartido/ui/useOpcionesNavegacion';

void SplashScreen.preventAutoHideAsync();

const quitarArranque = () => void SplashScreen.hideAsync();

export default function Raiz() {
  return (
    <Proveedores>
      <PuertaSesion alResolver={quitarArranque}>
        <Navegacion />
      </PuertaSesion>
    </Proveedores>
  );
}

function Navegacion() {
  const activa = useSesion(({ estado }) => estado === 'activa');
  useEntrarTrasIniciarSesion();
  return (
    <Stack screenOptions={useOpcionesStack()}>
      <Stack.Screen name="index" options={{ animation: 'none' }} />
      <Stack.Protected guard={activa} redirectTo="iniciar-sesion">
        <Stack.Screen name="(app)" options={{ animation: 'fade' }} />
      </Stack.Protected>
      <Stack.Protected guard={!activa} redirectTo="(app)">
        <Stack.Screen name="iniciar-sesion" options={{ animation: 'fade' }} />
        <Stack.Screen name="registro" />
      </Stack.Protected>
    </Stack>
  );
}
