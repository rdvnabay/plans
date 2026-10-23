# ADR 0009: Modül başına katman projeleri ve Contracts sınırı

- Durum: Kabul edildi
- Tarih: 2026-10-23

## Bağlam

Güncel `main` (553a2dc) tek `PersonalHub.Api`, `Application`, `Domain` ve `Infrastructure` proje setinde 17 iş modülünü barındırıyor. Katman bağımlılığı için ArchUnitNET testi var; modüller arası derleme zamanı sınırı ise yalnız klasör kuralları ve inceleme ile korunuyor. `backend.md` ile `backend-modules.md` mevcut dört projeli düzeni ve doğrudan handler enjeksiyonunu kalıcı kural olarak tanımlıyor. Bu karar ADR 0002'nin proje sınırıyla ilgili bölümünü ve ADR 0008'in dispatcher/decorator alternatifindeki “mediator yok” gerekçesini değiştirir; ADR 0008'in unit of work ve transaction sınırı aynen kalır.

Hedef, her modülün kendi iç uygulaması olması ve başka modüllere yalnız kararlı sözleşmelerini açmasıdır. Bu, klasör taşıması değildir: proje referanslarını, görünürlükleri, composition root'u, veri sahipliğini ve test yapısını kapsayan aşamalı bir mimari geçiştir. Mevcut API davranışı ve kullanıcı verisi geçiş boyunca korunmalıdır.

## Karar

1. Sistem tek deploy edilen modüler monolit olarak kalır; modül başına servis veya ayrı deploy oluşturulmaz. `apps/api` içindeki `PersonalHub.Api` host/composition root olur.
2. Her iş modülü ayrı katman projelerine ayrılır: `<Module>.Domain`, `<Module>.Application`, `<Module>.Infrastructure`, `<Module>.Api` ve `<Module>.Contracts`. Paylaşılan teknik yapı `BuildingBlocks.Domain`, `BuildingBlocks.Application`, `BuildingBlocks.Infrastructure` ve `BuildingBlocks.Web` altında tutulur; bu projelerde ürün veya modül iş kuralı bulunmaz.
3. İzinli proje bağımlılıkları:
   - `BuildingBlocks.Domain` framework'süzdür; `BuildingBlocks.Infrastructure` yalnız `BuildingBlocks.Application`, `BuildingBlocks.Domain` ve kendi teknik framework bağımlılıklarını kullanır; `BuildingBlocks.Web` yalnız host/API yardımcılarını sağlar.
   - `<Module>.Domain` → `BuildingBlocks.Domain`.
   - `<Module>.Application` → kendi Domain'i, `BuildingBlocks.Application` ve gerektiğinde diğer modüllerin yalnız `Contracts` projeleri.
   - `<Module>.Infrastructure` → kendi Application/Domain/Contracts'ı ve `BuildingBlocks.Infrastructure`.
   - `<Module>.Api` → kendi Application/Contracts projeleri ve `BuildingBlocks.Web`; dış modüllerin iç katmanlarına referans vermez.
   - `<Module>.Contracts` → BCL ve kararlı, framework'ten bağımsız sözleşme tipleri; EF Core, Domain entity, repository veya handler referansı vermez.
   - Host, modül başına yalnız `.Api` ve `.Infrastructure` composition giriş noktalarına, ayrıca `BuildingBlocks.Web`'e referans verir; doğrudan handler, entity, repository veya DbContext kullanmaz.
