# .NET 10 Backend Refactor Kural Seti

*DDD, SOLID, DRY, sürdürülebilirlik, güvenilirlik ve performans için inceleme ve refactor kuralları · Sürüm 1.0 · 18 Ekim 2026*

## 0. Kullanım ve refactor protokolü

Bu doküman bir inceleme kontrol listesi ve refactor protokolüdür. Her kuralın bir **ID**’si, **önemi** (K = kritik, Y = yüksek, O = orta) ve tespit → düzeltme tarifi vardır. Bir AI ajanına (Claude Code vb.) verilecekse repo köküne `CLAUDE.md` / `AGENTS.md` olarak konabilir.

**Protokol (sıra değişmez):**

1. **Envanter:** çözüm yapısı, proje referans grafiği, paket listesi (`dotnet list package --include-transitive`) ve test kapsamı çıkarılır.
2. **Rapor:** her bulgu `[KURAL-ID][önem] dosya:satır — sorun — önerilen düzeltme — risk` biçiminde, önem sırasına göre listelenir. Rapor onaylanmadan kod değişmez.
3. **Güvenlik ağı:** dokunulacak alanda test yoksa önce karakterizasyon/entegrasyon testi yazılır (TST-01).
4. **Küçük adımlar:** bir commit = bir refactor türü. Yapısal değişiklik ile davranış değişikliği aynı commit’te olmaz.
5. **Doğrulama:** build (uyarısız), testler, mimari testler ve format kontrolü yeşil olmadan sonraki adıma geçilmez.
6. **Dokunulmaz alanlar:** public API sözleşmesi (route, JSON şeması, durum kodları), veritabanı şeması ve event sözleşmeleri açık onay olmadan değişmez; gerekiyorsa sürümleme + migration ile yapılır.

**Öncelik sırası:** PKG ve SEC → REL ve DATA → ARC ve DDD → SOL, DRY, SPG → PERF → QLT.

## 1. Paket ve lisans yönetimi (PKG)

Ticari lisansa geçen veya geçme riski olan paketler tespit edilir, ücretsiz ve bakımı süren bir alternatifle değiştirilir. Lisans durumu sık değişir; aşağıdaki tablo 18 Ekim 2026 itibarıyla taranmıştır ve tam liste değildir. Her paket PKG-01 ile ayrıca doğrulanır.

| Paket | Durum | Ücretsiz alternatif |
|---|---|---|
| MediatR | Ticari lisansa geçti | Kendi handler/dispatcher’ınız (`ICommandHandler<,>` + DI), `Mediator` (source generator, MIT), Wolverine |
| AutoMapper | Ticari lisansa geçti; eski MIT sürümlerde güvenlik açığı bildirimi var | Elle mapping (extension method), Mapperly (source generator), Mapster |
| MassTransit | v9+ ticari; v8 güvenlik yamaları 2026 sonuna kadar | Wolverine, Rebus, doğrudan broker istemcisi + Outbox |
| FluentAssertions | v8+ ticari kullanımda ücretli; v7 dondurulmuş | Shouldly, AwesomeAssertions, xUnit `Assert` |
| Polly | Open Source Maintenance Fee modeline geçiş duyuruldu; yürürlük ve kapsam doğrulanmalı | `Microsoft.Extensions.Http.Resilience` / `Microsoft.Extensions.Resilience` (ücret kapsamını doğrulayın) |
| Verify (snapshot test) | Maintenance Fee modeli | Elle golden-file karşılaştırması, Shouldly |
| Duende IdentityServer | Gelir eşiği üstünde ticari | OpenIddict, Keycloak, ASP.NET Core Identity + JWT |
| EPPlus 5+, iText, Aspose.*, IronPDF/IronXL, Syncfusion/Telerik/DevExpress, Hangfire Pro, ImageSharp, QuestPDF | Ticari veya çift lisans (AGPL, gelir eşiği vb.) | ClosedXML / MiniExcel / NPOI, PDFsharp, SkiaSharp, Hangfire çekirdek / Quartz.NET / `BackgroundService` |

