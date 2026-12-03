// ESLint flat config: Expo defaults + the Worlder React Native handbook rules (rule IDs in comments).
const fs = require('node:fs');
const path = require('node:path');

const pluginQuery = require('@tanstack/eslint-plugin-query');
const worlderReactNative = require('@worlder/eslint-plugin-react-native');
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');
const reactNative = require('eslint-plugin-react-native');
const simpleImportSort = require('eslint-plugin-simple-import-sort');
const globals = require('globals');

function folders(dir) {
  const full = path.join(__dirname, dir);
  if (!fs.existsSync(full)) return [];
  return fs
    .readdirSync(full, { withFileTypes: true })
    .filter((e) => e.isDirectory())
    .map((e) => e.name);
}

// ---- Layer boundaries: app → bootstrap → features → entities → shared (STR-1, STR-2, STR-4) ----
const NO_PARENT = { group: ['../*', '../**'], message: 'Use the @/ alias instead of ../ (IMP-1).' };
const NO_APP = { group: ['@/app', '@/app/**'], message: 'Nothing imports route files (STR-1).' };
const NO_BOOTSTRAP = {
  group: ['@/bootstrap', '@/bootstrap/**'],
  message: 'Only routes use bootstrap (STR-1).',
};
const NO_MOCKS = {
  group: ['@/mocks', '@/mocks/**'],
  message: 'Only bootstrap wires the mock API in.',
};
const NO_FEATURES = {
  group: ['@/features', '@/features/**'],
  message: 'This layer cannot depend on features (STR-1).',
};
const NO_ENTITIES = {
  group: ['@/entities', '@/entities/**'],
  message: 'shared/ cannot depend on entities (STR-1).',
};
const PUBLIC_ONLY = [
  {
    group: ['@/features/*/**'],
    message: 'Import a feature only through @/features/<name> (STR-2).',
  },
  {
    group: ['@/entities/*/**'],
    message: 'Import an entity only through @/entities/<name> (STR-2).',
  },
  {
    group: ['@/stores/*/**'],
    message: 'Import a store only through @/stores/<name> (STR-2).',
  },
  {
    group: ['@/data/*/**'],
    message: 'Import a data only through @/data/<name> (STR-2).',
  },
];

// Storage goes through src/shared/storage (one MMKV instance, zod-validated reads).
const NO_MMKV = {
  group: ['react-native-mmkv'],
  message: 'Use setItem / getItem from @/shared/storage/storage, or persistStorage for a store.',
};

function restrict(patterns) {
  return ['error', { patterns: [NO_PARENT, NO_MMKV, ...patterns] }];
}

const perFeature = folders('src/features').map((name) => ({
  files: [`src/features/${name}/**/*.{ts,tsx}`],
  rules: {
    '@typescript-eslint/no-restricted-imports': restrict([
      NO_APP,
      NO_BOOTSTRAP,
      NO_MOCKS,
      {
        group: ['@/features/*/**', `!@/features/${name}/**`],
        message: 'Import another feature only through @/features/<name> (STR-2).',
      },
      {
        group: ['@/entities/*/**'],
        message: 'Import an entity only through @/entities/<name> (STR-2).',
      },
    ]),
  },
}));

const perEntity = folders('src/entities').map((name) => ({
  files: [`src/entities/${name}/**/*.{ts,tsx}`],
  rules: {
    '@typescript-eslint/no-restricted-imports': restrict([
      NO_APP,
      NO_BOOTSTRAP,
      NO_MOCKS,
      NO_FEATURES,
      {
        group: ['@/entities/*', '@/entities/*/**', `!@/entities/${name}`, `!@/entities/${name}/**`],
        message: 'Entities import each other with `import type` only (STR-4).',
        allowTypeImports: true,
      },
    ]),
  },
}));

