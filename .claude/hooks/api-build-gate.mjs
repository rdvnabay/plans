// Stop hook: backend'i etkileyen dosyalar değiştiyse çözümü derler.
// Derleme hatası varsa exit 2 ile çıkar; Claude hatayı görür ve düzeltmeden oturumu bitirmez.
// Yalnızca derleme hatası kırar; mevcut analyzer uyarıları baseline olduğu için yok sayılır. Testler çalışmaz (kullanıcı tercihi).
// Release derlenir (AGENTS.md kalite kapısı); çalışan Debug API'nin kilitlediği bin/Debug dosyalarına dokunulmaz.
// Aynı çalışma ağacı durumu bir kez derlenir: soru-cevap turlarında yeniden derleme ve aynı hatayla tekrar engelleme olmaz.
import { createHash } from "node:crypto";
import { execFileSync, spawnSync } from "node:child_process";
import { readFileSync, statSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

// dotnet, global.json'ı çalışma dizininden yukarı arar; derleme bu yüzden apps/api içinde çalışır.
const API_DIR = "apps/api";
const SOLUTION = "PersonalHub.slnx";
const WATCHED = [
  /^apps\/api\/.+\.(cs|csproj|slnx|props|targets)$/,
  /^apps\/api\/.+\/(appsettings[^/]*|packages\.lock|launchSettings)\.json$/,
  /^apps\/api\/(global\.json|\.editorconfig|nuget\.config)$/i,
  /^\.editorconfig$/,
];
const MAX_OUTPUT_LINES = 40;
// Dosya kilidi (çalışan süreç) ve NuGet restore/audit hataları kod hatası değildir; oturumu engellemez.
const NON_CODE_ERROR = /\b(MSB3021|MSB3026|MSB3027|NU\d{4})\b/;

function readHookInput() {
  try {
    return JSON.parse(readFileSync(0, "utf8") || "{}");
  } catch {
    return {};
  }
}

const git = (cwd, ...args) => execFileSync("git", args, { cwd, encoding: "utf8" }).trim();

// Commit edilmemiş (staged, unstaged, untracked) ve izlenen dosyalar.
function changedWatchedFiles(cwd) {
  return git(cwd, "status", "--porcelain", "--untracked-files=all", "--no-renames")
    .split("\n")
    .filter(Boolean)
    .map(line => line.slice(3).replace(/^"|"$/g, ""))
    .filter(file => WATCHED.some(pattern => pattern.test(file)));
}

// HEAD + değişen dosyaların boyut/zaman bilgisi; durum değişmediyse aynı özet çıkar.
function fingerprint(cwd, files) {
  const hash = createHash("sha256").update(git(cwd, "rev-parse", "HEAD"));
  for (const file of [...files].sort()) {
    let stamp = "deleted";
    try {
      const { size, mtimeMs } = statSync(resolve(cwd, file));
      stamp = `${size}:${mtimeMs}`;
    } catch {}
    hash.update(`\n${file}|${stamp}`);
  }
  return hash.digest("hex");
}

const input = readHookInput();
// İkinci Stop denemesinde tekrar engelleme; aksi halde düzeltilemeyen bir hata oturumu kilitler.
if (input.stop_hook_active) process.exit(0);

const cwd = process.env.CLAUDE_PROJECT_DIR || input.cwd || process.cwd();

let files, stateFile, state;
try {
  files = changedWatchedFiles(cwd);
  if (files.length === 0) process.exit(0);
  stateFile = resolve(cwd, git(cwd, "rev-parse", "--git-path", "claude-api-build-gate"));
  state = fingerprint(cwd, files);
} catch {
  process.exit(0);
}

let lastState = "";
try {
  lastState = readFileSync(stateFile, "utf8").trim();
} catch {}
if (lastState === state) process.exit(0);

const build = spawnSync(
  "dotnet",
  ["build", SOLUTION, "-c", "Release", "-nologo", "-v", "q", "-clp:ErrorsOnly;NoSummary"],
  {
    cwd: resolve(cwd, API_DIR),
    encoding: "utf8",
    shell: false,
  }
);

if (build.error || build.status === null) {
  // dotnet bulunamadı veya süreç sinyalle durduruldu; oturumu engelleme.
  console.error(`api-build-gate: derleme tamamlanamadı (${build.error?.message ?? build.signal}); denetim atlandı.`);
  process.exit(0);
}

const lines = `${build.stdout}\n${build.stderr}`
  .split(/\r?\n/)
  .map(line => line.trim())
  .filter(Boolean);
const errors = [...new Set(lines.filter(line => /error/i.test(line)))];

if (build.status !== 0 && errors.length > 0 && errors.every(line => NON_CODE_ERROR.test(line))) {
  console.error("api-build-gate: derleme kod dışı bir nedenle başarısız (dosya kilidi veya NuGet); denetim atlandı.");
  process.exit(0);
}

try {
  writeFileSync(stateFile, state);
} catch {}
if (build.status === 0) process.exit(0);

const shown = (errors.length > 0 ? errors : lines).slice(0, MAX_OUTPUT_LINES);
console.error(
  [
    `Backend derlemesi başarısız (dotnet build ${API_DIR}/${SOLUTION} -c Release). Oturumu bitirmeden önce bu hataları düzelt:`,
    ...shown,
  ].join("\n")
);
process.exit(2);
