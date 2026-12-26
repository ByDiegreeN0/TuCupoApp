const { defineConfig, globalIgnores } = require('eslint/config');
const expo = require('eslint-config-expo/flat');

const MODULES = [
  'account',
  'appointments',
  'auth',
  'business',
  'clients',
  'dashboard',
  'faq',
  'services',
];

const REACT = ['react', 'react-native', 'react-native-*', 'expo-*', 'heroui-native', '@tanstack/*', 'zustand'];
const SERVER = ['@/mock-server', '@/mock-server/*'];

const internalsOf = (modules) => ({
  group: modules.map((moduleName) => `@/${moduleName}/*`),
  message: 'Use only what the module exports in its index.ts.',
});

const limit = (files, ...patterns) => ({
  files,
  ignores: ['**/*.test.{ts,tsx}'],
  rules: { 'no-restricted-imports': ['error', { patterns }] },
});

const limitsByModule = MODULES.flatMap((moduleName) => {
  // Inside a module relative paths are used, which is why it includes itself.
  const otherModules = internalsOf(MODULES);
  return [
    limit(
      [`src/${moduleName}/domain/**`],
      otherModules,
      { group: ['../application/*', '../infrastructure/*', '../ui/*'], message: 'The domain does not depend on other layers.' },
      { group: [...REACT, ...SERVER], message: 'The domain is pure TypeScript.' },
    ),
    limit(
      [`src/${moduleName}/application/**`],
      otherModules,
      { group: ['../ui/*'], message: 'The application layer does not know the UI.' },
      { group: SERVER, message: 'Only infrastructure talks to the mock server.' },
    ),
    limit(
      [`src/${moduleName}/infrastructure/**`],
      otherModules,
      { group: ['../application/*', '../ui/*'], message: 'Infrastructure only implements the domain.' },
    ),
    limit(
      [`src/${moduleName}/ui/**`],
      otherModules,
      { group: ['../infrastructure/*'], message: 'Screens never read data directly: use a hook.' },
      { group: SERVER, message: 'Screens never read mock data.' },
    ),
  ];
});

module.exports = defineConfig([
  globalIgnores(['node_modules/', '.expo/', 'dist/', 'src/uniwind-types.d.ts']),
  expo,
  {
    files: ['**/*.{ts,tsx}'],
    rules: {
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/consistent-type-imports': ['error', { fixStyle: 'inline-type-imports' }],
      '@typescript-eslint/no-unused-vars': [
        'error',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_', ignoreRestSiblings: true },
      ],
    },
  },
  {
    files: ['tools/**/*.js'],
    languageOptions: {
      globals: { __dirname: 'readonly', describe: 'readonly', it: 'readonly', expect: 'readonly' },
    },
  },
  ...limitsByModule,
  limit(['src/app/**'], internalsOf(MODULES), {
    group: SERVER,
    message: 'Routes do not read data.',
  }),
  limit(['src/shared/{domain,utils,config,texts,ui}/**'], {
    regex: `^@/(${MODULES.join('|')}|mock-server)(/|$)`,
    message: 'shared cannot depend on a business module.',
  }),
  limit(['src/mock-server/**'], {
    regex: `^@/(${MODULES.join('|')})(/(?!domain/).*)?$`,
    message: 'The mock server only reuses the domain.',
  }),
]);