Gelir eşiğine göre ücret doğup doğmadığı hukuki ve ticari bir karardır; ajan yalnızca raporlar, karar vermez.

| ID | Önem | Kural |
|---|---|---|
| PKG-01 | K | **Lisans envanteri.** Tüm doğrudan ve transitif paketler için lisans, sürüm ve kullanım yeri çıkarılır; ticari, çift lisanslı, AGPL ve ücret modeli olanlar raporlanır. |
| PKG-02 | Y | **Central Package Management.** `Directory.Packages.props` + `ManagePackageVersionsCentrally=true`; csproj dosyalarında sürüm numarası kalmaz. |
| PKG-03 | Y | **Tekrarlanabilir restore.** `RestorePackagesWithLockFile` + `packages.lock.json`; CI’da `--locked-mode`. |
| PKG-04 | K | **Zafiyet denetimi.** `NuGetAudit` açık, `NuGetAuditMode=all`; NU1901–NU1904 uyarıları hata sayılır. |
| PKG-05 | O | **Package Source Mapping.** `nuget.config` ile yalnızca bilinen feed’ler; typosquatting riski düşer. |
| PKG-06 | O | **Şişkinlik.** Kullanılmayan paketler kaldırılır; tek küçük işlev için büyük paket eklenmez; Newtonsoft.Json yerine `System.Text.Json`. |
| PKG-07 | Y | **Katman başına paket kısıtı.** Domain projesi yalnızca BCL’e bağlıdır; EF Core, ASP.NET Core, Serilog vb. Domain ve Application’da referans edilmez. |
| PKG-08 | Y | **CI kapısı.** `dotnet list package --vulnerable --include-transitive` ve `--deprecated` ile ücretsiz bir lisans tarama aracı (ör. `nuget-license`) birleşmeden önce çalışır; bulgu varsa build kırılır. |
| PKG-09 | O | **Yeni paket kriteri.** Eklemeden önce lisans, son sürüm tarihi, bakımcı sayısı ve framework’ün yerleşik çözümü kontrol edilir (HybridCache, `Microsoft.AspNetCore.OpenApi`, RateLimiter, Resilience, `TimeProvider` vb.). |
| PKG-10 | Y | **Ücretsiz sürümü pin’lemek geçici çözümdür.** Pin’lenen ticari paket için yama bitiş tarihi ve çıkış planı rapora yazılır. |

## 2. Mimari ve klasör yapısı (ARC)

> **PersonalHub notu:** Bu repoda klasör, dosya ve namespace yerleşimi için `docs/backend-module-standard.md` geçerlidir. Aşağıdaki modül başına proje şeması ve ARC-03'teki `Features/` örneği genel referanstır; bu repoya uygulanmaz. ARC-03'ün çöp kutusu klasör yasağı geçerlidir; standardın izin verdiği ortak yerler (`Domain/SharedKernel`, `Application/Abstractions` vb.) bu yasağın kapsamında değildir.

Hedef: modüler monolit, DDD katmanları ve içe doğru bağımlılık yönü. Önerilen yerleşim:

```
src/
  Host/                       tek composition root (API giriş noktası)
  BuildingBlocks/             SharedKernel, ortak soyutlamalar
  Modules/<Modül>/
    <Modül>.Domain/           entity, VO, domain event, repository arayüzü
    <Modül>.Application/      use case (Features/...), validator, port arayüzleri
    <Modül>.Infrastructure/   EF Core, dış servisler, outbox
    <Modül>.Api/              endpoint’ler (ince)
    <Modül>.Contracts/        modüller arası public DTO ve integration event
tests/
  <Modül>.UnitTests/  <Modül>.IntegrationTests/  Architecture.Tests/
Directory.Build.props · Directory.Packages.props · .editorconfig · global.json · *.slnx
```

