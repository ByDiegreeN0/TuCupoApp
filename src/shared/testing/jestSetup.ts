import { setUpTests } from 'react-native-reanimated';

setUpTests();

jest.mock('react-native-keyboard-controller', () =>
  jest.requireActual('react-native-keyboard-controller/jest'),
);

// In Jest there is no animation thread for gestures to connect to.
jest.mock('react-native-worklets', () => ({
  ...jest.requireActual('react-native-worklets'),
  getUIRuntimeHolder: () => ({}),
}));

jest.mock('expo-secure-store', () => {
  const saved = new Map<string, string>();
  return {
    getItemAsync: async (key: string) => saved.get(key) ?? null,
    setItemAsync: async (key: string, value: string) => void saved.set(key, value),
    deleteItemAsync: async (key: string) => void saved.delete(key),
  };
});

// Without Metro there is no stylesheet: color variables resolve to a fixed value.
jest.mock('uniwind', () => ({
  ...jest.requireActual('uniwind'),
  useCSSVariable: (name: string | string[]) =>
    Array.isArray(name) ? name.map(() => '#000000') : '#000000',
}));
