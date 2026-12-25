/** @type {import('jest').Config} */
module.exports = {
  preset: 'jest-expo',
  resolver: 'react-native-reanimated/jest/resolver',
  setupFiles: ['react-native-gesture-handler/jestSetup'],
  setupFilesAfterEnv: ['<rootDir>/src/compartido/pruebas/configuracionJest.ts'],
  moduleNameMapper: {
    '\\.css$': '<rootDir>/src/compartido/pruebas/cssVacio.js',
    // Jest no carga los .mjs de Lucide: se usa su versión CommonJS.
    '^lucide-react-native/icons/(.*)$': '<rootDir>/node_modules/lucide-react-native/dist/cjs/icons/$1.js',
    '^@/assets/(.*)$': '<rootDir>/assets/$1',
    '^@/(.*)$': '<rootDir>/src/$1',
  },
  // Los recorridos completos dibujan la app entera varias veces.
  testTimeout: 20000,
  testMatch: ['<rootDir>/src/**/*.test.{ts,tsx}', '<rootDir>/herramientas/**/*.test.js'],
  transformIgnorePatterns: [
    'node_modules/(?!((jest-)?react-native|@react-native(-community)?|expo(nent)?|@expo(nent)?/.*|@expo-google-fonts/.*|react-navigation|@react-navigation/.*|react-native-svg|standard-navigation|heroui-native|uniwind|lucide-react-native|react-native-gifted-charts|gifted-charts-core|react-native-ui-datepicker|tailwind-variants|tailwind-merge))',
  ],
};
