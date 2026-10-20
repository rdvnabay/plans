// pre-commit hook'u (.husky/pre-commit) çalıştırır. apps/mobile kendi lint-staged.config.js'ini kullanır: lint-staged
// her dosya için en yakın config'i seçer. Markdown ve apps/api .prettierignore ile Prettier dışındadır.
module.exports = {
  "*.{ts,tsx,js,cjs,mjs,json,yml,yaml}": "prettier --write",
};
