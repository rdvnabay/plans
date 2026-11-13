// Worktree'yi pnpm install çalıştırmadan ~130 ms'de hazırlar (zaten hazırsa ~1 ms'de çıkar):
// - 3. parti paketler ana deponun node_modules/.pnpm dizinine junction ile bağlanır.
// - @personalhub/* paketleri worktree'nin kendi packages/* dizinlerine bağlanır (tam izolasyon, ana depoyu bozmaz).
// - .husky/_ kopyalanır (pre-commit ve commit-msg hook'ları her worktree'de çalışır).
// - TypeScript (.tsbuildinfo) ve ESLint (.eslintcache) önbellekleri ana depodan tohumlanır (ilk kontrolde sıcak önbellek).
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const WORKSPACE_NM_DIRS = [
  "node_modules",
  "apps/mobile/node_modules",
  "packages/api-client/node_modules",
  "packages/shared/node_modules",
  "packages/ui-tokens/node_modules",
];

const args = process.argv.slice(2);
const force = args.includes("--force");
const targetArg = args.find(a => !a.startsWith("-"));
const startDir = path.resolve(targetArg || process.cwd());

let wtRoot;
let commonGitDir;
try {
  wtRoot = path.resolve(
    execFileSync("git", ["-C", startDir, "rev-parse", "--show-toplevel"], { encoding: "utf8" }).trim()
  );
  commonGitDir = path.resolve(
    wtRoot,
    execFileSync("git", ["-C", wtRoot, "rev-parse", "--git-common-dir"], { encoding: "utf8" }).trim()
  );
} catch {
  process.exit(0);
}

const mainRoot = path.dirname(commonGitDir);
if (path.resolve(mainRoot) === path.resolve(wtRoot)) {
  process.exit(0);
}

const readyMarker = path.join(wtRoot, "apps/mobile/node_modules/.cache/typescript/.tsbuildinfo");
const pnpmLink = path.join(wtRoot, "node_modules/.pnpm");
const huskyPreCommit = path.join(wtRoot, ".husky/_/pre-commit");
if (
  !force &&
  fs.existsSync(readyMarker) &&
  fs.existsSync(pnpmLink) &&
  fs.lstatSync(pnpmLink).isSymbolicLink() &&
  fs.existsSync(huskyPreCommit)
) {
  process.exit(0);
}

const t0 = Date.now();
const mainEscaped = mainRoot.replace(/\\/g, "\\\\");
const wtEscaped = wtRoot.replace(/\\/g, "\\\\");
const mainForward = mainRoot.replace(/\\/g, "/");
const wtForward = wtRoot.replace(/\\/g, "/");

function rewritePaths(text) {
  return text.split(mainEscaped).join(wtEscaped).split(mainRoot).join(wtRoot).split(mainForward).join(wtForward);
}

// 1. .worktreeinclude dosyaları (.env, apps/mobile/.env)
for (const envRel of [".env", "apps/mobile/.env"]) {
  const src = path.join(mainRoot, envRel);
  const dst = path.join(wtRoot, envRel);
  if (fs.existsSync(src) && !fs.existsSync(dst)) {
    fs.copyFileSync(src, dst);
  }
}

// 2. .husky/_ (git core.hooksPath = .husky/_ her worktree'de çalışsın)
const huskySrc = path.join(mainRoot, ".husky", "_");
const huskyDst = path.join(wtRoot, ".husky", "_");
if (fs.existsSync(huskySrc)) {
  fs.mkdirSync(huskyDst, { recursive: true });
  for (const f of fs.readdirSync(huskySrc)) {
    fs.copyFileSync(path.join(huskySrc, f), path.join(huskyDst, f));
  }
}

// 3. node_modules dizinlerini oluştur
function ensureCleanRealDir(dirPath) {
  try {
    const st = fs.lstatSync(dirPath);
    if (st.isSymbolicLink()) fs.unlinkSync(dirPath);
  } catch {}
  fs.mkdirSync(dirPath, { recursive: true });
}

function linkJunction(target, linkPath) {
  try {
    fs.lstatSync(linkPath);
    fs.unlinkSync(linkPath);
  } catch {}
  fs.symlinkSync(target, linkPath, "junction");
}