| ID | Önem | Kural |
|---|---|---|
| ARC-01 | K | **Bağımlılık yönü.** Domain hiçbir şeye bağlı değil; Application → Domain; Infrastructure → Application + Domain; Api/Host → hepsi. Ters veya döngüsel referans yasak. Tespit: `ProjectReference` grafiği + mimari test. Düzeltme: arayüzü iç katmana taşı, implementasyonu dışarıda bırak. |
| ARC-02 | K | **Modül sınırı.** Bir modül başka modülün Domain, Infrastructure veya DbContext’ine erişmez; yalnızca `Contracts` projesi veya integration event kullanılır. Her modülün kendi DbContext’i/şeması vardır; modüller arası FK ve join yok, Id ile referans verilir. |
| ARC-03 | Y | **Feature (vertical slice) klasörleme.** Application içinde `Features/Orders/CreateOrder/{Command,Handler,Validator}`. `Services/`, `Managers/`, `Helpers/`, `Utils/`, `Common/` gibi çöp kutusu klasörleri yasak; içerikleri sahibi olan feature’a veya domain’e taşınır. |
| ARC-04 | O | **Bir dosya = bir üst düzey tip.** Namespace klasör yolunu, dosya adı tip adını izler; `.editorconfig` ile zorlanır. |
| ARC-05 | Y | **İnce endpoint/controller.** Yalnızca bind → doğrula → use case çağır → HTTP sonucuna çevir. İş kuralı, EF sorgusu ve transaction yönetimi içermez. |
| ARC-06 | Y | **Tek composition root.** Her modül `Add<Modül>Module(this IServiceCollection, IConfiguration)` ile kendi kaydını yapar; `Program.cs` yaklaşık 100 satırı geçmez. |
| ARC-07 | O | **Model ayrımı.** API DTO, Command/Query, Domain entity ve persistence modeli birbirine karışmaz; entity API’den dönmez. |
| ARC-08 | Y | **Mimari testler zorunlu.** NetArchTest.Rules veya ArchUnitNET (ikisi de ücretsiz) ile ARC-01/02/03 test olarak yazılır, CI’da koşar. |
| ARC-09 | O | **Çözüm hijyeni.** `.slnx` formatı, ortak ayarlar için `Directory.Build.props`, SDK sabitleme için `global.json`. |

## 3. Domain-Driven Design (DDD)

| ID | Önem | Kural |
|---|---|---|
| DDD-01 | K | **Anemik model.** Tespit: public setter’lı entity + tüm mantığın `*Service` sınıflarında olması. Düzeltme: davranışı entity/aggregate’e taşı, setter’ları `private`/`init` yap, durumu anlamlı metotlarla değiştir (`order.Confirm()`). |
| DDD-02 | K | **Invariant’lar aggregate içinde.** Nesne `Create(...)` factory’si veya ctor ile geçerli durumda doğar; geçersiz durum üretilemez. EF için private parametresiz ctor yeterlidir. |
| DDD-03 | Y | **Aggregate sınırı.** Bir işlemde tek aggregate değişir; diğerlerine yalnızca Id ile referans verilir; koleksiyonlar `IReadOnlyCollection` olarak açılır, ekleme/çıkarma metotla yapılır. |
| DDD-04 | Y | **Primitive obsession.** Tespit: `string email`, `decimal amount`, çıplak `Guid` her yerde. Düzeltme: `readonly record struct` / `record` value object’ler, strongly-typed Id (`OrderId`), para için `Money`. EF’de ComplexProperty veya value converter. |
| DDD-05 | Y | **Domain event + Outbox.** Yan etkiler aggregate içinde `Raise(...)` ile üretilir; modüller arası olaylar integration event olarak aynı transaction’da Outbox tablosuna yazılır, arka planda yayınlanır. Tüketiciler idempotent olur. |
| DDD-06 | Y | **Repository yalnızca aggregate root için.** Arayüz Domain/Application’da, implementasyon Infrastructure’dadır; `IQueryable` dışarı sızmaz; generic `IRepository<T>` ile sorgu yığılmaz. Okuma tarafı doğrudan projeksiyonla (CQRS-lite) yapılır. |
| DDD-07 | O | **Domain service ve Specification.** Tek aggregate’e sığmayan saf iş kuralı domain service’e; tekrar eden karmaşık filtre Specification’a taşınır. Altyapı bağımlılığı olmaz. |
| DDD-08 | O | **Ortak dil.** `Manager`, `Helper`, `Data`, `Info`, `Process` gibi anlamsız adlar iş dilindeki karşılıklarıyla yeniden adlandırılır. |
| DDD-09 | Y | **Domain’de saat, rastgelelik ve IO yok.** `DateTime.UtcNow` ve `Guid.NewGuid()` doğrudan çağrılmaz; `TimeProvider` ve Id üretimi dışarıdan verilir (`Guid.CreateVersion7()` tercih edilebilir). |
| DDD-10 | O | **Tipli iş hataları.** İş kuralı ihlali `DomainException` türevi veya `Result` ile ifade edilir; `Exception`/`ArgumentException` ile anlatılmaz. |

