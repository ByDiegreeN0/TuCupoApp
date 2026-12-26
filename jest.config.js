// The phone is far from Bogota: whatever shows its time instead of the business's fails.
process.env.TZ = 'Asia/Tokyo';

/** @type {import('jest').Config} */
module.exports = {
  preset: 'jest-expo',
  resolver: 'react-native-reanimated/jest/resolver',
  setupFiles: ['react-native-gesture-handler/jestSetup'],
  setupFilesAfterEnv: ['<rootDir>/src/shared/testing/jestSetup.ts'],
  moduleNameMapper: {
    '\\.css$': '<rootDir>/src/shared/testing/emptyCss.js',
    // Jest does not load Lucide's .mjs files: their CommonJS version is used.
    '^lucide-react-native/icons/(.*)$':
      '<rootDir>/node_modules/lucide-react-native/dist/cjs/icons/$1.js',
    '^@/assets/(.*)$': '<rootDir>/assets/$1',
    '^@/(.*)$': '<rootDir>/src/$1',
  },
  // The full flows render the whole app several times.
  testTimeout: 20000,
  testMatch: ['<rootDir>/src/**/*.test.{ts,tsx}', '<rootDir>/tools/**/*.test.js'],
  transformIgnorePatterns: [
    'node_modules/(?!((jest-)?react-native|@react-native(-community)?|expo(nent)?|@expo(nent)?/.*|@expo-google-fonts/.*|react-navigation|@react-navigation/.*|react-native-svg|standard-navigation|heroui-native|uniwind|lucide-react-native|react-native-gifted-charts|gifted-charts-core|react-native-ui-datepicker|tailwind-variants|tailwind-merge))',
  ],
};
