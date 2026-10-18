const path = require("path")

const quote = files => files.map(file => `"${file}"`).join(" ")
const isMobile = file => path.relative(__dirname, file).split(path.sep).join("/").startsWith("apps/mobile/")

module.exports = {
  "*.{ts,tsx}": files => {
    const mobileFiles = files.filter(isMobile)
    const otherFiles = files.filter(file => !isMobile(file))
    const commands = []
    // apps/mobile kendi ESLint 9 flat config'i ve .prettierrc.json'u ile kontrol edilir.
    if (mobileFiles.length > 0) {
      commands.push(`pnpm --filter @personalhub/mobile exec eslint --fix ${quote(mobileFiles)}`)
      commands.push(`prettier --write ${quote(mobileFiles)}`)
    }
    if (otherFiles.length > 0) {
      commands.push(`eslint --fix ${quote(otherFiles)}`)
      commands.push(`prettier --write ${quote(otherFiles)}`)
    }
    return commands
  },
  "*.{js,json,md,css,yaml}": ["prettier --write"],
}