## 4. SOLID ve tasarım (SOL)

| ID | Önem | Tespit → düzeltme |
|---|---|---|
| SOL-01 (SRP) | Y | Sınıf 300 satırı aşıyor, ctor’da 5’ten fazla bağımlılık var veya adı `*Manager`/`*Service` olup 10+ public metot taşıyor → use case başına handler, sorumluluğa göre böl. |
| SOL-02 (OCP) | Y | Aynı tür/enum üzerinde birden çok yerde `switch`/`if-else` zinciri (ödeme türü, bildirim kanalı) → strategy + DI (keyed services). |
| SOL-03 (LSP) | O | Override’da `NotImplementedException`, ön koşul sıkılaştırma, `is`/`as` ile tip kontrolü → kalıtımı kompozisyonla değiştir. |
| SOL-04 (ISP) | O | 7+ üyeli arayüz, implementasyonda boş metotlar → rol arayüzlerine böl. |
| SOL-05 (DIP) | K | İç katmanda `new ConcreteService()`, static IO, `IServiceProvider.GetService` (service locator) → ctor injection + arayüz. |
| SOL-06 | O | Kalıtım derinliği 2’yi geçmez; sınıflar varsayılan `sealed`; her sınıf için ezbere `IFoo` üretilmez, arayüz yalnızca gerçek sözleşme veya ikinci implementasyon için açılır (YAGNI). |

## 5. DRY, spagetti kod ve karmaşıklık (DRY, SPG)

**Eşikler** (analyzer ile ölçülür, aşan her yer raporlanır):

| Metrik | Eşik |
|---|---|
| Metot uzunluğu | ≤ 30 satır |
| Cyclomatic / cognitive complexity | ≤ 10 / ≤ 15 |
| Parametre sayısı | ≤ 4 (fazlası parametre nesnesi/record) |
| İç içe blok derinliği | ≤ 3 |
| Sınıf / dosya uzunluğu | ≤ 300 / ≤ 400 satır |
| Ctor bağımlılığı | ≤ 5 |
| Tekrar | ≥ 6 satırlık benzer blok 3. kez görünüyorsa soyutla (rule of three) |

| ID | Önem | Kural |
|---|---|---|
| SPG-01 | Y | **Guard clause / early return.** Derin `if` piramitleri ve `else` zincirleri düzleştirilir. |
| SPG-02 | Y | **God class/handler.** Tek metotta doğrulama + iş kuralı + DB + HTTP + e-posta varsa katmanlara ve küçük metotlara ayır. `// 1. validate`, `// 2. save` gibi bölüm yorumları çıkarılacak metot işaretidir. |
| SPG-03 | Y | **Sihirli değerler.** Sayı, string, rol adı, durum kodu → `const`, `enum`, Options sınıfı veya domain tipi. |
| SPG-04 | O | **Boolean flag parametreleri** (`Save(x, true, false)`) → ayrı metotlar veya options record. |
| SPG-05 | Y | **Paylaşılan değişken durum.** Static mutable alan, singleton içinde thread-safe olmayan koleksiyon → DI ile `IMemoryCache`/`HybridCache`. |
| SPG-06 | O | **Ölü kod.** Kullanılmayan using, parametre, private metot; yorum satırına alınmış kod → sil (git hatırlar). |
| SPG-07 | Y | **Tekrarlanan çapraz kesen kod.** Aynı `try/catch`, loglama, yetki kontrolü, transaction açma blokları → middleware, endpoint filter, decorator veya `IExceptionHandler`. |
| DRY-01 | Y | **Tekrar tespiti.** Ücretsiz kopya bulucu (ör. jscpd, Sonar CPD) çalıştırılır; aynı doğrulama, map ve sorgu blokları tek yere alınır. |
| DRY-02 | O | **Yanlış DRY uyarısı.** Yalnızca şekli benzeyen ama farklı nedenle değişen iş kuralları birleştirilmez; soyutlama okunurluğu düşürüyorsa tekrar kalır. |
| DRY-03 | O | **Mapping tek yerde.** Entity ↔ DTO dönüşümü extension veya Mapperly ile merkezi yapılır; handler’lara kopyalanmaz, reflection tabanlı mapper kullanılmaz. |

