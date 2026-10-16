// ESLint 9 flat config — kurallar: docs/mobile/07-gelistirme-sureci.md
const { defineConfig } = require("eslint/config");
const expoConfig = require("eslint-config-expo/flat");

module.exports = defineConfig([
  expoConfig,
  {
    ignores: ["dist/*", ".expo/*", "android/*", "ios/*", "coverage/*"],
  },
  {
    rules: {
      "no-console": ["warn", { allow: ["warn", "error"] }],
      eqeqeq: ["error", "always"],
    },
  },
  {
    files: ["**/*.ts", "**/*.tsx"],
    rules: {
      "@typescript-eslint/no-explicit-any": "error",
      "@typescript-eslint/no-unused-vars": ["error", { argsIgnorePattern: "^_", varsIgnorePattern: "^_" }],
    },
  },
  {
    // Legacy baseline (Sprint 0 öncesi ekranlar): veri çekme S1-5'te TanStack Query'ye taşınınca bu blok kaldırılır.
    // Bu dosyalarda yeni uyarı eklenemez — `lint` script'indeki --max-warnings sınırı yalnızca azaltılabilir.
    files: ["app/**/{budget,exams,index,islam,language,library,sports,stats,timeline}.tsx"],
    rules: {
      "react-hooks/set-state-in-effect": "warn",
      "@typescript-eslint/no-unused-vars": ["warn", { argsIgnorePattern: "^_", varsIgnorePattern: "^_" }],
    },
  },
  {
    files: ["**/__tests__/**", "**/*.test.{ts,tsx}", "jest.setup.ts"],
    languageOptions: { globals: { jest: "readonly", describe: "readonly", it: "readonly", expect: "readonly" } },
  },
]);
