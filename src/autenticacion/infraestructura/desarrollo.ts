import { CUENTAS_DE_PRUEBA, servidor } from '@/servidor-simulado';

/** Lo que usa el panel de desarrollo. No existe cuando los datos vienen del backend real. */
export const desarrollo =
  __DEV__ && process.env.EXPO_PUBLIC_DATA_SOURCE !== 'api'
    ? {
        cuentas: CUENTAS_DE_PRUEBA,
        fallaLaRed: () => servidor.red.fallar,
        simularFalla: (fallar: boolean) => {
          servidor.red.fallar = fallar;
        },
      }
    : null;