## 6. API katmanı (API)

| ID | Önem | Kural |
|---|---|---|
| API-01 | Y | **Girdi doğrulama** endpoint sınırında yapılır (FluentValidation veya .NET 10’un yerleşik minimal API validation’ı; lisans PKG-08 ile doğrulanır). Domain invariant’ları ayrıdır (DDD-02). |
| API-02 | Y | **Hata yanıtı** RFC 9457 ProblemDetails; `IExceptionHandler` ile merkezi; stack trace ve iç mesaj dışarı sızmaz. |
| API-03 | Y | **Sürümleme ve OpenAPI.** `Microsoft.AspNetCore.OpenApi` (yerleşik) + istenirse Scalar arayüzü; breaking change yeni sürüm demektir. |
| API-04 | Y | **Sayfalama.** Liste uçları sayfalıdır (keyset/cursor tercih), azami sayfa boyutu sınırlıdır. |
| API-05 | O | **HTTP semantiği.** Doğru metot ve durum kodu (201 + Location, 204, 409, 422); POST için `Idempotency-Key` desteği değerlendirilir. |
| API-06 | Y | **Her I/O’lu endpoint ve handler `CancellationToken` alır** ve aşağı geçirir. |
| API-07 | Y | **DTO/record kullanımı.** Request/response entity değildir; mass-assignment yok; `required` ve nullability anlamlıdır. |
| API-08 | O | **Koruma katmanları.** Rate limiting, response compression, uygun yerde output caching, `/health/live` ve `/health/ready`. |

## 7. Veri erişimi, EF Core (DATA)

| ID | Önem | Kural |
|---|---|---|
| DATA-01 | K | **N+1.** Döngü içinde sorgu veya lazy loading → `Select` projeksiyonu veya kontrollü `Include`; lazy-loading proxy kapalı. |
| DATA-02 | Y | **Okuma sorguları** `AsNoTracking` + DTO projeksiyonu ile yapılır; `ToList()` sonrası bellekte `Where` yasak. |
| DATA-03 | Y | **Toplu işlem ve iş birimi.** Toplu güncelleme/silmede `ExecuteUpdateAsync`/`ExecuteDeleteAsync`; döngüde tek tek `SaveChanges` yok; bir iş birimi = bir `SaveChanges`/transaction. |
| DATA-04 | Y | **Eşzamanlılık.** Kritik aggregate’lerde concurrency token (rowversion); çakışma 409 olarak ele alınır. |
| DATA-05 | Y | **Konfigürasyon** `IEntityTypeConfiguration<T>` ile ayrı dosyalarda; domain veri ek açıklamalarıyla kirlenmez; indeksler gerçek sorgulara göre tanımlanır; string uzunluğu ve precision açıktır. |
| DATA-06 | K | **Ham SQL.** String birleştirme yok; `FromSql` interpolasyonu parametreleşir. |
| DATA-07 | Y | **Migration.** Versiyonlu ve geriye uyumlu (expand-contract); üretimde uygulama açılışında otomatik `Migrate()` yok, pipeline adımıdır. |
| DATA-08 | O | **Tekrarlanan filtreler** (soft-delete, tenant) global query filter ile tek yerde; audit alanları `SaveChangesInterceptor` + `TimeProvider` ile doldurulur. |
| DATA-09 | O | **DbContext** scoped’dır, thread’ler arasında paylaşılmaz; paralel iş için `IDbContextFactory`; `AddDbContextPool` değerlendirilir. |
| DATA-10 | O | Yoğun raporlama okumalarında Dapper (ücretsiz) tercih edilebilir; repository’den `IQueryable` dönülmez (DDD-06). |

