// ESLint 9 flat config — kurallar: docs/standards/mobile.md
const { defineConfig } = require("eslint/config");
const expoConfig = require("eslint-config-expo/flat");

const featureModules = [
  "activity",
  "auth",
  "budget",
  "dashboard",
  "exams",
  "islam",
  "language",
  "library",
  "modules",
  "notifications",
  "plan",
  "profile",
  "quick-add",
  "sports",
  "today",
  "weekly-review",
];
const featureBoundaryRules = featureModules.map(sourceFeature => {
  const otherFeatures = featureModules.filter(targetFeature => targetFeature !== sourceFeature);
  const relativeGroups = [1, 2, 3, 4, 5, 6].flatMap(depth =>
    otherFeatures.flatMap(targetFeature => [
      `${"../".repeat(depth)}${targetFeature}/*`,
      `${"../".repeat(depth)}${targetFeature}/**/*`,
    ])
  );

  return {
    files: [`src/features/${sourceFeature}/**/*.{ts,tsx}`],
    ignores: ["**/__tests__/**", "**/*.test.{ts,tsx}"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: [
                ...otherFeatures.flatMap(targetFeature => [
                  `@/features/${targetFeature}/*`,
                  `@/features/${targetFeature}/**/*`,
                ]),
                ...relativeGroups,
              ],
              message:
                "Bir özellik başka bir özelliğin iç dosyasını import edemez; ortak mantığı paylaşılan katmana taşı.",
            },
          ],
        },
      ],
    },
  };
});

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
      "no-restricted-syntax": [
        "error",
        {
          selector: "Literal[value=/^#(?:[\\da-f]{3,4}|[\\da-f]{6}|[\\da-f]{8})$/i]",
          message: "Ham hex renk kullanma; @personalhub/ui-tokens/native token'larını kullan.",
        },
      ],
    },
  },
  {
    files: ["**/__tests__/**", "**/*.test.{ts,tsx}", "jest.setup.ts"],
    languageOptions: { globals: { jest: "readonly", describe: "readonly", it: "readonly", expect: "readonly" } },
  },
  ...featureBoundaryRules,
]);
