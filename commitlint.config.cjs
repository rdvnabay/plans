// Kural seti: docs/standards/git.md (CMT, SCP, MOD, AUT)
const { execSync } = require("child_process");

const CODE_TYPES = ["feat", "fix", "perf", "refactor"];
const APPS = ["api", "mobile"];
const PACKAGES = ["shared", "ui-tokens", "api-client", "typescript-config"];
const CROSS_CUTTING = ["deps", "ci", "repo"];
const SCOPE_RE = new RegExp(
  `^(${APPS.join("|")})(\\/[a-z][a-z0-9-]*)?$|^(${[...PACKAGES, ...CROSS_CUTTING].join("|")})$`
);

const toKebabCase = name => name.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase();

// Modül klasörleri; bunların dışındaki apps/* ve packages/* yolları yalnızca alanı (uygulama/paket) belirler.
const MODULE_PATHS = [
  [/^apps\/api\/Modules\/([^/]+)\/\1\.(?:Domain|Application|Infrastructure|Api|Contracts)(?:\/|\.csproj$)/, "api"],
  [/^apps\/mobile\/src\/features\/([^/]+)\//, "mobile"],
];

function classify(file) {
  if (/^apps\/api\/BuildingBlocks\//.test(file)) return { area: "api", module: null };
  for (const [pattern, area] of MODULE_PATHS) {
    const match = file.match(pattern);
    if (match && match[1] !== "__tests__") return { area, module: toKebabCase(match[1]) };
  }
  const owner = file.match(/^(?:apps|packages)\/([^/]+)\//);
  return owner ? { area: owner[1], module: null } : null;
}

// commit-msg hook'unda staged dosyaları verir; CI'da geçmiş commit'ler için boş döner ve denetim atlanır.
// --no-renames: taşımada eski yol da listelenir, modüller arası taşıma gözden kaçmaz.
function getStagedFiles() {
  try {
    return execSync("git diff --cached --name-only --no-renames", { encoding: "utf8" }).split("\n").filter(Boolean);
  } catch {
    return [];
  }
}

// AUT-04: scope, staged dosyaların uygulama/paket ve modülüyle uyuşmalı.
function scopeMatchesPaths({ type, scope }) {
  if (CROSS_CUTTING.includes(scope)) return [true];
  const touched = getStagedFiles().map(classify).filter(Boolean);
  if (touched.length === 0) return [true];

  const areas = [...new Set(touched.map(t => t.area))];
  if (areas.length > 1) {
    return [false, `commit birden çok uygulama/pakete dokunuyor (${areas.join(", ")}); böl (SCP-05, MOD-01)`];
  }
  if (!scope) return [true];

  const [scopeArea, scopeModule] = scope.split("/");
  if (scopeArea !== areas[0]) {
    return [false, `scope '${scope}' ama değişen dosyalar '${areas[0]}' altında (SCP-03)`];
  }
  // Modülsüz scope (api, mobile) çapraz kesen işler içindir; modül denetimi yalnızca <app>/<modül> scope'unda yapılır.
  if (!scopeModule) return [true];

  const modules = [...new Set(touched.map(t => t.module).filter(Boolean))];
  if (modules.length > 1 && CODE_TYPES.includes(type)) {
    return [
      false,
      `commit birden çok modüle dokunuyor (${modules.join(", ")}); böl ya da modülsüz scope kullan (MOD-01)`,
    ];
  }
  if (modules.length === 1 && scopeModule !== modules[0]) {
    return [false, `scope modülü '${scopeModule}' ama değişen modül '${modules[0]}' (SCP-03)`];
  }
  return [true];
}

module.exports = {
  extends: ["@commitlint/config-conventional"],
  // Dependabot commit gövdeleri 100 karakteri aşan satırlar (sürüm notları, bağlantılar) içerir; başlığı Dependabot
  // ayarındaki önekle (build(deps), ci(deps)) zaten uyumludur.
  ignores: [message => message.includes("Signed-off-by: dependabot[bot]")],
  plugins: [
    {
      rules: {
        "scope-required-for-code": ({ type, scope }) => [
          !CODE_TYPES.includes(type) || Boolean(scope),
          `${type} commit'i scope ister: <app>/<modül> (ör. api/health) (SCP-01)`,
        ],
        "scope-format": ({ scope }) => [
          !scope || SCOPE_RE.test(scope),
          `scope: ${APPS.join("|")}[/<modül>], ${PACKAGES.join("|")} veya ${CROSS_CUTTING.join("|")} olmalı (SCP-04)`,
        ],
        "scope-matches-paths": scopeMatchesPaths,
      },
    },
  ],
  rules: {
    "scope-required-for-code": [2, "always"],
    "scope-format": [2, "always"],
    "scope-matches-paths": [2, "always"],
    "scope-case": [0], // biçimi scope-format denetliyor
  },
};