## 8. Performans ve asenkron programlama (PERF)

| ID | Önem | Kural |
|---|---|---|
| PERF-01 | K | **Baştan sona async.** `.Result`, `.Wait()`, `.GetAwaiter().GetResult()`, `Task.Run` ile sahte async ve `async void` (event handler hariç) yasak. |
| PERF-02 | Y | **HttpClient.** `new HttpClient()` yok; `IHttpClientFactory`/typed client + timeout + resilience handler kullanılır. |
| PERF-03 | Y | **Önbellek.** Sık okunan, nadir değişen veri için `HybridCache` (stampede koruması); süre ve invalidation stratejisi tanımlıdır; elle `Dictionary` cache yok. |
| PERF-04 | O | **Loglama.** Sıcak yollarda `LoggerMessage` source generator; `logger.LogInformation($...)` gibi string interpolasyonu yok. |
| PERF-05 | O | **JSON.** `System.Text.Json` + source generation. |
| PERF-06 | O | **Ölçmeden optimize etme.** Önce BenchmarkDotNet, `dotnet-counters` veya profil; sonra sıcak yollarda allocation azaltılır (`Span`, `FrozenDictionary`, `SearchValues`, döngüde LINQ + `ToList()` zincirlerinden kaçınma). |
| PERF-07 | Y | **Akış.** Büyük yanıt ve dosyalar `IAsyncEnumerable` veya stream ile verilir; tamamı belleğe yüklenmez. |
| PERF-08 | O | **Paralellik.** Bağımsız I/O’lar `Task.WhenAll` ile; sınırsız paralellik yok (`Parallel.ForEachAsync` + `MaxDegreeOfParallelism`); kuyruk için `Channel<T>`. |
| PERF-09 | O | **Çalışma ortamı.** Container limitlerine uygun GC ayarı, bilinçli connection pool boyutu, ReadyToRun değerlendirmesi. |

## 9. Güvenilirlik ve hata yönetimi (REL)

| ID | Önem | Kural |
|---|---|---|
| REL-01 | Y | **Beklenen iş hataları `Result` ile.** Exception yalnızca istisnai durumda fırlatılır; kontrol akışı için exception kullanılmaz. |
| REL-02 | K | **Hata yutma yasak.** Boş `catch`, `catch (Exception)` ile sessizce geçme ve `throw ex;` (stack kaybı) bulunursa: logla ve `throw;` ile yeniden fırlat ya da anlamlı sonuca çevir. |
| REL-03 | Y | **Dış çağrılar.** Timeout, sınırlı retry (jitter), circuit breaker; retry edilen işlemler idempotent olmalıdır. |
| REL-04 | Y | **Dağıtık tutarlılık.** DB yaz + mesaj yayınla ikili yazması yerine Outbox/Inbox kullanılır. |
| REL-05 | Y | **BackgroundService.** `IServiceScopeFactory` ile scope açar, `stoppingToken`’ı dinler, istisnayı yakalayıp loglar (servis sessizce ölmez), graceful shutdown destekler. |
| REL-06 | O | **Sağlık ve açılış doğrulaması.** Health check (DB, kuyruk, dış bağımlılık), live/ready ayrımı, `ValidateOnStart`. |
| REL-07 | O | **Zaman.** `TimeProvider` kullanılır, `DateTime.Now` yok; tüm zamanlar UTC (`DateTimeOffset`). |
| REL-08 | Y | **Null güvenliği.** `<Nullable>enable</Nullable>`; gerekçesiz `!` (null-forgiving) kullanımı yok. |

