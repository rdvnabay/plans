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
  "store",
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

const colorSyntaxRules = [
  {
    selector: "Literal[value=/^#(?:[\\da-f]{3,4}|[\\da-f]{6}|[\\da-f]{8})$/i]",
    message: "Ham hex renk kullanma; @personalhub/ui-tokens/native token'larını kullan.",
  },
  {
    selector: "Literal[value=/rgba?\\s*\\(|hsla?\\s*\\(/i]",
    message: "Ham rgb/rgba/hsl renk kullanma; mobileTheme.colors.*Soft veya onPrimaryOverlay token'larını kullan.",
  },
  {
    selector: "TemplateElement[value.raw=/rgba?\\s*\\(|hsla?\\s*\\(/i]",
    message: "Ham rgb/rgba/hsl renk kullanma; mobileTheme.colors.*Soft veya onPrimaryOverlay token'larını kullan.",
  },
  {
    selector:
      "TemplateLiteral[expressions.length=1][quasis.0.value.raw=''][quasis.1.value.raw=/^[\\da-f]{2}$/i][expressions.0.property.name=/^(colors|color|primary|primaryDeep|accent|accentText|success|warning|info|danger|border|surface|text|textMuted|textSecondary|iconColor)$/]",
    message: "Renk token'ına hex alfa ekleme (`${color}18`); semantic *Soft token'ını veya opacity kullan.",
  },
  {
    selector:
      "TemplateLiteral[expressions.length=1][quasis.0.value.raw=''][quasis.1.value.raw=/^[\\da-f]{2}$/i][expressions.0.name=/color/i]",
    message: "Renk değişkenine hex alfa ekleme (`${color}18`); semantic *Soft token'ını kullan.",
  },
];

const styleStandardLockRules = [
  {
    selector: "Property[key.name=/^(fontSize|fontWeight|fontFamily|lineHeight)$/]",
    message:
      "Ham fontSize, fontWeight, fontFamily veya lineHeight yazma; yalnızca mobileTheme.type.<rol> kullan (docs/standards/ui-ux.md §5).",
  },
  {
    selector: "Property[key.value=/^(fontSize|fontWeight|fontFamily|lineHeight)$/]",
    message:
      "Ham fontSize, fontWeight, fontFamily veya lineHeight yazma; yalnızca mobileTheme.type.<rol> kullan (docs/standards/ui-ux.md §5).",
  },
  {
    selector: "MemberExpression[object.name='StyleSheet'][property.name='create']",
    message: "Bileşende StyleSheet.create yerine themedStyles(() => ({ ... })) kullan (MOB-05).",
  },
  {
    selector: "Identifier[name='nativeColors']",
    message: "nativeColors doğrudan kullanılmaz; tema uyumu için themedStyles içinde mobileTheme.colors kullan.",
  },
];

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
      "no-restricted-syntax": ["error", ...colorSyntaxRules],
    },
  },
  {
    files: ["src/**/*.{ts,tsx}", "app/**/*.{ts,tsx}"],
    ignores: ["**/__tests__/**", "**/*.test.{ts,tsx}", "src/theme.ts"],
    rules: {
      "no-restricted-syntax": ["error", ...colorSyntaxRules, ...styleStandardLockRules],
    },
  },
  {
    files: ["**/__tests__/**", "**/*.test.{ts,tsx}", "jest.setup.ts"],
    languageOptions: { globals: { jest: "readonly", describe: "readonly", it: "readonly", expect: "readonly" } },
  },
  ...featureBoundaryRules,
]);
