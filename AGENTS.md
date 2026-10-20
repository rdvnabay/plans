<!-- BEGIN:turborepo-agent-rules -->

# This is NOT the Turborepo you know

Turborepo configuration, task behavior, and CLI commands can vary between installed versions and may differ from your training data. Resolve the `turbo` package from this file's directory or relevant workspace; in monorepos, it may not be visible from the repository root. For example, run `node -p "require.resolve('turbo/package.json')"` from a workspace that depends on `turbo`.

Read `docs/README.md` inside that installed package first, then read the relevant pages from its `docs/` directory before changing Turborepo configuration or commands. Heed deprecation notices. These bundled docs match the installed package version and are available without network access.

This block is written and re-added by `turbo` before repository-scoped commands when an AI agent is detected. In the Turborepo source repository, its template is defined in `crates/turborepo-cli/src/cli/agent_guidance.rs`. Removing the managed block while updates are enabled means a later qualifying invocation will add it again. Set `"agentGuidance": false` in the root `turbo.json` or `turbo.jsonc` to opt out; this does not remove an existing block. Keep the block committed with your work to avoid an uncommitted change on the next agent invocation.
<!-- END:turborepo-agent-rules -->

# Commit öncesi kurallar

Commit atmadan önce aşağıdaki adımlar sırayla uygulanır. Kural setleri:

- Commit ve modül kuralları: `docs/standards/git.md` (CMT, TYP, SCP, MOD, BRK, GIT); süreç ve politikalar: `docs/process.md`
- Backend kod kalitesi: `docs/standards/backend.md` (ARC, DDD, DATA, SOL, SPG, REL, PERF, QLT), `docs/standards/api-http.md` (API), `docs/standards/security.md` (SEC), `docs/standards/dependencies.md` (PKG); klasör/namespace yerleşimi: `docs/standards/backend-modules.md` (YER)
- Mobil kod kalitesi: `docs/standards/mobile.md`, `docs/standards/ui-ux.md`, `docs/standards/typescript.md`
- `packages/*`: `docs/standards/typescript.md`; ürün mobil önceliklidir, web istemcisi yoktur (`docs/adr/0004-remove-web-client-mobile-first.md`)

1. **Böl.** Değişikliği tek mantıksal birime, tek uygulamaya (api, mobile veya tek paket) ve tek modüle indir. Refactor ile davranış değişikliği, format ve rename ayrı commit'tir (TYP-01, GIT-02, GIT-03, MOD-07).
2. **Türü seç.** Karar ağacı (Bölüm 2) ve tek soru: gözlemlenebilir davranış değişti mi? Kullanıcıya görünen UI/metin değişimi `feat`/`fix`'tir, `style` değildir.
3. **Scope'u yoldan türet.** Bu repoda:

   | Değişen yol | Scope |
   |---|---|
   | `apps/api/PersonalHub.Application/Modules/<Modül>/**` | `api/<modül>` (kebab-case, ör. `api/recurring-plans`) |
   | `apps/api/**` modül dışı (Domain, Infrastructure, Api, Tests) | `api` veya işin modülü `api/<modül>` |
   | `apps/mobile/src/features/<modül>/**` | `mobile/<modül>` |
   | `apps/mobile/**` modül dışı | `mobile` |
   | `packages/<paket>/**` | `shared`, `ui-tokens`, `api-client`, `typescript-config` |
   | `package.json`/lock, `apps/api/Directory.Packages.props` (bağımlılık) | `build(deps)` |
   | `.github/**` | `ci` |
   | Kök ayar ve script dosyaları | `chore(repo)` |

4. **Kalite kapısı (değişen uygulama için, yeşil olmadan commit yok — GIT-01).**
   - api (`apps/api` içinde; `global.json` SDK'yı orada sabitler): `dotnet build PersonalHub.slnx -c Release` (yeni uyarı eklenmeden; mevcut uyarılar baseline) ve `dotnet format whitespace|style PersonalHub.slnx --verify-no-changes`
   - packages: `pnpm --filter <paket> type-check` (yalnızca mobilde `lint` betiği var); betiksiz `typescript-config` değişince onu kullananlar denetlenir: `pnpm --filter "...^@personalhub/typescript-config" type-check`
   - mobile: `pnpm --filter @personalhub/mobile lint` ve `type-check`
   - Kullanıcı tercihi gereği yeni test yazılmaz ve testler yerelde çalıştırılmaz (`docs/process.md` §6); CI testleri çalıştırır.
5. **Kod kalitesi incelemesi.** Staged diff, ilgili kural setine göre ayrı bir inceleme ajanına kontrol ettirilir (api için `.claude/agents/backend-reviewer.md`). Bulgular `[KURAL-ID][önem] dosya:satır — sorun — öneri` biçiminde raporlanır. K ve Y bulgular commit'ten önce düzeltilir ya da kullanıcıya sorulup açıkça kabul edilir. Yalnızca diff'teki satırlar incelenir; mevcut koddaki eski sorunlar ayrı iş olarak not edilir.
6. **Mesajı yaz.** `type(scope): subject` — İngilizce, emir kipi, küçük harf, noktasız, hedef 72 karakter. Body nedeni anlatır (`fix` için kök neden ve doğrulama, `refactor` için davranışın değişmediği). Footer: `Refs: #n`, `Rule: SPG-02`, breaking change'de header'da `!` ve `BREAKING CHANGE:` birlikte (BRK-01, BRK-03).
7. **Doğrula.** `pre-commit` hook'u staged dosyalara lint-staged ile Prettier'ı (mobilde önce ESLint `--fix`) uygular; `commit-msg` hook'u commitlint'i çalıştırır (format, scope, scope–yol uyumu). Hook'lar `--no-verify` ile atlanmaz. CI, PR'daki commit mesajlarını yeniden lint eder ama scope–yol uyumunu yalnızca yerel hook denetler. Birden çok modüle dokunan çapraz iş (toplu rename, format) modülsüz scope alır (`api`, `mobile`). Emin olunmayan tür veya scope için kullanıcıya tek soru sorulur.