## 10. Güvenlik (SEC)

| ID | Önem | Kural |
|---|---|---|
| SEC-01 | K | **Sırlar repoda yok.** Connection string, API key, JWT secret: geliştirmede user-secrets, üretimde Key Vault/secret store. Geçmişte commit edilmiş olanlar döndürülür (rotate). |
| SEC-02 | K | **Varsayılan kapalı yetkilendirme.** `FallbackPolicy` ile tüm endpoint’ler kimlik ister; `AllowAnonymous` istisnadır ve gerekçelidir. Kaynak bazlı yetki: kullanıcı yalnızca kendi kaydına erişir (IDOR kontrolü), policy-based authorization. |
| SEC-03 | K | **Enjeksiyon.** Parametreli sorgu (DATA-06); dosya yolu ve URL girdileri doğrulanır (path traversal, SSRF). |
| SEC-04 | Y | **Kimlik bilgileri.** Parola için ASP.NET Core Identity `PasswordHasher` veya Argon2id/PBKDF2; MD5/SHA1/düz SHA256 yok. JWT: kısa ömür, imza/issuer/audience doğrulaması, refresh token rotasyonu. |
| SEC-05 | Y | **Ağ güvenliği.** CORS yalnızca bilinen origin’ler (`AllowAnyOrigin` + credentials yok); HTTPS yönlendirme + HSTS; güvenlik başlıkları. |
| SEC-06 | Y | **Hassas veri loglanmaz.** Kart no, parola, token, kimlik numarası loglara girmez; hata yanıtlarında iç detay yok. |
| SEC-07 | Y | **Dosya yükleme.** Boyut/tür/magic-byte kontrolü, rastgele dosya adı, web kökü dışında saklama. |
| SEC-08 | O | **Kötüye kullanım koruması.** Rate limiting, login için brute-force koruması; OWASP API Security Top 10 listesi gözden geçirilir. |
| SEC-09 | Y | **Güvensiz serileştirme yok.** `BinaryFormatter` benzeri API’ler ve `TypeNameHandling` gibi ayarlar kullanılmaz. |

## 11. Gözlemlenebilirlik (OBS)

| ID | Önem | Kural |
|---|---|---|
| OBS-01 | Y | **Yapılandırılmış log.** Message template + parametre; korelasyon kimliği (`Activity`/`traceparent`) tüm log ve yanıtlarda taşınır. |
| OBS-02 | O | **OpenTelemetry** (ücretsiz, vendor-neutral) ile trace ve metrik; iş metrikleri `System.Diagnostics.Metrics` ile. |
| OBS-03 | O | **Log disiplini.** Doğru seviye kullanılır; aynı hata katman katman tekrar loglanmaz (log-and-throw yok). |

## 12. Konfigürasyon ve bağımlılık enjeksiyonu (CFG)

| ID | Önem | Kural |
|---|---|---|
| CFG-01 | Y | **Options pattern.** `IOptions<T>` + `ValidateDataAnnotations().ValidateOnStart()`; iş sınıflarında `IConfiguration` doğrudan okunmaz. |
| CFG-02 | Y | **Yaşam süresi hataları.** Singleton içinde scoped bağımlılık (captive dependency) tespit edilir; Development’ta `ValidateScopes` ve `ValidateOnBuild` açık; DbContext singleton olmaz. |
| CFG-03 | O | **Service locator ve static servis erişimi yok.** Birden çok implementasyon için keyed services; toplu kayıt için açık kayıt veya Scrutor. |
| CFG-04 | O | **Ortam farkı yalnızca konfigürasyonla.** `#if DEBUG` ile iş mantığı değişmez. |

## 13. Kod kalitesi ve stil (QLT)

