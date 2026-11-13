---
paths:
  - "apps/mobile/**"
---

# Mobil (`apps/mobile`)

Bu alanda değişiklik yapmadan önce aşağıdaki standartları oku ve uygula. Dosyalar en altta içe aktarılır; içerikleri bağlamda görünmüyorsa Read ile aç.

- `docs/standards/typescript.md`: isimlendirme, tip güvenliği, dosya düzeni
- `docs/standards/mobile.md`: yığın, klasör yapısı, MOB kuralları, kalite kapısı
- `docs/standards/security.md`: MSEC kuralları
- Ekran, bileşen veya kullanıcıya görünen metin değişikliğinde `docs/standards/ui-ux.md` (`.claude/rules/ui.md`)

Yeni ekran veya alan ekranı: `mobile-screen` skill'i. M veya L boyutlu yeni akış: önce `ux-designer` ajanıyla tasarım notu, onaydan sonra kod.

Commit öncesi: `pnpm --filter @personalhub/mobile type-check` (staged dosyalarda ESLint `--fix` ve Prettier `pre-commit` hook'unda otomatik çalışır; yeni worktree'de `pnpm install` yerine `node scripts/init-worktree.mjs` kullanılır); staged diff `mobile-reviewer` ajanına (`commit` skill'i).

@../../docs/standards/typescript.md
@../../docs/standards/mobile.md
@../../docs/standards/security.md
