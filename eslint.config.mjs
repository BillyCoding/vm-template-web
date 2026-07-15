import { defineConfig, globalIgnores } from 'eslint/config';
import nextVitals from 'eslint-config-next/core-web-vitals';
import nextTs from 'eslint-config-next/typescript';
import i18nextPlugin from 'eslint-plugin-i18next';

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,

  {
    plugins: {
      i18next: i18nextPlugin,
    },
    rules: {
      'no-unused-vars': 'off',
      '@typescript-eslint/no-unused-vars': 'off',
      '@typescript-eslint/no-unused-expressions': 'off',
      '@typescript-eslint/no-explicit-any': 'off',
      'react-hooks/exhaustive-deps': 'off',
      'react-hooks/set-state-in-effect': 'off',
      'i18next/no-literal-string': [
        'error',
        {
          message: '👀 Traduz o texto parça',
          ignoreAttribute: [
            'className',
            'data-testid',
            'key',
            'id',
            'href',
            'src',
            'to',
            'alt',
          ],
          markupOnly: false,
          ignoreCallee: ['t'],
        },
      ],
    },
  },

  // Overrides globais
  globalIgnores(['.next/**', 'out/**', 'build/**', 'next-env.d.ts']),
]);

export default eslintConfig;
