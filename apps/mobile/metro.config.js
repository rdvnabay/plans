const { getDefaultConfig } = require("expo/metro-config");
const path = require("node:path");

const projectRoot = __dirname;
const monorepoRoot = path.resolve(projectRoot, "../..");

const config = getDefaultConfig(projectRoot);

// Watchman olmayan Windows ortamlarında FallbackWatcher, pnpm sanal deposunu
// (node_modules/.pnpm) ve .NET API dizinini izlemeye çalışırken zaman aşımına
// düşer. Expo SDK 58 On-Demand Filesystem node_modules dosyalarını ihtiyaç
// anında çözümlediği için yalnızca mobil uygulama ve paylaşılan paketler izlenir.
const excludedWatchFolders = new Set([path.join(monorepoRoot, "node_modules"), path.join(monorepoRoot, "apps", "api")]);

config.watchFolders = (config.watchFolders ?? []).filter(folder => !excludedWatchFolders.has(path.resolve(folder)));

module.exports = config;
