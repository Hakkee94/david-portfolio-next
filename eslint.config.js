import js from '@eslint/js';
import ts from 'typescript-eslint';
export default ts.config(js.configs.recommended, ts.configs.recommended, {
  languageOptions: {
    globals: {
      process: 'readonly',
      Buffer: 'readonly',
      URL: 'readonly',
      console: 'readonly',
      TextEncoder: 'readonly',
      setTimeout: 'readonly',
      clearTimeout: 'readonly',
      fetch: 'readonly',
      AbortSignal: 'readonly',
    },
  },
});
