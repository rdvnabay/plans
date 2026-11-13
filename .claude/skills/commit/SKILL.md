---
name: commit
description: Bu repoda her git commit'inden önce uygulanır — değişikliği böler, türü ve scope'u seçer, alanın kalite kapısını çalıştırır, staged diff'i inceleme ajanına verir ve mesajı yazar. "commit at", "commitle", "değişiklikleri kaydet" isteklerinde ve bir iş parçası bitince commit atmadan önce kullan.
---

# Commit

Kurallar `docs/standards/git.md`'dedir; bu skill onları sırayla uygular.

## 0. Ön kontrol

- `git branch --show-current`: `main` veya `master` ise dur; güncel main'den worktree ve dal aç (GIT-11). `guard-git` hook'u main'e commit'i zaten engeller.
- `git status --short`: yalnız bu işin dosyaları stage'lenir. Aynı checkout'ta başka değişiklik varsa commit'i yollarla sınırla: `git commit -- <yollar>`.

## 1. Böl

Değişikliği tek mantıksal birime, tek uygulamaya (api, mobile veya tek paket) ve tek modüle indir. Refactor ile davranış değişikliği, biçim ve rename ayrı commit'tir (TYP-01, GIT-02, GIT-03, MOD-07). Taşıma `git mv` ile ve içerik değişikliğinden ayrı yapılır.

## 2. Tür

Karar ağacı (git.md §2) ve tek soru: gözlemlenebilir davranış değişti mi? Kullanıcıya görünen UI veya metin değişimi `feat`/`fix`'tir, `style` değildir. Tür veya scope'tan emin değilsen kullanıcıya tek soru sor.

## 3. Scope

Değişen yoldan türet (git.md §3): `apps/api/Modules/<Modül>/<Modül>.*` için `api/<modül>`; Host, BuildingBlocks ve geçişteki eski API projeleri için `api`. Diğer scope'lar `mobile/<modül>`, `mobile`, `shared`, `ui-tokens`, `api-client`, `typescript-config`, `deps`, `ci`, `repo`'dur. Modül adı kebab-case'tir (`RecurringPlans` → `recurring-plans`). commitlint'in `scope-matches-paths` kuralı uyuşmazlığı ve birden çok uygulamaya dokunan commit'i reddeder.

## 4. Kalite kapısı (yeşil olmadan commit yok, GIT-01)

| Alan | Komut |
|---|---|
| api | `apps/api` içinde `dotnet build PersonalHub.slnx -c Release` (yeni uyarı yok), `dotnet format whitespace PersonalHub.slnx --verify-no-changes`, `dotnet format style PersonalHub.slnx --verify-no-changes` |
| mobile | `pnpm --filter @personalhub/mobile type-check` (worktree önbelleği `pretype-check` ile otomatik tohumlanır; staged dosyaların ESLint `--fix` ve Prettier kontrolü `git commit` sırasında `pre-commit` hook'unda çalışır — ayrıca tüm repoda `lint` çalıştırılmaz) |
| packages | `pnpm --filter <paket> type-check`; `typescript-config` için `pnpm --filter "...^@personalhub/typescript-config" type-check` |
| docs, repo ayarı | `pnpm format:check` (Markdown hariç) |

Testler yerelde çalıştırılmaz ve yeni test yazılmaz (`docs/process.md` §6).

## 5. İnceleme

Staged diff'i alanın ajanına ver ve sonucu bekle:

- api → `backend-reviewer`
- mobile ve packages → `mobile-reviewer`
- docs ve repo ayarı → ajan gerekmez; diff'i kendin baştan sona oku.

K ve Y bulgular commit'ten önce düzeltilir ya da kullanıcıya sorulup açıkça kabul edilir. Diff dışında kalan eski sorunlar issue olur (`sprint` skill'i).

## 6. Mesaj

- Header `type(scope): subject`: İngilizce, emir kipi, küçük harf, noktasız, hedef 72 karakter.
- Body nedeni anlatır: `fix` için kök neden ve doğrulama, `refactor` için davranışın değişmediği.
- Footer: `Refs: #n` (issue), `Rule: <ID>` (standart bulgusu), kırıcı değişiklikte header'da `!` ve `BREAKING CHANGE:`. Son satır, oturumun attribution talimatındaki `Co-Authored-By` satırıdır.
- Mesajı `-m` parçalarıyla veya `git commit -F -` ile ver. Gövdede satır ortasında `#123` yazma; issue numaraları footer'daki `Refs:` satırına gider (commitlint aksi halde gövdeyi footer sanar).

## 7. Doğrula

- `pre-commit` (lint-staged: Prettier; mobilde önce ESLint `--fix`) ve `commit-msg` (commitlint) hook'ları çalışır; `--no-verify` kullanılmaz.
- Hook reddederse nedeni düzelt (mesaj, bölme veya biçim) ve yeniden dene.
- Sonra `git log --oneline -1` ve `git status --short` ile kontrol et.
