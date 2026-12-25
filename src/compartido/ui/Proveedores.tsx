import {
  Barlow_400Regular,
  Barlow_500Medium,
  Barlow_600SemiBold,
  Barlow_700Bold,
} from '@expo-google-fonts/barlow';
import { BarlowCondensed_600SemiBold } from '@expo-google-fonts/barlow-condensed';
import { QueryClientProvider } from '@tanstack/react-query';
import { useFonts } from 'expo-font';
import { StatusBar } from 'expo-status-bar';
import { HeroUINativeProvider, type HeroUINativeConfig } from 'heroui-native/provider';
import type { PropsWithChildren } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { KeyboardProvider } from 'react-native-keyboard-controller';
import { Uniwind } from 'uniwind';

import { clienteConsultas } from '@/compartido/infraestructura/clienteConsultas';
import { MODO } from '@/compartido/tema/modo';

// La marca es clara u oscura siempre, sin importar el tema del teléfono.
Uniwind.setTheme(MODO);

const configuracion: HeroUINativeConfig = {
  textProps: { maxFontSizeMultiplier: 1.5 },
  textInputProps: { maxFontSizeMultiplier: 1.5 },
  toast: { defaultProps: { placement: 'top' } },
  devInfo: { stylingPrinciples: false },
};

export function Proveedores({ children }: PropsWithChildren) {
  // Si una fuente falla se sigue con la del sistema: mejor eso que una pantalla en blanco.
  const [listas, error] = useFonts({
    Barlow_400Regular,
    Barlow_500Medium,
    Barlow_600SemiBold,
    Barlow_700Bold,
    BarlowCondensed_600SemiBold,
  });
  if (!listas && !error) return null;

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <KeyboardProvider statusBarTranslucent navigationBarTranslucent preserveEdgeToEdge>
        <QueryClientProvider client={clienteConsultas}>
          <HeroUINativeProvider config={configuracion}>
            <StatusBar style={MODO === 'dark' ? 'light' : 'dark'} />
            {children}
          </HeroUINativeProvider>
        </QueryClientProvider>
      </KeyboardProvider>
    </GestureHandlerRootView>
  );
}
