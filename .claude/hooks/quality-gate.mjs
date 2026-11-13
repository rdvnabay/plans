// Stop hook: oturum bitmeden önce değişen alanların hızlı kalite kapısını çalıştırır.
// - api: apps/api veya kök .editorconfig değiştiyse `dotnet build PersonalHub.slnx -c Release` (yalnız derleme hatası kırar).
// - ts: apps/mobile veya packages/* değiştiyse turbo ile `type-check` (api hariç; değişmeyen paketler önbellekten gelir).
// Hata varsa exit 2 ile çıkar; Claude hatayı görür ve düzeltmeden oturumu bitirmez. Lint (birkaç dakika) ve testler burada çalışmaz.
// Aynı çalışma ağacı durumu alan başına bir kez denetlenir: soru-cevap turlarında yeniden derleme ve aynı hatayla tekrar engelleme olmaz.
// Worktree'de de doğru ağacı denetler: depo kökü hook girdisindeki cwd'den bulunur (CLAUDE_PROJECT_DIR ana checkout'u gösterir).
import { createHash } from "node:crypto";
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

const MAX_OUTPUT_LINES = 40;
const IS_WINDOWS = process.platform === "win32";

const AREAS = [
  {
    name: "api",
    label: "Backend derlemesi (dotnet build apps/api/PersonalHub.slnx -c Release)",
    watched: [
      /^apps\/api\/.+\.(cs|csproj|slnx|props|targets)$/,
      /^apps\/api\/.+\/(appsettings[^/]*|packages\.lock|launchSettings)\.json$/,
      /^apps\/api\/(global\.json|\.editorconfig|nuget\.config)$/i,
      /^\.editorconfig$/,
    ],
    // dotnet, global.json'ı çalışma dizininden yukarı arar; derleme bu yüzden apps/api içinde çalışır.
    // Release derlenir: çalışan Debug API'nin kilitlediği bin/Debug dosyalarına dokunulmaz.
    run: root =>
      spawnSync(
        "dotnet",
        ["build", "PersonalHub.slnx", "-c", "Release", "-nologo", "-v", "q", "-clp:ErrorsOnly;NoSummary"],
        {
          cwd: resolve(root, "apps/api"),
          encoding: "utf8",
        }
      ),
    errorLine: line => /error/i.test(line),
    // Dosya kilidi (çalışan süreç) ve NuGet restore/audit hataları kod hatası değildir; oturumu engellemez.
    nonCodeError: line => /\b(MSB3021|MSB3026|MSB3027|NU\d{4})\b/.test(line),
  },
  {
    name: "ts",
    label: "TypeScript tip kontrolü (turbo run type-check, api hariç)",
    watched: [
      /^apps\/mobile\/(?!node_modules\/).+\.(ts|tsx|js|json)$/,
      /^packages\/[^/]+\/(?!node_modules\/).+\.(ts|tsx|json)$/,
    ],
    ready: root => {
      const initScript = resolve(root, "scripts", "init-worktree.mjs");
      if (existsSync(initScript)) {
        spawnSync("node", [initScript], { cwd: root, encoding: "utf8" });
      }
      return existsSync(resolve(root, "node_modules", ".bin", IS_WINDOWS ? "turbo.cmd" : "turbo"));
    },
    // pnpm Windows'ta .cmd kabuğudur; kabuksuz başlatılamaz.
    // Yalnız apps/mobile değiştiyse turbo grafını atlayıp doğrudan mobil type-check çalıştırılır.
    run: (root, files) =>
      files.every(file => file.startsWith("apps/mobile/"))
        ? spawnSync("pnpm", ["--filter", "@personalhub/mobile", "type-check"], {
            cwd: root,
            encoding: "utf8",
            shell: IS_WINDOWS,
          })
        : spawnSync("pnpm", ["turbo", "run", "type-check", "--filter=!@personalhub/api", "--output-logs=errors-only"], {
            cwd: root,
            encoding: "utf8",
            shell: IS_WINDOWS,
          }),
    errorLine: line => /error TS\d+/.test(line),
    nonCodeError: () => false,
  },
];

function readHookInput() {
  try {
    return JSON.parse(readFileSync(0, "utf8") || "{}");
  } catch {
    return {};
  }
}

const git = (cwd, ...args) => execFileSync("git", args, { cwd, encoding: "utf8" }).trim();

// HEAD + değişen dosyaların boyut/zaman bilgisi; durum değişmediyse aynı özet çıkar.
function fingerprint(root, files) {
  const hash = createHash("sha256").update(git(root, "rev-parse", "HEAD"));
  for (const file of [...files].sort()) {
    let stamp = "deleted";
    try {
      const { size, mtimeMs } = statSync(resolve(root, file));
      stamp = `${size}:${mtimeMs}`;
    } catch {}
    hash.update(`\n${file}|${stamp}`);
  }
  return hash.digest("hex");
}

const input = readHookInput();
// İkinci Stop denemesinde tekrar engelleme; aksi halde düzeltilemeyen bir hata oturumu kilitler.
if (input.stop_hook_active) process.exit(0);

let root;
let changed;
try {
  root = git(input.cwd || process.env.CLAUDE_PROJECT_DIR || process.cwd(), "rev-parse", "--show-toplevel");
  // Commit edilmemiş (staged, unstaged, untracked) dosyalar.
  changed = git(root, "status", "--porcelain", "--untracked-files=all", "--no-renames")
    .split("\n")
    .filter(Boolean)
    .map(line => line.slice(3).replace(/^"|"$/g, ""));
} catch {
  process.exit(0);
}

const failures = [];
for (const area of AREAS) {
  const files = changed.filter(file => area.watched.some(pattern => pattern.test(file)));
  if (files.length === 0) continue;

  let stateFile;
  let state;
  try {
    stateFile = resolve(root, git(root, "rev-parse", "--git-path", `claude-quality-gate-${area.name}`));
    state = fingerprint(root, files);
  } catch {
    continue;
  }
  let lastState = "";
  try {
    lastState = readFileSync(stateFile, "utf8").trim();
  } catch {}
  if (lastState === state) continue;

  if (area.ready && !area.ready(root)) {
    console.error(`quality-gate: ${area.label} atlandı; bağımlılıklar kurulu değil (repo kökünde pnpm install).`);
    continue;
  }

  const result = area.run(root, files);
  if (result.error || result.status === null) {
    console.error(`quality-gate: ${area.label} tamamlanamadı (${result.error?.message ?? result.signal}); atlandı.`);
    continue;
  }

  const lines = `${result.stdout}\n${result.stderr}`
    .split(/\r?\n/)
    .map(line => line.trim())
    .filter(Boolean);
  const errors = [...new Set(lines.filter(area.errorLine))];
  if (result.status !== 0 && errors.length > 0 && errors.every(area.nonCodeError)) {
    console.error(`quality-gate: ${area.label} kod dışı bir nedenle başarısız (dosya kilidi veya NuGet); atlandı.`);
    continue;
  }

  try {
    writeFileSync(stateFile, state);
  } catch {}
  if (result.status === 0) continue;

  const shown = (errors.length > 0 ? errors : lines).slice(0, MAX_OUTPUT_LINES);
  failures.push([`${area.label} başarısız. Oturumu bitirmeden önce bu hataları düzelt:`, ...shown].join("\n"));
}

if (failures.length > 0) {
  console.error(failures.join("\n\n"));
  process.exit(2);
}
