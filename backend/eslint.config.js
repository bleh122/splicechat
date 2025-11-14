import { defineConfig } from 'eslint/config';
import globals from 'globals';
import js from '@eslint/js';
import stylistic from '@stylistic/eslint-plugin';
import tseslint from 'typescript-eslint';

export default defineConfig([
  {
    files: ['**/*.{js,mjs,cjs,ts,mts,cts}'],
    plugins: { js, '@stylistic': stylistic },
    extends: ['js/recommended'],
    languageOptions: { globals: globals.browser },
    rules: {
      'comma-dangle': ['error', 'never'],
      indent: ['error', 2],
      semi: ['error', 'always'],
      quotes: ['error', 'single'],
      '@stylistic/linebreak-style': ['error', 'unix']
    }
  },
  tseslint.configs.recommended
]);
