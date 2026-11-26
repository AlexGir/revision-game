import js from '@eslint/js';
import tseslint from 'typescript-eslint';
import reactHooks from 'eslint-plugin-react-hooks';
import jsxA11y from 'eslint-plugin-jsx-a11y';
import prettier from 'eslint-config-prettier';
import globals from 'globals';

/**
 * Flat config unique (le projet est une seule application).
 *
 * `core/` et `content/` ne doivent jamais importer React, Next ou un
 * adaptateur de stockage : la règle `no-restricted-imports` ci-dessous fait
 * échouer le lint si la frontière est franchie, ce qui est la seule garantie
 * durable de l'architecture en couches.
 */
export default tseslint.config(
  {
    ignores: [
      '**/node_modules/**',
      '.next/**',
      'next-env.d.ts',
      'coverage/**',
      'playwright-report/**',
      'test-results/**',
    ],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    languageOptions: {
      globals: { ...globals.node, ...globals.browser },
    },
    rules: {
      '@typescript-eslint/no-unused-vars': [
        'error',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_' },
      ],
      '@typescript-eslint/consistent-type-imports': 'error',
    },
  },
  {
    files: ['src/**/*.{ts,tsx}'],
    plugins: {
      'react-hooks': reactHooks,
      'jsx-a11y': jsxA11y,
    },
    rules: {
      ...reactHooks.configs.recommended.rules,
      ...jsxA11y.configs.recommended.rules,
    },
  },
  {
    files: ['src/core/**/*.ts', 'src/content/**/*.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          paths: [
            { name: 'react', message: 'core/ et content/ restent purs : pas de React.' },
            { name: 'react-dom', message: 'core/ et content/ restent purs : pas de React.' },
            { name: 'idb', message: 'core/ parle aux ports, jamais à IndexedDB.' },
          ],
          patterns: [
            {
              group: ['next/*', 'next', '@/storage/*', '@/components/*', '@/features/*'],
              message: 'Dépendance interdite : core/ et content/ sont en bas de la pile.',
            },
          ],
        },
      ],
    },
  },
  {
    files: ['**/*.test.ts', '**/*.test.tsx'],
    rules: {
      '@typescript-eslint/no-non-null-assertion': 'off',
      // Les tests des règles métier branchent les dépôts en mémoire sur les
      // mêmes ports : c'est le seul endroit où core/ voit un adaptateur.
      'no-restricted-imports': 'off',
    },
  },
  prettier,
);