4. Modül içi tipler varsayılan `internal` olur. Host'a açık modül kayıt/endpoint giriş noktaları ve diğer modüllere açık sözleşmeler `public` olur. Gerekli modül içi API–Application erişimi yalnız aynı modülün friend assembly tanımıyla açılır; bu erişim başka modüle verilmez.
5. Application use case'leri dikey dilimlerde command/query ve handler olarak kalır. MediatR eklenmez; `BuildingBlocks.Application` içinde `ICommand`, `IQuery<TResult>`, `ICommandHandler<TCommand>`, `IQueryHandler<TQuery,TResult>`, küçük tip güvenli dispatcher ve framework'ten bağımsız `Result`/`Error` tipleri kullanılır. Kayıtlar açık ve modül başına yapılır; reflection ile assembly taraması yapılmaz. Validation/logging gibi pipeline behavior'ları yalnız çapraz kesen gerçek ihtiyaçta eklenir. Handler'ın iş birimi sınırı ADR 0008'deki gibi kalır.
6. Domain yapı taşları `Entity<TId>`, `AggregateRoot<TId>`, record tabanlı `ValueObject` ve `IDomainEvent` olarak `BuildingBlocks.Domain` içinde tanımlanır. Kimlik türü `Guid` veya kararlı katalog anahtarı için `string` olabilir. Ortak base tipler audit, kullanıcı sahipliği veya zaman alanlarını bütün entity'lere dayatmaz. Somut modül invariant'ları BuildingBlocks'a taşınmaz. Bu karar ADR 0007'nin yerini alır.
7. Her modül kendi DbContext'ine, migration setine ve veritabanı şemasına sahip olur. Modüller arası foreign key, EF navigasyonu, DbContext/repository erişimi ve cross-module join yoktur; diğer modüllerin kimliği sözleşmelerde ID olarak taşınır. Identity kendi platform sınırında kalır.
8. Senkron modüller arası iletişim tüketici modülün referans verdiği sağlayıcı `Contracts` arayüzü üzerinden yapılır. Asenkron entegrasyon olayı gerektiğinde olay yayımlayan modül kendi DbContext transaction'ına bağlı outbox kullanır; tüketici idempotent olur. Mevcut senkron akışlar sırf mimari görünüm için event'e çevrilmez.
9. HTTP request/response modelleri varsayılan olarak modülün `.Api` sınırında kalır; başka modülün tüketmesi gereken tipler `.Contracts` içindedir. Domain entity'leri API yanıtı olmaz.
10. Architecture testleri ayrı `PersonalHub.Architecture.Tests` projesine taşınır ve mevcut ArchUnitNET paketi kullanılır. Kurallar katman/proje referans allowlist'ini, Contracts dışı modül bağımlılığını, Domain'in EF/ASP.NET bağımlılığını, public tip allowlist'ini ve host'un composition-only kullanımını denetler. Modül unit ve integration testleri aşamalı olarak modül projelerine ayrılır. Bu ADR CI/CD workflow eklemez veya yeniden etkinleştirmez; maliyet politikası değişmedikçe workflow kapalı kalır.
11. Geçiş aşamaları ayrı issue ve PR'larla yürütülür:
    1. **Koruma tabanı:** tüm 17 modülün proje/referans, veri, API ve test envanterini çıkar; architecture test kurallarını ve geçiş kontrol listesini hazırla.
    2. **BuildingBlocks ve modül iskeleti:** yalnız teknik ortak tipleri ve dispatcher'ı çıkar; yeni paket eklemeden mevcut merkezi paket yönetimini kullan.
    3. **Pilot – Budget:** modülün beş projesini çıkar; dış API'yi, DI'yi, route'ları ve mevcut tablo eşlemelerini koru. Schema taşıması bu pilottan ayrı karar kapısıdır.
    4. **Bağımlılık omurgası:** Activity/StudySessions sözleşmesini netleştir; Goals→Sports ile DailyTimeline↔RecurringPlans bağımlılıklarını tek yönlü, Contracts tabanlı hale getir. Bu işler tamamlanmadan bağlı modülleri ayrı projelere ayırma.
    5. **Modül çıkarımı:** kalan modülleri bağımlılık grafiğinin topolojik sırasıyla, her modül için ayrı issue/PR ve derleme kapısıyla ayır. `UserModules`, `UserPreferences` ve Identity'nin platform sınırı ayrıca doğrulanır.
    6. **Veri sahipliği:** modül DbContext ve schema geçişlerini birer birer, geriye uyumlu expand-contract migration'larıyla yap. Her migration/snapshot önceden açık kullanıcı onayı alır; veri kaybı olmadan geri dönüş ve üretim dağıtım adımları belgelenir.
    7. **Kapanış:** host yalnız modül giriş noktalarını kullanır; eski dört katmanlı toplu projeler ve geçici referanslar kaldırılır; architecture testleri son yapıyı doğrular ve standartlar güncel tutulur.
12. Geçişte route, JSON alanları, durum kodları ve mevcut veriler korunur. Her adımda önce uyumlu kod/proje refactor'ı, şema değişikliği gerekiyorsa ayrı migration issue'su yapılır. API sözleşmesi, migration, snapshot veya yeni bağımlılık için mevcut onay kuralları devam eder.

## Alternatifler

- **Tek proje içinde modül klasörleri:** daha az proje üretir fakat modüller arası katman referansını derleyiciyle engellemez; Architecture testlerine bağımlı kalır. Hedefteki derleme zamanı modül sınırı için reddedildi.
- **Modül başına tek proje:** dış modülün `internal` tiplere erişimini keser; fakat Domain/Application/Infrastructure katmanlarının birbirine erişimini derleyiciyle sınırlamaz. İstenen katman sınırları için reddedildi.
- **Bir seferde büyük taşıma:** çok sayıda proje, migration ve namespace değişikliğini tek dağıtım/incelemede birleştirir; geri alma ve hata yalıtımı zayıftır. Reddedildi.
- **MediatR:** ücret/lisans riski ve mevcut yalın CQRS-lite ihtiyacı nedeniyle kullanılmayacak; küçük dispatcher uygulama içinde tutulacak.
- **Tüm modüller arası iletişimi asenkron yapmak:** akışları ve hata semantiğini gereksiz yere değiştirir; yalnız iş ihtiyacı bulunan entegrasyonlar event/outbox kullanır.

## Sonuçlar

- (+) Proje referansları modülün iç katmanlarına erişimi derleme zamanında keser; Contracts dar, gözden geçirilebilir entegrasyon yüzeyi olur.
- (+) Var olan modüler monolit ve deploy modeli korunurken bağımsız modül sahipliği artar.
- (+) ArchUnitNET mevcut bağımlılık olarak kullanılır; yeni test paketi maliyeti doğmaz.
- (−) Yaklaşık 17 modül için çok sayıda proje/solution kaydı ve açık DI yapılandırması yönetilir; build ve geliştirme karmaşıklığı artar.
- (−) Ayrı schema ve DbContext'ler için kapsamlı migration, snapshot ve veri doğrulama işi gerekir.
- (−) Güncel maliyet kısıtı nedeniyle otomatik CI kapısı yoktur; dış modül erişimini öncelikle proje referansları ve `internal` görünürlük, kalan yapısal kuralları çalıştırılabilir architecture testleri korur.
- Açık işler ve ayrıntılı bağımlılık sırası: [#288](https://github.com/rdvnabay/plans/issues/288). Bu ADR planlama kararını kaydeder; uygulama issue'ları ayrı açılmadan kod geçişi başlamaz.
