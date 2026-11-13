// lint-staged her dosya için en yakın config'i seçer ve görevleri onun klasöründe çalıştırır: ESLint buradaki
// eslint.config.js'i, Prettier kökteki .prettierrc.json'u bulur. Kök config'le birleşmez, JSON/YAML de burada.
module.exports = {
  "*.{ts,tsx,js}": [
    "eslint --fix --cache --cache-location node_modules/.cache/eslint/.eslintcache --cache-strategy content --max-warnings=0 --no-warn-ignored",
    "prettier --write",
  ],
  "*.{json,yml,yaml}": "prettier --write",
};
