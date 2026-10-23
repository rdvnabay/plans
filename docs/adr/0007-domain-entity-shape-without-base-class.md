# ADR 0007: Domain entity'lerinde taban sınıf kullanılmaması ve ortak entity şekli

- Durum: Yerini aldı: 0009
- Tarih: 2026-10-21

## Bağlam

- Backend standardı aggregate davranışını tanımlıyor (DDD-01…10, DATA-04, DATA-08, SOL-06), ama entity'lerin ortak şeklini ve taban tip kullanılıp kullanılmayacağını tanımlamıyor.
- Kodda `Entity`, `BaseEntity`, `AggregateRoot`, `IAggregateRoot`, `IAuditable` veya `ValueObject` gibi bir taban tip yok; Domain'deki tek kalıtım `DomainRuleViolationException`. Hangi entity'nin aggregate root olduğu yalnız repository'sinden anlaşılıyor.
- 31 entity sınıfında ortak alanlar tutarsız: kullanıcı verisinde `Guid`, seed edilen katalogda `string` Id; `UserId` her yerde `string`, katalogdaki kişisel konu `OwnerUserId` ile işaretli; `CreatedAt`/`UpdatedAt` kimi entity'de var, kimisinde yok; concurrency token yalnız `DailyTimelineDay.Version`'da; 15 sınıf `sealed`, 16'sı değil.
- Taban sınıfın yaygın gerekçeleri bu kod tabanında yok: generic `IRepository<T>` yasak (DDD-06), domain event yok (DDD-05), Id türleri karışık, audit alanlarını dolduran interceptor yok (DATA-08 henüz uygulanmadı, #107).

## Karar

1. Domain'de taban entity tipi yoktur: entity'ler `Entity`, `BaseEntity`, `AggregateRoot` veya `ValueObject` gibi bir sınıftan türemez, aggregate root işaretleyici arayüzle belirtilmez. Value object `record`'dur.
2. Aggregate root, modülün `Abstractions/` portuyla doğrudan yüklenip kaydedilen entity'dir; aggregate içi entity yalnız root'u üzerinden yüklenir ve değişir.
3. Entity şekli ve ortak alanlar [backend.md](../standards/backend.md) §4'e DDD-11, DDD-12 ve DDD-13 olarak yazılır: `sealed`, `private set`/`init`, private parametresiz ctor, id ve zamanı dışarıdan alan `Create(...)`; kullanıcı verisinde `Guid Id`, katalogda kararlı `string` anahtar; kullanıcıya ait root'ta `string UserId`; UTC `CreatedAt`/`UpdatedAt` adları; `expectedVersion` alan kaynakta `int Version`.
4. Ortak davranış için arayüz yalnız onu kullanan altyapıyla birlikte eklenir: audit interceptor'ı (#107) yazılırsa dar bir `IAuditable`. Domain event gerekirse (DDD-05) olayların aggregate'te nasıl toplanacağı o zaman ayrı bir ADR ile belirlenir.
5. Mevcut entity'ler toplu düzeltilmez; dokunuldukça uyarlanır (ADR 0002, #113).

## Alternatifler

- **`Entity<TId>` ve `AggregateRoot<TId>` taban sınıfları:** reddedildi. Generic repository yasak olduğu için asıl getirisi yok; Id türleri karışık; kalıtım SOL-06'ya ters düşer; ortak alan setini her entity'ye dayatır, oysa katalog ve aggregate içi entity'ler `UserId` veya audit alanı taşımaz.
- **Yalnız `IAggregateRoot` işaretleyici arayüzü:** reddedildi. Arayüzü kullanan bir kod yok (SOL-06'nın "gerçek sözleşme" şartı); kuralı denetleyecek yeni mimari testi yazılmıyor ([process.md](../process.md) §6); root tanımı repository portundan zaten çıkıyor.
- **Hiçbir şey yazmamak:** reddedildi. Yeni entity'ler bugünkü tutarsızlığı çoğaltır, inceleme ajanının ölçeceği bir kural olmaz.

## Sonuçlar

- (+) Yeni entity'lerin şekli ve inceleme ölçütü tek yerde; kalıtım ve generic altyapı yok.
- (+) Ortak tip ihtiyacı doğarsa (audit, domain event) somut kullanıcısıyla birlikte, dar bir arayüz olarak gelir.
- (−) Ortak alanlar (Id, UserId, zaman alanları) her entity'de ayrı yazılır.
- (−) Mevcut sapmalar dokunulana kadar kalır: #113 (anemik entity'ler, `sealed`, DDD-09), #108 (concurrency token, alan uzunlukları), #107 (audit interceptor'ı).