| ID | Önem | Kural |
|---|---|---|
| QLT-01 | Y | **Ortak derleme ayarları** (`Directory.Build.props`): `Nullable=enable`, `TreatWarningsAsErrors=true`, `AnalysisLevel=latest-all`, `EnforceCodeStyleInBuild=true`. |
| QLT-02 | O | **Ücretsiz analyzer’lar.** Yerleşik .NET analyzer’ları, Meziantou.Analyzer, Roslynator, SonarAnalyzer.CSharp; önem dereceleri `.editorconfig`’te; CI’da `dotnet format --verify-no-changes`. |
| QLT-03 | O | **Modern C#.** File-scoped namespace, primary constructor, `record`, `required`/`init`, collection expressions, pattern matching, `sealed`; C# 14 `field` anahtar kelimesi yalnızca okunurluğu artırıyorsa. |
| QLT-04 | O | **İsimlendirme.** Async metotlar `Async` ile biter; anlamsız kısaltma ve gerekçesiz `Helper/Utils/Manager/Common/Base` adları yeniden adlandırılır. |
| QLT-05 | O | **Yorum.** Neden’i anlatır, ne’yi değil; `#region` yok; XML doc yalnızca public sözleşmelerde. |
| QLT-06 | O | **Minimal yüzey.** Varsayılan `internal`; yalnızca Contracts ve Host dışarı açar; `InternalsVisibleTo` yalnızca test projelerine. |

## 14. Test stratejisi (TST)

| ID | Önem | Kural |
|---|---|---|
| TST-01 | Y | **Refactor öncesi karakterizasyon testi.** Mevcut davranışı sabitler; testsiz alana dokunulmaz. |
| TST-02 | Y | **Piramit.** Domain birim testleri (hızlı, mock’suz), Application handler testleri, gerçek DB ile entegrasyon (`WebApplicationFactory` + Testcontainers). InMemory provider ile ilişkisel davranış test edilmez. |
| TST-03 | Y | **Mimari ve sözleşme testleri.** ARC-08 kuralları ve API şema testleri breaking change yakalar. |
| TST-04 | O | **Deterministik testler.** `FakeTimeProvider`, sabit tohumlu test verisi, paylaşılan duruma bağımlılık yok. |
| TST-05 | O | **Okunabilirlik.** AAA düzeni, test başına tek davranış, `Metot_Durum_BeklenenSonuç` adlandırması, testte döngü/`if` yok. |
| TST-06 | O | **Kapsam.** Domain ve Application için yaklaşık %80 satır hedefi; kritik yollarda mutasyon testi (Stryker.NET). Kapsam sayısı değil güvenceyi ölçer. |
| TST-07 | O | **Test paketleri de PKG-01 kapsamındadır** (xUnit, NSubstitute, Shouldly/AwesomeAssertions, Testcontainers). |

## 15. CI/CD kapıları (CI)

Birleştirme (merge) için zorunlu adımlar:

1. `dotnet build -warnaserror` (uyarısız derleme)
2. `dotnet format --verify-no-changes`
3. `dotnet test`: birim + mimari + entegrasyon, kapsam raporu
4. `dotnet list package --vulnerable --include-transitive` ve `--deprecated` (bulgu varsa kır)
5. Lisans taraması (PKG-08)
6. Docker: çok aşamalı build, root olmayan kullanıcı, küçük runtime imajı, imajda sır yok
7. Migration betiği üretilir ve incelenir

## Ek A. Rapor örneği

`[SPG-02][Y] src/Modules/Orders/Orders.Application/OrderService.cs:41-187 — 146 satırlık CreateOrder: doğrulama + fiyatlama + DB + e-posta tek metotta. Öneri: CreateOrderHandler + OrderPricingService + OrderConfirmed domain event. Risk: orta (davranış değişmez; önce karakterizasyon testi gerekir).`

## Ek B. Ajan başlangıç talimatı

> Bu repoyu yukarıdaki kural setine göre tara. Kod değiştirme; önce Bölüm 0’daki rapor biçiminde bulguları önem sırasına göre ver (önce PKG, SEC, REL, DATA). Onayımdan sonra her bulguyu ayrı ve küçük bir commit ile düzelt; her adımda build, test ve mimari testleri çalıştır. Kural setinde olmayan ama ciddi bulduğun sorunları EK-n etiketiyle ayrıca raporla. Public API, DB şeması ve event sözleşmelerini onaysız değiştirme.