function resolveTargetForWorktree(rawTarget) {
  const clean = rawTarget.replace(/^(\\\\\?\\)/, "").replace(/\\\.worktrees\\[^\\]+/, "");
  if (clean.includes(`${path.sep}node_modules${path.sep}.pnpm${path.sep}`)) {
    return clean;
  }
  if (clean.startsWith(mainRoot + path.sep)) {
    return path.join(wtRoot, clean.slice(mainRoot.length + 1));
  }
  return clean;
}

for (const relNm of WORKSPACE_NM_DIRS) {
  const srcNm = path.join(mainRoot, relNm);
  const dstNm = path.join(wtRoot, relNm);
  if (!fs.existsSync(srcNm)) continue;
  ensureCleanRealDir(dstNm);

  for (const entry of fs.readdirSync(srcNm, { withFileTypes: true })) {
    if (entry.name === ".cache" || entry.name === ".pnpm-task-run-state-v1") continue;
    const srcPath = path.join(srcNm, entry.name);
    const dstPath = path.join(dstNm, entry.name);

    if (entry.name === ".pnpm" && relNm === "node_modules") {
      linkJunction(srcPath, dstPath);
      continue;
    }

    if (entry.name === ".bin") {
      ensureCleanRealDir(dstPath);
      for (const bf of fs.readdirSync(srcPath)) {
        const sFile = path.join(srcPath, bf);
        const dFile = path.join(dstPath, bf);
        if (fs.lstatSync(sFile).isFile()) {
          fs.writeFileSync(dFile, rewritePaths(fs.readFileSync(sFile, "utf8")));
        }
      }
      continue;
    }

    const st = fs.lstatSync(srcPath);
    if (st.isSymbolicLink()) {
      linkJunction(resolveTargetForWorktree(fs.readlinkSync(srcPath)), dstPath);
    } else if (st.isFile()) {
      fs.writeFileSync(dstPath, rewritePaths(fs.readFileSync(srcPath, "utf8")));
    } else if (st.isDirectory() && entry.name.startsWith("@")) {
      ensureCleanRealDir(dstPath);
      for (const sub of fs.readdirSync(srcPath)) {
        const subSrc = path.join(srcPath, sub);
        const subDst = path.join(dstPath, sub);
        if (fs.lstatSync(subSrc).isSymbolicLink()) {
          linkJunction(resolveTargetForWorktree(fs.readlinkSync(subSrc)), subDst);
        }
      }
    }
  }
}

// 4. TypeScript (.tsbuildinfo) ve ESLint (.eslintcache) önbelleklerini tohumla
const srcTsCache = path.join(mainRoot, "apps/mobile/node_modules/.cache/typescript/.tsbuildinfo");
const dstTsCacheDir = path.join(wtRoot, "apps/mobile/node_modules/.cache/typescript");
if (fs.existsSync(srcTsCache) && (force || !fs.existsSync(path.join(dstTsCacheDir, ".tsbuildinfo")))) {
  fs.mkdirSync(dstTsCacheDir, { recursive: true });
  const mainRelPnpm = path
    .relative(path.dirname(srcTsCache), path.join(mainRoot, "node_modules/.pnpm"))
    .replace(/\\/g, "/");
  const wtRelPnpm = path.relative(dstTsCacheDir, path.join(mainRoot, "node_modules/.pnpm")).replace(/\\/g, "/");
  const tsContent = fs.readFileSync(srcTsCache, "utf8").split(`"${mainRelPnpm}/`).join(`"${wtRelPnpm}/`);
  fs.writeFileSync(path.join(dstTsCacheDir, ".tsbuildinfo"), tsContent);
}

const srcEsCache = path.join(mainRoot, "apps/mobile/node_modules/.cache/eslint/.eslintcache");
const dstEsCacheDir = path.join(wtRoot, "apps/mobile/node_modules/.cache/eslint");
if (fs.existsSync(srcEsCache) && (force || !fs.existsSync(path.join(dstEsCacheDir, ".eslintcache")))) {
  fs.mkdirSync(dstEsCacheDir, { recursive: true });
  const esContent = fs.readFileSync(srcEsCache, "utf8").split(mainEscaped).join(wtEscaped);
  fs.writeFileSync(path.join(dstEsCacheDir, ".eslintcache"), esContent);
}

console.log(`Worktree hazır (${Date.now() - t0} ms): ${wtRoot}`);
