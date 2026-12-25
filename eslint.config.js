const { defineConfig, globalIgnores } = require('eslint/config');
const expo = require('eslint-config-expo/flat');

const MODULOS = [
  'autenticacion',
  'citas',
  'clientes',
  'cuenta',
  'dashboard',
  'preguntas-frecuentes',
  'servicios',
];

const REACT = ['react', 'react-native', 'react-native-*', 'expo-*', 'heroui-native', '@tanstack/*', 'zustand'];
const SERVIDOR = ['@/servidor-simulado', '@/servidor-simulado/*'];

const interioresDe = (modulos) => ({
  group: modulos.map((modulo) => `@/${modulo}/*`),
  message: 'Usa solo lo que el módulo exporta en su index.ts.',
});

const limite = (files, ...patterns) => ({
  files,
  ignores: ['**/*.test.{ts,tsx}'],
  rules: { 'no-restricted-imports': ['error', { patterns }] },
});

const limitesPorModulo = MODULOS.flatMap((modulo) => {
  // Dentro de un módulo se usan rutas relativas, por eso se incluye a sí mismo.
  const ajenos = interioresDe(MODULOS);
  return [
    limite(
      [`src/${modulo}/dominio/**`],
      ajenos,
      { group: ['../aplicacion/*', '../infraestructura/*', '../ui/*'], message: 'El dominio no depende de otras capas.' },
      { group: [...REACT, ...SERVIDOR], message: 'El dominio es TypeScript puro.' },
    ),
    limite(
      [`src/${modulo}/aplicacion/**`],
      ajenos,
      { group: ['../ui/*'], message: 'La aplicación no conoce la interfaz.' },
      { group: SERVIDOR, message: 'Solo infraestructura habla con el servidor simulado.' },
    ),
    limite(
      [`src/${modulo}/infraestructura/**`],
      ajenos,
      { group: ['../aplicacion/*', '../ui/*'], message: 'La infraestructura solo implementa el dominio.' },
    ),
    limite(
      [`src/${modulo}/ui/**`],
      ajenos,
      { group: ['../infraestructura/*'], message: 'Las pantallas nunca leen datos directamente: usa un hook.' },
      { group: SERVIDOR, message: 'Las pantallas nunca leen datos simulados.' },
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
    files: ['herramientas/**/*.js'],
    languageOptions: {
      globals: { __dirname: 'readonly', describe: 'readonly', it: 'readonly', expect: 'readonly' },
    },
  },
  ...limitesPorModulo,
  limite(['src/app/**'], interioresDe(MODULOS), {
    group: SERVIDOR,
    message: 'Las rutas no leen datos.',
  }),
  limite(['src/compartido/{dominio,utilidades,configuracion,textos,ui}/**'], {
    regex: `^@/(${MODULOS.join('|')}|servidor-simulado)(/|$)`,
    message: 'compartido no puede depender de un módulo de negocio.',
  }),
  limite(['src/servidor-simulado/**'], {
    regex: `^@/(${MODULOS.join('|')})(/(?!dominio/).*)?$`,
    message: 'El servidor simulado solo reutiliza el dominio.',
  }),
]);
