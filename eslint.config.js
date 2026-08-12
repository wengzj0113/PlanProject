import vue from 'eslint-plugin-vue'
import tseslint from 'typescript-eslint'
export default [
  { ignores: ['dist/**', 'backend/dist/**', 'node_modules/**', '**/*.vue.js', '**/*.vue.d.ts'] },
  ...tseslint.configs.recommended,
  ...vue.configs['flat/recommended'],
  { files: ['**/*.ts'], languageOptions: { parser: tseslint.parser } },
  { files: ['**/*.vue'], languageOptions: { parserOptions: { parser: tseslint.parser } } },
  { rules: { '@typescript-eslint/no-explicit-any': 'off', '@typescript-eslint/no-unused-vars': 'off', 'vue/no-unused-vars': 'off', 'vue/max-attributes-per-line': 'off', 'vue/singleline-html-element-content-newline': 'off', 'vue/html-closing-bracket-spacing': 'off', 'vue/html-self-closing': 'off' } },
]
