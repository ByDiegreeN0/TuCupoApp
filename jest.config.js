/** @type {import('jest').Config} */
module.exports = {
  preset: 'jest-expo',
  setupFilesAfterEnv: ['<rootDir>/src/compartido/pruebas/configuracionJest.ts'],
  moduleNameMapper: {
    '\\.css$': '<rootDir>/src/compartido/pruebas/cssVacio.js',
    '^@/assets/(.*)$': '<rootDir>/assets/$1',
    '^@/(.*)$': '<rootDir>/src/$1',
  },
  testMatch: ['<rootDir>/src/**/*.test.{ts,tsx}'],
  transformIgnorePatterns: [
    'node_modules/(?!((jest-)?react-native|@react-native(-community)?|expo(nent)?|@expo(nent)?/.*|@expo-google-fonts/.*|react-navigation|@react-navigation/.*|react-native-svg|standard-navigation|heroui-native|uniwind|lucide-react-native|react-native-gifted-charts|gifted-charts-core|react-native-ui-datepicker|tailwind-variants|tailwind-merge))',
  ],
};
