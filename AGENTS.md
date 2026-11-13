<!-- BEGIN:turborepo-agent-rules -->

# This is NOT the Turborepo you know

Turborepo configuration, task behavior, and CLI commands can vary between installed versions and may differ from your training data. Resolve the `turbo` package from this file's directory or relevant workspace; in monorepos, it may not be visible from the repository root. For example, run `node -p "require.resolve('turbo/package.json')"` from a workspace that depends on `turbo`.

Read `docs/README.md` inside that installed package first, then read the relevant pages from its `docs/` directory before changing Turborepo configuration or commands. Heed deprecation notices. These bundled docs match the installed package version and are available without network access.

This block is written and re-added by `turbo` before repository-scoped commands when an AI agent is detected. In the Turborepo source repository, its template is defined in `crates/turborepo-cli/src/cli/agent_guidance.rs`. Removing the managed block while updates are enabled means a later qualifying invocation will add it again. Set `"agentGuidance": false` in the root `turbo.json` or `turbo.jsonc` to opt out; this does not remove an existing block. Keep the block committed with your work to avoid an uncommitted change on the next agent invocation.
<!-- END:turborepo-agent-rules -->

# PersonalHub (İvme)

Mobil öncelikli kişisel gelişim ve planlama uygulaması: tek istemci Expo (`apps/mobile`, önce Android), .NET 10 API (`apps/api`), paylaşılan TypeScript paketleri (`packages/*`). Kullanıcıyla ve dokümanlarda Türkçe; kod, tanımlayıcı ve commit mesajı İngilizce.

## Nerede ne var

- `docs/README.md`: her konunun tek kaynağı. Kurallar `docs/standards/`, süreç `docs/process.md`, kararlar `docs/adr/`.
- İş takibi GitHub Projects'tedir: https://github.com/users/rdvnabay/projects/9 (sprint, backlog, yol haritası). Dokümanda sprint, plan veya denetim raporu tutulmaz; bulgu issue olur.
- Alan kuralları ilgili dosyaya dokunulunca `.claude/rules/` ile yüklenir (backend, api-http, mobile, ui, packages, docs).

## Komutlar (repo kökünden)

- Kurulum: `pnpm install --frozen-lockfile` (yalnız ana depoda ve bağımlılık değiştiğinde) · Yeni worktree hazırlığı: `node scripts/init-worktree.mjs` (`pnpm worktree:init`, ~150 ms; worktree'de `pnpm install` çalıştırılmaz)
- Mobil: `pnpm --filter @personalhub/mobile type-check` · `lint` · `start` (commit öncesi `type-check` yeterlidir; staged dosyaların ESLint `--fix` + Prettier kontrolü `pre-commit` hook'unda çalışır)
- Paket: `pnpm --filter <paket> type-check`
- API (`apps/api` içinde): `dotnet build PersonalHub.slnx -c Release` · `dotnet format whitespace PersonalHub.slnx --verify-no-changes` · `dotnet format style PersonalHub.slnx --verify-no-changes`
- Testler yerelde veya otomatik iş akışlarında çalıştırılmaz; mevcut test projeleri korunur.

## İş akışı

1. Her iş bir GitHub issue'sudur; yoksa önce `sprint` skill'iyle açılır.
2. İşe başlamadan güncel main'den ayrı worktree ve `<type>/<app>-<modül>-<kısa-ad>` dalı açılır; main'e commit atılmaz.
3. Yapısal veya çok dosyalı işte önce bulgu ve öneri raporu sunulur, onaydan sonra uygulanır. Kullanıcının bilmediği teknik ayrıntıda gerekçeli karar verilir ve raporda belirtilir; politika kararı kullanıcıya sorulur.
4. Commit'ten önce `commit` skill'i uygulanır: böl, tür, scope, kalite kapısı, inceleme ajanı, mesaj.
5. PR `pr` skill'iyle açılır: Türkçe açıklama, `Closes #n`. Birleştirmeyi kullanıcı merge commit ile yapar.
6. İş sırasında fark edilen ayrı iş, kapsam büyütülmeden `sprint` skill'iyle issue olarak açılır.

## Kesin sınırlar

- Mevcut API sözleşmesinde kırıcı değişiklik (`docs/standards/git.md` BRK-02), DB şeması, migration veya EF snapshot, yeni bağımlılık ve politika değişikliği açık onay ister. Geriye uyumlu API eklemesi onay gerektirmez.
- Yeni test yazılmaz; mevcut testler silinmez.
- Ücretli veya ticari lisanslı paket eklenmez.
- `.env` ve sır içeren dosyalar okunmaz, yazılmaz, commit edilmez; sır, token ve kişisel veri loglanmaz.
- Hook'lar atlanmaz (`--no-verify` yok); force push yalnız kendi dalına `--force-with-lease`.
- Eski kod yalnız dokunulunca veya somut hata için düzeltilir; klasör görünümü için toplu taşıma yapılmaz.

## Claude Code düzeni

| Ne | Nerede |
|---|---|
| Alan kuralları | `.claude/rules/`: standartları ilgili dosyaya dokunulunca yükler |
| Akışlar (skill) | `commit`, `pr`, `sprint`, `adr`, `api-endpoint`, `mobile-screen`, `ef-migration` |
| İnceleme ve tasarım ajanları | `backend-reviewer`, `mobile-reviewer`, `ux-designer` |
| Hook'lar | Oturum sonu: api derlemesi ve TypeScript tip kontrolü. Git komutlarında: main'e commit, `--no-verify`, force push ve main'e push engeli |
| İzinler | `.claude/settings.json`: `.env` dosyaları okunmaz |
