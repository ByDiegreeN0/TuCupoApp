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
import { Uniwind, useUniwind } from 'uniwind';

import { queryClient } from '@/shared/infrastructure/queryClient';
import { THEME_MODE } from '@/shared/theme/mode';

import { RefreshNotice } from './RefreshNotice';

// Each business is light or dark, whatever the phone's theme. This is how the app starts.
Uniwind.setTheme(THEME_MODE);

const config: HeroUINativeConfig = {
  textProps: { maxFontSizeMultiplier: 1.5 },
  textInputProps: { maxFontSizeMultiplier: 1.5 },
  toast: { defaultProps: { placement: 'top' } },
  devInfo: { stylingPrinciples: false },
};

export function Providers({ children }: PropsWithChildren) {
  const { theme } = useUniwind();
  // If a font fails, the system one is used: better than a blank screen.
  const [lists, error] = useFonts({
    Barlow_400Regular,
    Barlow_500Medium,
    Barlow_600SemiBold,
    Barlow_700Bold,
    BarlowCondensed_600SemiBold,
  });
  if (!lists && !error) return null;

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <KeyboardProvider statusBarTranslucent navigationBarTranslucent preserveEdgeToEdge>
        <QueryClientProvider client={queryClient}>
          <HeroUINativeProvider config={config}>
            <StatusBar style={theme === 'dark' ? 'light' : 'dark'} />
            <RefreshNotice />
            {children}
          </HeroUINativeProvider>
        </QueryClientProvider>
      </KeyboardProvider>
    </GestureHandlerRootView>
  );
}
