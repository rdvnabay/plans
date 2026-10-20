---
paths:
  - "packages/**"
---

# Paylaşılan paketler (`packages/*`)

Bu alanda değişiklik yapmadan önce aşağıdaki standartları oku ve uygula. Dosyalar en altta içe aktarılır; içerikleri bağlamda görünmüyorsa Read ile aç.

- `docs/standards/typescript.md`: ortak TypeScript kuralları ve paket sınırları (§5)

Paketler platformdan bağımsızdır. Commit öncesi `pnpm --filter <paket> type-check`; `typescript-config` değişince `pnpm --filter "...^@personalhub/typescript-config" type-check`. Staged diff `mobile-reviewer` ajanına verilir.

@../../docs/standards/typescript.md
