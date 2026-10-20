// PreToolUse hook (Bash, PowerShell): git komutlarında repo politikasını uygular (docs/standards/git.md).
// - main/master dalına commit yok (GIT-11): her iş güncel main'den açılan ayrı worktree ve dalda yapılır.
// - Hook atlanmaz (AUT-03): commit ve push'ta --no-verify, commit'te -n yok.
// - Force push yalnız --force-with-lease ile (GIT-06); main'e doğrudan push yok (GIT-09).
// Karar PreToolUse JSON çıktısıyla verilir. Git içermeyen komutlarda hemen çıkar; ayrıştırılamayan komutta karışmaz.
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { isAbsolute, resolve } from "node:path";

const PROTECTED = new Set(["main", "master"]);
const SEPARATORS = new Set([";", "&", "|"]);
const CD_COMMANDS = new Set(["cd", "pushd", "Set-Location", "sl", "chdir"]);

function readInput() {
  try {
    return JSON.parse(readFileSync(0, "utf8") || "{}");
  } catch {
    return {};
  }
}

const input = readInput();
const command = String(input.tool_input?.command ?? "");
if (!/\bgit\b/.test(command)) process.exit(0);

function deny(reason) {
  process.stdout.write(
    JSON.stringify({
      hookSpecificOutput: { hookEventName: "PreToolUse", permissionDecision: "deny", permissionDecisionReason: reason },
    })
  );
  process.exit(0);
}

// Komutu ;, &, |, &&, || ve satır sonunda segmentlere, segmentleri de tırnakları koruyarak token'lara böler.
// Ters eğik çizgi kaçış sayılmaz: PowerShell'de Windows yollarının ayıracıdır.
function segmentsOf(text) {
  const segments = [];
  let tokens = [];
  let token = "";
  let inToken = false;
  let quote = null;
  const endToken = () => {
    if (inToken) tokens.push(token);
    token = "";
    inToken = false;
  };
  const endSegment = () => {
    endToken();
    if (tokens.length > 0) segments.push(tokens);
    tokens = [];
  };
  for (const ch of text) {
    if (quote) {
      if (ch === quote) quote = null;
      else token += ch;
      continue;
    }
    if (ch === "'" || ch === '"') {
      quote = ch;
      inToken = true;
    } else if (ch === "\n") {
      endSegment();
    } else if (SEPARATORS.has(ch)) {
      endSegment();
    } else if (/\s/.test(ch)) {
      endToken();
    } else {
      token += ch;
      inToken = true;
    }
  }
  endSegment();
  return segments;
}

function currentBranch(dir) {
  try {
    return execFileSync("git", ["-C", dir, "branch", "--show-current"], { encoding: "utf8" }).trim();
  } catch {
    return "";
  }
}

const isForce = arg => arg === "--force" || arg === "-f" || /^-[a-zA-Z]*f[a-zA-Z]*$/.test(arg) || arg.startsWith("+");

function checkCommit(args, dir) {
  if (args.includes("--no-verify") || args.includes("-n")) {
    deny("Hook'lar atlanmaz (docs/standards/git.md AUT-03). Hook neden reddettiyse onu düzelt ve yeniden commit'le.");
  }
  if (PROTECTED.has(currentBranch(dir))) {
    deny(
      "main dalına doğrudan commit atılmaz (docs/standards/git.md GIT-11). Güncel main'den ayrı bir worktree ve <type>/<app>-<modül>-<kısa-ad> dalı aç, işi orada yap."
    );
  }
}

function checkPush(args, dir) {
  if (args.includes("--no-verify")) {
    deny("Hook'lar atlanmaz (docs/standards/git.md AUT-03).");
  }
  if (args.some(isForce)) {
    deny("Force push yalnız kendi dalına ve --force-with-lease ile yapılır (docs/standards/git.md GIT-06).");
  }
  const positional = args.filter(arg => !arg.startsWith("-"));
  const refspecs = positional.slice(1);
  const targets = refspecs.map(spec =>
    spec
      .split(":")
      .pop()
      .replace(/^refs\/heads\//, "")
  );
  const pushesCurrent = refspecs.length === 0 || refspecs.includes("HEAD");
  if (targets.some(target => PROTECTED.has(target)) || (pushesCurrent && PROTECTED.has(currentBranch(dir)))) {
    deny("main'e doğrudan push yapılmaz; değişiklik PR ve merge commit ile girer (docs/standards/git.md GIT-09).");
  }
}

let dir = input.cwd || process.cwd();
for (const tokens of segmentsOf(command)) {
  let index = 0;
  while (index < tokens.length && /^[A-Za-z_][A-Za-z0-9_]*=/.test(tokens[index])) index++; // VAR=değer önekleri
  const head = tokens[index];
  if (!head) continue;

  if (CD_COMMANDS.has(head)) {
    const target = tokens.slice(index + 1).find(arg => !arg.startsWith("-"));
    if (target) dir = isAbsolute(target) ? target : resolve(dir, target);
    continue;
  }
  if (head !== "git" && head !== "git.exe") continue;

  // git genel seçenekleri: -C <yol>, -c <ayar>, --git-dir=…, --no-pager …
  let gitDir = dir;
  let i = index + 1;
  while (i < tokens.length && tokens[i].startsWith("-")) {
    if (tokens[i] === "-C" && tokens[i + 1]) {
      gitDir = isAbsolute(tokens[i + 1]) ? tokens[i + 1] : resolve(gitDir, tokens[i + 1]);
      i += 2;
    } else if (tokens[i] === "-c") {
      i += 2;
    } else {
      i += 1;
    }
  }
  const subcommand = tokens[i];
  const args = tokens.slice(i + 1);
  if (subcommand === "commit") checkCommit(args, gitDir);
  if (subcommand === "push") checkPush(args, gitDir);
}