module.exports = defineConfig([
  expoConfig,
  pluginQuery.configs['flat/recommended'],
  { ignores: ['dist/*', '.expo/*', 'ios/*', 'android/*', 'node_modules/*', 'coverage/*'] },
  {
    files: ['*.js', 'scripts/**/*.js', 'plugins/**/*.js'],
    languageOptions: { globals: { ...globals.node, ...globals.jest } },
  },
  {
    settings: {
      'import/resolver': {
        typescript: { project: './tsconfig.json' },
        node: true,
      },
    },
    files: ['src/**/*.{ts,tsx}', 'index.ts', 'jest.setup.ts'],
    plugins: {
      'react-native': reactNative,
      'simple-import-sort': simpleImportSort,
      '@worlder/react-native': worlderReactNative,
    },
    rules: {
      // 3 + 5. Structure and imports
      'no-restricted-imports': 'off',
      '@typescript-eslint/no-restricted-imports': restrict([...PUBLIC_ONLY, NO_APP]),
      'import/no-default-export': 'error',
      'import/no-cycle': 'error',
      'import/order': 'off',
      '@typescript-eslint/consistent-type-imports': [
        'error',
        { fixStyle: 'separate-type-imports' },
      ],
      'simple-import-sort/imports': [
        'error',
        { groups: [['^react$', '^react-native$'], ['^@?\\w'], ['^@/'], ['^\\.'], ['^.+\\u0000$']] },
      ],
      'simple-import-sort/exports': 'error',

      // 6. TypeScript
      '@typescript-eslint/consistent-type-definitions': ['error', 'type'],
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/no-non-null-assertion': 'error',
      '@typescript-eslint/ban-ts-comment': 'error',
      '@typescript-eslint/no-redeclare': 'off', // allows const OrderStatus + type OrderStatus (TS-2)

      // 6 + 7. No enums; named hook callbacks; function declarations
      'no-restricted-syntax': [
        'error',
        { selector: 'TSEnumDeclaration', message: 'Use an `as const` object or a union (TS-2).' },
        {
          selector:
            'CallExpression[callee.name=/^(useEffect|useLayoutEffect|useCallback)$/] > :matches(ArrowFunctionExpression, FunctionExpression:not([id])).arguments:first-child',
          message: 'Pass a named function expression so stack traces show its name (FN-2).',
        },
      ],
      'func-style': ['error', 'declaration'],

      // 8 + 9. React
      'react/jsx-no-leaked-render': ['error', { validStrategies: ['coerce', 'ternary'] }], // coerce first: the autofix only adds `!!`
      'react/no-unstable-nested-components': ['error', { allowAsProps: true }],
      // CMP-11: value props → component props (PascalCase) → function props. Autofixable.
      '@worlder/react-native/jsx-props-order': 'error',
      'react-hooks/rules-of-hooks': 'error',
      'react-hooks/exhaustive-deps': 'error',

      // 10. Styling
      'react-native/no-inline-styles': 'error',
      'react-native/no-color-literals': 'error',

      // 15. Logging
      'no-console': 'error',
    },
  },
  {
    files: ['src/shared/**/*.{ts,tsx}'],
    rules: {
      '@typescript-eslint/no-restricted-imports': restrict([
        NO_APP,
        NO_BOOTSTRAP,
        NO_MOCKS,
        NO_FEATURES,
        NO_ENTITIES,
      ]),
    },
  },
  ...perEntity,
  ...perFeature,
  {
    files: ['src/mocks/**/*.{ts,tsx}'],
    rules: {
      '@typescript-eslint/no-restricted-imports': restrict([
        NO_APP,
        NO_BOOTSTRAP,
        NO_FEATURES,
        NO_ENTITIES,
      ]),
    },
  },
  {
    files: ['src/bootstrap/**/*.{ts,tsx}'],
    rules: { '@typescript-eslint/no-restricted-imports': restrict([...PUBLIC_ONLY, NO_APP]) },
  },
  {
    // Expo Router requires a default export per route file (IMP-3 exception, STR-15).
    files: ['src/app/**/*.{ts,tsx}'],
    rules: {
      'import/no-default-export': 'off',
      '@typescript-eslint/no-restricted-imports': restrict([...PUBLIC_ONLY, NO_MOCKS]),
    },
  },
  {
    // The one place that talks to MMKV.
    files: ['src/shared/storage/storage.ts'],
    rules: {
      '@typescript-eslint/no-restricted-imports': [
        'error',
        { patterns: [NO_PARENT, NO_APP, NO_BOOTSTRAP, NO_MOCKS, NO_FEATURES, NO_ENTITIES] },
      ],
    },
  },
  {
    files: ['src/shared/lib/logger.ts'],
    rules: { 'no-console': 'off' },
  },
  {
    files: ['**/*.test.{ts,tsx}', 'jest.setup.ts'],
    rules: { 'import/no-cycle': 'off' },
  },
]);
