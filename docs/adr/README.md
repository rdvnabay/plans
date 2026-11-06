# Mimari karar kayıtları (ADR)

Mimariyi, yığını, süreci veya bir standardı kalıcı olarak değiştiren her karar burada numaralı bir dosyadır. ADR değiştirilmez; yerini alan yeni bir ADR yazılır ve eskisinin durumu "Yerini aldı" olur. Yazım kuralı: [../process.md](../process.md) §8.

| No | Karar | Durum | Tarih |
|---|---|---|---|
| [0001](0001-frontend-standards-adoption.md) | Frontend standartlarının kademeli uygulanması | Yerini aldı: 0004 | 2026-10-15 |
| [0002](0002-backend-engineering-standards.md) | Backend mühendislik standartlarının kademeli uygulanması | Kabul edildi; kısmen değiştirildi: 0009 | 2026-10-15 |
| [0003](0003-mobile-stack-and-closed-beta.md) | Mobil teknoloji yığını ve kapalı beta dağıtımı | Kabul edildi; kısmen değiştirildi: 0006 | 2026-10-16 |
| [0004](0004-remove-web-client-mobile-first.md) | Web istemcisinin kaldırılması ve mobil öncelikli ürün | Kabul edildi | 2026-10-19 |
| [0005](0005-monorepo-layout.md) | Monorepo düzeni: `apps/` + `packages/`, kökte yalnız repo araçları | Kabul edildi | 2026-10-20 |
| [0006](0006-decision-consolidation.md) | Kuralların tek kaynağa indirilmesi, GitHub Projects ve Claude Code düzeni | Kabul edildi | 2026-10-20 |
| [0007](0007-domain-entity-shape-without-base-class.md) | Domain entity'lerinde taban sınıf kullanılmaması ve ortak entity şekli | Yerini aldı: 0009 | 2026-10-21 |
| [0008](0008-unit-of-work-and-transaction-boundary.md) | Unit of work ve transaction sınırı | Kabul edildi; kısmen değiştirildi: 0009, 0013 | 2026-10-21 |
| [0013](0013-aggregate-consistency-and-transaction-boundaries.md) | Aggregate consistency ve modüller arası transaction sınırı | Önerildi | 2026-11-05 |
| [0009](0009-module-project-boundaries.md) | Modül başına katman projeleri ve Contracts sınırı | Kabul edildi | 2026-10-23 |
| [0010](0010-auth-module-extraction.md) | Auth modülünün katman projelerine taşınması ve Identity platform sınırı | Kabul edildi; kısmen değiştirildi: 0011 | 2026-10-28 |
| [0011](0011-use-case-contract-and-validation.md) | Use case sözleşmesi, doğrulama hattı ve okuma projeksiyonu | Önerildi; hata kanalı kısmen değiştirildi: 0012 | 2026-10-30 |
| [0012](0012-use-case-error-channel-and-messages.md) | Use case hata kanalı ve kullanıcı metni kataloğu | Kabul edildi | 2026-11-03 |
| [0014](0014-host-module-bootstrap.md) | Host modül bootstrap sözleşmesi ve açık registry | Kabul edildi | 2026-11-06 |
| [0015](0015-entity-id-standard.md) | Entity kimlik standardı: Guid, tek üretim noktası ve modül içi tipli kimlik | Önerildi | 2026-11-06 |

## Şablon

```markdown
# ADR NNNN: <karar>

- Durum: Önerildi | Kabul edildi | Yerini aldı: NNNN
- Tarih: YYYY-MM-DD

## Bağlam
Hangi sorun, hangi kısıtlar, hangi kanıt.

## Karar
Ne yapılacak; maddeler halinde ve ölçülebilir.

## Alternatifler
Değerlendirilen seçenekler ve neden reddedildikleri.

## Sonuçlar
(+) kazanımlar, (−) maliyetler, açık kalan işler (issue bağlantısıyla).
```
