import { setUpTests } from 'react-native-reanimated';

setUpTests();

jest.mock('react-native-keyboard-controller', () =>
  jest.requireActual('react-native-keyboard-controller/jest'),
);

// En Jest no existe el hilo de animaciones al que los gestos se conectan.
jest.mock('react-native-worklets', () => ({
  ...jest.requireActual('react-native-worklets'),
  getUIRuntimeHolder: () => ({}),
}));

jest.mock('expo-secure-store', () => {
  const guardado = new Map<string, string>();
  return {
    getItemAsync: async (clave: string) => guardado.get(clave) ?? null,
    setItemAsync: async (clave: string, valor: string) => void guardado.set(clave, valor),
    deleteItemAsync: async (clave: string) => void guardado.delete(clave),
  };
});

// Sin Metro no hay hoja de estilos: las variables de color se resuelven a un valor fijo.
jest.mock('uniwind', () => ({
  ...jest.requireActual('uniwind'),
  useCSSVariable: (nombre: string | string[]) =>
    Array.isArray(nombre) ? nombre.map(() => '#000000') : '#000000',
}));
