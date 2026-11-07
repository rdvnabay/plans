# Backend standardı

_`apps/api` · .NET 10, ASP.NET Core, EF Core, SQL Server · Backend kurallarının tek kaynağı_

İlgili standartlar: tiplerin klasör ve namespace yerleşimi [backend-modules.md](backend-modules.md), HTTP sözleşmesi [api-http.md](api-http.md), güvenlik [security.md](security.md), paketler [dependencies.md](dependencies.md), commit [git.md](git.md).

## 0. Uygulama ilkesi

- Yeni ve dokunulan kod bu standarda uyar. Eski kod yalnız dokunulunca ya da somut bir doğruluk, güvenlik veya işletme sorunu için düzeltilir; klasör görünümü için toplu taşıma yapılmaz (tek istisna planlı modül aşamaları).
- Mevcut koddaki uymayan örnekler (public setter'lar, doğrudan `DateTime.UtcNow`, repository içinde `SaveChanges`) örnek alınmaz.
- Önem: **K** kritik, **Y** yüksek, **O** orta. İnceleme bulgusu `[KURAL-ID][önem] dosya:satır — sorun — öneri` biçiminde yazılır.
- Öncelik sırası: güvenlik ve veri doğruluğu → mimari → okunurluk → performans.

## 1. Mimari (ARC)

```text
PersonalHub.Api (Host) ─▶ Module.Api ─▶ Module.Application ─▶ Module.Domain ─▶ BuildingBlocks.Domain
PersonalHub.Api (Host) ─▶ Module.Infrastructure ─▶ Module.Application, Module.Domain, Module.Contracts
Module.Application ─▶ BuildingBlocks.Application, other Module.Contracts
Module.Infrastructure ─▶ BuildingBlocks.Infrastructure
Module.Api ─▶ BuildingBlocks.Web
BuildingBlocks.Infrastructure ─▶ BuildingBlocks.Application, BuildingBlocks.Domain
```

| ID | Önem | Kural |
|---|---|---|
| ARC-01 | K | **Katman bağımlılığı.** Her modülün Domain'i yalnız `BuildingBlocks.Domain`'e; Application'ı kendi Domain'ine, `BuildingBlocks.Application`'a ve açıkça izin verilen diğer modüllerin Contracts'ına; Infrastructure'ı kendi Application/Domain/Contracts'ına ve `BuildingBlocks.Infrastructure`'a bağlanır. `BuildingBlocks.Infrastructure`, BuildingBlocks Application/Domain'e bağımlıdır; Domain'in dış framework bağımlılığı yoktur. Ters veya döngüsel referans yok. |
| ARC-02 | K | **Modül sınırı.** Her modül ayrı Domain, Application, Infrastructure, Api ve Contracts projelerinden oluşur. Başka modülün yalnız `*.Contracts` projesine referans verilebilir. Başka modülün Domain, Application, Infrastructure, Api, DbContext, repository implementasyonu veya use case tiplerine erişim yoktur. Geçişte henüz ayrılmamış modüller ADR 0009'daki aşamalı istisnadır; yeni modül ve taşınmış modül hedef yapıya uyar. |
| ARC-03 | Y | **Çöp kutusu klasör yok** (`Common`, `Helpers`, `Utils`, `Managers`, `Services`, `Shared`). Her tip sahibinin yanında durur (YER kuralları). |
| ARC-04 | O | **Bir dosya bir üst düzey tiptir;** namespace proje adı + klasör yoludur (IDE0130, MA0048). |
| ARC-05 | Y | **İnce HTTP yüzeyi.** Controller/endpoint yalnız bind → tek handler çağrısı → HTTP sonucu akışını taşır. EF sorgusu, transaction, iş kuralı, varsayılan değer mantığı ve try/catch içermez. Minimal API seçildiğinde endpoint sınıfı `internal` kalır; MVC controller yalnız framework keşfi için `public` olur. |
| ARC-06 | Y | **Composition host'ta, iç kayıt modülde.** Host, etkin modülleri `Host/Api/Modularity/IModule` sözleşmesini uygulayan adapter'larla açık `ModuleRegistry` listesinde tanımlar; servis kayıtları `AddModules`, HTTP eşlemesi `MapModules` üzerinden aynı listeyle yapılır. `IModule` yalnız Host/API bootstrap sözleşmesidir; `BuildingBlocks` veya modüllerin iç katmanlarına taşınmaz ve modüller arası iletişim facade'i değildir. Her adapter ilgili modülün mevcut katman girişlerini ayrı ve açık biçimde çağırır: önce `Add<Module>ModuleApi`, sonra `Add<Module>ModuleApplication`, ardından mevcutsa `Add<Module>ModuleInfrastructure`. API DI metodu Application veya Infrastructure kaydını örtülü biçimde çağırmaz; Application ve Infrastructure kayıtları kendi projelerindeki public DI girişlerinde kalır. Infrastructure projesi olmayan modüle yapay katman eklenmez. Handler ve use-case validator kayıtları Application'a, HTTP endpoint keşfi ve request validator kayıtları API'ye, repository ve DbContext kayıtları Infrastructure'a aittir. Assembly scanning modül keşfi için kullanılmaz; mevcut `IEndpoint` keşfi modül API'si içinde kalabilir. `Program.cs` global servisleri ve HTTP pipeline sırasını yönetmeye devam eder. |
| ARC-07 | O | **Model ayrımı.** Domain entity'si API'den dönmez; request/response DTO, command/query ve entity ayrı tiplerdir. |
| ARC-09 | O | **Çözüm hijyeni.** `PersonalHub.slnx`, `Directory.Build.props`, `Directory.Packages.props`, `global.json`, `dotnet-tools.json` `apps/api`'dedir; `dotnet` komutları (özellikle `dotnet ef`) `apps/api` içinden çalıştırılır. |

## 2. Use case şekli

- **CQRS-lite.** Durum değiştiren her işlem `<Ad>Command` + `<Ad>CommandHandler`, her okuma `<Ad>Query` + `<Ad>QueryHandler`'dır. Handler `internal sealed` olur, tek bir `HandleAsync` taşır ve tek use case yapar. Command ya sonuçsuzdur (`Task`) ya yeni kimlik (`Task<Guid>`) döndürür, DTO döndürmez; query `Task<TResponse>` döndürür. Beklenen hata dönüş değeriyle değil, `UseCaseException` ile bildirilir ([ADR 0012](../adr/0012-use-case-error-channel-and-messages.md)).
- **Typed handler sözleşmesi.** `BuildingBlocks.Application` `ICommand`, `ICommand<TResult>`, `IQuery<TResponse>` ve karşılık gelen handler arayüzlerini sağlar; MediatR, service locator ve reflection taraması yoktur. Controller arayüzü enjekte eder. Kayıt modülün Application DI giriş noktasında `AddCommandHandler`/`AddQueryHandler` ile use case başına tek satırdır ([ADR 0011](../adr/0011-use-case-contract-and-validation.md)).
- **Doğrulama.** HTTP request validator'ı request ile aynı `Endpoints/<UseCase>/` klasöründe durur ve modül Api'sinin endpoint filter'ında çalışır. Use case validator'ı (`<Command>Validator` / `<Query>Validator`) komut/query klasöründe durur ve `BuildingBlocks.Application` validation decorator'ında çalışır (#373 ile genişletilir). Aynı kural iki yerde tekrarlanmaz. HTTP gövdesi modül API'sinde use case mesajına çevrilir; validation hatası API'nin `ValidationProblemDetails` biçimine kararlı `code` ile eşlenir. Domain invariant'ları ayrıca Domain'dedir.
- **Mapping elle** yapılır. AutoMapper, Mapster ve reflection tabanlı mapper yoktur. Entity → response projection veya use case'e ait gerçek model dönüşümleri gerekiyorsa bunlar Application katmanında, modülün `Mapping/` klasöründe açık ve küçük tip/metotlarla yapılır. HTTP request → command/query alan eşlemesi ilgili endpoint metodunun içinde doğrudan constructor/argument eşlemesiyle yapılır. API katmanında `<UseCase>Mapping` sınıfı/dosyası veya `ToCommand()` / `ToQuery()` extension metodu oluşturulmaz; Application HTTP request tipini görmez.
- **Unit of work use case'tir.** Command handler değişiklikleri repository'nin `Add`/`Remove`'u ve domain metotlarıyla yapar, en sonda bir kez `IUnitOfWork.SaveChangesAsync` çağırır. EF aynı DbContext tarafından izlenen yazımları tek transaction'da kaydeder; bu DB atomikliği aggregate sınırlarını birleştirmez ve farklı DbContext/modüller arasında ortak transaction sağlamaz. Varsayılan tek root kuralı ve aynı modüldeki belgelenmiş çoklu-root istisnası ADR 0013'e tabidir. `ITransactionRunner` yalnız çok ifadeli yazımdadır: `ExecuteUpdateAsync`/`ExecuteDeleteAsync` ile `SaveChanges` aynı use case'teyse (DATA-03, DATA-11, DATA-13; [ADR 0008](../adr/0008-unit-of-work-and-transaction-boundary.md)).
- **Hata.** Beklenen use case hataları (kayıt yok, çakışma, iş kuralı, doğrulama) `Error` taşıyan `UseCaseException` ile fırlatılır; alan hataları `UseCaseValidationException` ile taşınır. Domain invariant ihlalleri tipli domain exception'ıdır (`DomainRuleViolationException` türevleri). Tek eşleme noktası `GlobalExceptionHandler`'dır; `ErrorType` durum kodunu, `Error.Code`/`Params` istemci sözleşmesini belirler. Kullanıcı metni sunucuda gömülü değildir: Host kataloğundan (`ProblemMessages.resx`) `Accept-Language` ile üretilir (API-20); veritabanı hataları Infrastructure sınırında tipli hataya çevrilir (DATA-12) ([api-http.md](api-http.md)).

## 3. İsimlendirme

- Tip ve public üyeler PascalCase; parametre ve yereller camelCase; private alanlar `_camelCase`; sabitler PascalCase.
- Arayüz `I` + rol (`IBookRepository`). Asenkron metot `Async` ile biter ve son parametresi `CancellationToken`'dır.
- Command emir kipinde (`CreateBookCommand`, `RecordReadingCommand`); query `Get…`/`List…` (`GetBookByIdQuery`); handler istek adı + `Handler`; domain event geçmiş zaman iş olgusu (`ReadingSessionRecorded`).
- HTTP sınırındaki DTO ve query yanıtı `…Request`/`…Response`; anlamsız adlar (`Manager`, `Helper`, `Processor`, `Data`, `Info`, `Common`) ve açıklanmamış kısaltmalar yok.
- Son kullanımı kalkan uç, DTO, metot ve yorum satırına alınmış kod silinir; public route silmeden önce mobil istemci de aranır.

### 3.1 Okunabilirlik ve biçim (OKU)

Biçim tartışılmaz, araçla uygulanır: CSharpier (`apps/api/.csharpierrc.yaml`, `printWidth: 100`) ve `apps/api/.editorconfig`. Kurallar modül modül uygulanır (#656); uyumlu hale gelen kod geri bozulmaz. Uygulama sırasında katman başına tek `refactor` commit'i atılır; biçim ve küçük refactor aynı commit'tedir, davranış değişmez.

| ID | Önem | Kural |
|---|---|---|
| OKU-01 | Y | **Biçimi CSharpier belirler.** Satır en fazla 100 karakter; parametre, argüman, initializer ve fluent zincirin satırlara bölünmesi CSharpier çıktısıdır ve elle değiştirilmez. Uyumlu dosyada `dotnet csharpier check` temiz kalır. Migration dosyaları hariçtir (`.csharpierignore`). |
| OKU-02 | Y | **Her `if`/`else`/`for`/`foreach`/`while` gövdesi süslü parantezlidir** (IDE0011), tek satırlık olsa bile. |
| OKU-03 | O | **Null kontrolü `is null` / `is not null`** ile yapılır; `== null` yok (IDE0041). |
| OKU-04 | O | **2'den fazla `else if` zinciri** yerine `switch` expression veya pattern matching; iç içe ternary yok. |
| OKU-05 | Y | **String karşılaştırması açık kültürle** yapılır: `string.Equals(a, b, StringComparison.Ordinal)` veya `StringComparer.Ordinal` (MA0006, MA0002, CA1305). |
| OKU-06 | O | **Sabit diziler** metot içinde her çağrıda yeniden oluşturulmaz; `static readonly` alan veya collection expression (CA1861). |
| OKU-07 | O | **Public ve internal dönüşlerde koleksiyon soyutlaması** (`IReadOnlyList<T>`, `IReadOnlyCollection<T>`); somut `List<T>` dönülmez (MA0016). EF entity'sinin backing field'ı bu kuralın dışındadır. |
| OKU-08 | O | **Guard için yerleşik throw helper'ları** (`ArgumentOutOfRangeException.ThrowIfNegative`, `ArgumentNullException.ThrowIfNull`) kullanılır (CA1512). |
| OKU-09 | O | **`bool` üye** `Is`/`Has`/`Can`/`Should` ile başlar; koleksiyon adları çoğuldur. Yeni ve dokunulan kodda uygulanır; public sözleşmede (JSON alanı) yeniden adlandırma yapılmaz. |
| OKU-10 | O | **`TODO` yalnız issue numarasıyla:** `// TODO(#123): açıklama`. |

Kapsam dışı: beklenen hatalar `Result<T>` ile değil `UseCaseException` ile taşınır (§2, ADR 0012); metot, sınıf ve bağımlılık eşikleri §7'dedir; test kuralları §11'dedir. SonarAnalyzer.CSharp izinli lisans listesinde olmadığı (SSAL) için kullanılmaz; analyzer seti .NET, Meziantou ve Roslynator'dır.

## 4. Domain (DDD)

| ID | Önem | Kural |
|---|---|---|
| DDD-01 | K | **Anemik model yok.** Durum anlamlı metotlarla değişir (`book.RecordProgress(...)`); setter'lar `private`/`init`. |
| DDD-02 | K | **Invariant'lar aggregate içinde.** Nesne `Create(...)` fabrikası veya ctor ile geçerli doğar; geçersiz durum üretilemez. EF için private parametresiz ctor yeterlidir. |
| DDD-03 | Y | **Aggregate sınırı.** Bir command varsayılan olarak tek Aggregate Root'u değiştirir; child entity'ler yalnız root davranışlarıyla yönetilir ve başka aggregate'lere Id ile referans verilir. Aynı modülde birden fazla root'un tek use case içinde atomik değiştirilmesi gerekiyorsa yalnız ADR 0013'teki belgelenmiş istisna uygulanır. Koleksiyonlar `IReadOnlyCollection` olarak açılır. |
| DDD-04 | Y | **Primitive obsession'dan kaçın.** Anlamı olan değerler için enum, `record` value object veya tipli kimlik (DDD-14) kullanılır; mevcut şemada değişiklik açık onay ister. |
| DDD-05 | Y | **Yan etkiler açık.** Senkron modüller arası iletişim sağlayıcı modülün `Contracts` arayüzünden yapılır; sağlayıcı kendi verisini yazar ve ayrı transaction gerçeği gizlenmez. Başka modülün read model/projection'ı gerekiyorsa sağlayıcı kendi transaction'ına Outbox kaydı ekleyip olayı yayımlar; tüketici idempotent işler. Birden çok modül arasında tek atomik commit varsayılmaz. Mevcut senkron akışlar ihtiyaç olmadan event'e çevrilmez (ADR 0013). |
| DDD-06 | Y | **Repository yalnız aggregate root için.** Yazma repository portu modülün Domain `Abstractions/`'ında, implementasyon kendi Infrastructure'ındadır; sorgu/read portu Application'da olabilir. `IQueryable` dışarı sızmaz; generic `IRepository<T>` yok. Başka modülün portu yalnız `Contracts` üzerinden sunulur. |
| DDD-07 | O | Tek aggregate'e sığmayan saf iş kuralı domain servisine (ör. sınav neti hesabı tek yerde). |
| DDD-08 | O | İş dilindeki adlar kullanılır; `Manager`, `Helper`, `Data`, `Info`, `Process` gibi adlar yeniden adlandırılır. |
| DDD-09 | Y | **Domain'de saat, rastgelelik ve IO yok.** Zaman ve id dışarıdan verilir (`TimeProvider`; kimlik Application'da `<Ad>Id.New()` → `IdGenerator.New()`). |
| DDD-10 | O | **Tipli iş hataları.** Modüle özel exception `<Module>.Domain/<Modül>/` altında `DomainRuleViolationException`'dan türer; genel `Exception`/`ArgumentException` ile iş hatası anlatılmaz. |
| DDD-11 | Y | **BuildingBlocks domain primitives.** Entity `Entity<TId>`'den, aggregate root `AggregateRoot<TId>`'den türer; `TId` modülün tipli kimliğidir (DDD-14). Value object record tabanlıdır. Taban tipler yalnız kimlik/eşitlik ve domain-event toplama gibi gerçek ortak davranışı taşır; kullanıcı, audit, zaman veya iş alanlarını bütün entity'lere dayatmaz. Somut entity `sealed`, durumu `private set`/`init`, EF ctor'u private olur. |
| DDD-12 | O | **Aggregate root tanımı.** Root `AggregateRoot<TId>` ile belirtilir ve yalnız kendi modülünün Domain repository portuyla yüklenip kaydedilir. Aggregate içi entity yalnız root'u üzerinden yüklenir ve değişir. Modüller aggregate veya repository paylaşmaz; başka modül yalnız `Contracts` arayüzü ve ID tabanlı modeller görür. |
| DDD-13 | Y | **Ortak alanlar.** Entity kimliği `Guid` tabanlı tipli kimliktir (DDD-14): çevrimdışı oluşturulan kayıtta istemcinin UUID'si (API-15), değilse Application'da üretilen `<Ad>Id.New()`. Seed edilen katalog entity'lerinin mevcut `string` anahtarları `Guid`'e taşınana kadar geçici istisnadır (ADR 0015); yeni `string` kimlik eklenmez. Kullanıcının eklediği katalog öğesi `string? OwnerUserId` taşır. Kullanıcıya ait aggregate root `string UserId` taşır; aggregate içi entity sahipliği root'undan alır. Oluşturma ve değişiklik zamanı tutulan entity'de alanlar `CreatedAt` ve `UpdatedAt` adını taşır ve UTC'dir (§5). İstemcinin `expectedVersion` gönderdiği aggregate (API-16) `int Version` taşır ve concurrency token olarak yapılandırılır (DATA-04). |
| DDD-14 | Y | **Kimlik standardı (ADR 0015).** Her entity'nin modül Domain'inde `internal readonly record struct <Ad>Id(Guid Value)` tipli kimliği vardır; düz `Guid Id` yazılmaz, tipli kimlik BuildingBlocks'a veya başka modüle çıkmaz. Sunucu kimliği yalnız `IdGenerator.New()` ile üretilir; entity kimliği için `Guid.NewGuid()`/`Guid.CreateVersion7()` doğrudan çağrılmaz. Converter'lar modül başına `IModuleModelConfiguration.ConfigureConventions` içinde kaydedilir; configuration'da kimliğe `ValueGeneratedNever()` verilir; sorguda tipli kimlik karşılaştırılır, `.Value` yalnız projeksiyonda kullanılır. DTO, command, query, response, Contracts ve integration event ham `Guid` taşır. İstemci kimliğinde `Guid.Empty` validator'da reddedilir. Kimlikten zaman veya sıra çıkarılmaz; sıralama `CreatedAt` ile yapılır. |

## 5. Kimlik, sahiplik ve zaman

- Kullanıcıya ait her sorgu ve değişiklik, istek principal'ından gelen kullanıcı kimliğiyle sınırlanır (`ICurrentUser`); kullanıcı kimliği query string veya gövdeden alınmaz (SEC-02).
- Anlık zaman UTC saklanır (yeni sözleşmelerde `DateTimeOffset`); takvim günü `DateOnly`'dir. Gün sınırı ve takvim hesapları kullanıcının IANA saat diliminde yapılır (`IUserTimeZoneProvider`, `PersonalHubTime`).
- Zaman `TimeProvider` ile alınır; `DateTime.Now`/`UtcNow` doğrudan çağrılmaz (REL-07).

## 6. Veri erişimi (DATA)

| ID | Önem | Kural |
|---|---|---|
| DATA-01 | K | **N+1 yok.** Döngüde sorgu ve lazy loading yok; `Select` projeksiyonu veya kontrollü `Include`. |
| DATA-02 | Y | **Okumalar** `AsNoTracking` + DTO projeksiyonu; filtre, sıralama, sayfalama ve toplama SQL'de; `ToList()` sonrası bellekte `Where` yok. |
| DATA-03 | Y | **İş birimi.** Use case başına tek `IUnitOfWork.SaveChangesAsync`, handler'ın sonunda; tek çağrı aynı DbContext'te izlenen tüm değişiklikleri transaction'la yazar ancak aggregate sınırını tanımlamaz. Toplu işlemde `ExecuteUpdateAsync`/`ExecuteDeleteAsync`; döngüde tek tek `SaveChanges` yok. Yüklenmiş ve izlenen entity için `Update(entity)` çağrılmaz (ADR 0013). |
| DATA-04 | Y | **Eşzamanlılık.** Kritik aggregate'lerde concurrency token; çakışma 409. |
| DATA-05 | Y | **Konfigürasyon** entity başına `IEntityTypeConfiguration<T>` (`Data/Configurations/<Modül>/`); string uzunluğu ve precision açık; indeksler gerçek sorgulara göre. |
| DATA-06 | K | **Ham SQL'de string birleştirme yok;** `FromSql` interpolasyonu parametreleşir. |
| DATA-07 | Y | **Migration.** Şema yalnız incelenmiş EF Core migration'ıyla değişir; geriye uyumlu (expand-contract). Development host'u kayıtlı modül context'lerinin migration'larını uygular; diğer ortamlarda açık dağıtım adımıdır. Migration ve snapshot değişikliği açık onay ister. `EnsureCreated` yok. |
| DATA-08 | O | Tekrarlanan filtreler global query filter ile; audit alanları `SaveChangesInterceptor` + `TimeProvider` ile. |
| DATA-09 | O | DbContext scoped'dır, thread'ler arasında paylaşılmaz; paralel iş için `IDbContextFactory`. |
| DATA-10 | O | Yoğun raporlama okumalarında Dapper değerlendirilebilir; repository `IQueryable` döndürmez. |
| DATA-11 | Y | **Repository kaydetmez.** Port yalnız sorgu, `Add` ve `Remove` sunar; `SaveChanges` ve kaydetme üyesi yoktur. Komut, değiştireceği entity'yi izlenen halde yükler ve domain metoduyla değiştirir; `AsNoTracking` sonucu değiştirilmez. Kayıttan sonra yapılan okuma `SaveChangesAsync`'ten sonra gelir. |
| DATA-12 | Y | **Veritabanı hataları sınırda çevrilir.** SQL Server unique ihlali (2601/2627) `Data/Interceptors/UniqueConstraintViolationInterceptor`'da `ConflictException`'a çevrilir; ortak `EfUnitOfWork` üzerinden gelen `DbUpdateConcurrencyException` ise aynı birim-of-work sınırında `ConflictException`'a çevrilir. `GlobalExceptionHandler` EF Core tiplerini bilmez. Handler ve repository `DbUpdateException` yakalamaz; yalnız tanınan çakışmalar 409 olur. |
| DATA-13 | O | **Transaction ayarları.** İzolasyon varsayılandır (READ COMMITTED); okuyup karar veren işte yarış unique index veya concurrency token ile kapatılır. `ITransactionRunner` içinde dış I/O (HTTP, e-posta) yapılmaz; `CancellationToken` commit'e kadar geçer. `EnableRetryOnFailure` açılırsa `EfTransactionRunner` execution strategy ile sarılır. |

## 7. SOLID, DRY ve karmaşıklık (SOL, SPG, DRY)

| Metrik | Eşik |
|---|---|
| Metot uzunluğu | ≤ 30 satır |
| Cyclomatic / cognitive complexity | ≤ 10 / ≤ 15 |
| Parametre | ≤ 4 (fazlası parametre nesnesi/record) |
| İç içe blok derinliği | ≤ 3 |
| Sınıf / dosya | ≤ 300 / ≤ 400 satır |
| Ctor bağımlılığı | ≤ 5 |
| Tekrar | ≥ 6 satırlık benzer blok 3. kez görünüyorsa soyutla |

| ID | Önem | Kural |
|---|---|---|
| SOL-01 | Y | **SRP.** Eşiği aşan sınıf, 5'ten fazla ctor bağımlılığı veya 10+ public metotlu `*Service` bölünür (use case başına handler). |
| SOL-02 | Y | **OCP.** Aynı tür/enum üzerinde birden çok yerde `switch` zinciri → strategy veya keyed services. |
| SOL-03 | O | **LSP.** Override'da `NotImplementedException` veya tip kontrolü yok; kalıtım yerine kompozisyon. |
| SOL-04 | O | **ISP.** 7+ üyeli arayüz rol arayüzlerine bölünür. |
| SOL-05 | K | **DIP.** İç katmanda `new ConcreteService()`, static IO ve service locator yok; ctor injection. |
| SOL-06 | O | Kalıtım derinliği ≤ 2; sınıflar varsayılan `sealed`; arayüz yalnız gerçek sözleşme veya ikinci implementasyon için açılır. |
| SPG-01 | Y | Guard clause ve erken dönüş; derin `if` piramidi yok. |
| SPG-02 | Y | God handler yok: doğrulama + iş kuralı + DB + HTTP tek metotta toplanmaz; `// 1. validate` gibi bölüm yorumları metot çıkarma işaretidir. |
| SPG-03 | Y | Sihirli değer yok: `const`, `enum`, Options veya domain tipi. |
| SPG-04 | O | Boolean flag parametresi yerine ayrı metot veya options record. |
| SPG-05 | Y | Paylaşılan değişken durum (static mutable alan, singleton içinde thread-safe olmayan koleksiyon) yok. |
| SPG-06 | O | Ölü kod silinir (kullanılmayan using, parametre, metot, yorum satırına alınmış kod). |
| SPG-07 | Y | Tekrarlanan çapraz kesen kod (try/catch, loglama, yetki, transaction) middleware, filter veya `IExceptionHandler`'a taşınır. |
| DRY-01 | Y | Aynı doğrulama, mapping ve sorgu blokları tek yere alınır. |
| DRY-02 | O | Yalnız şekli benzeyen ama farklı nedenle değişen kurallar birleştirilmez. |
| DRY-03 | O | Entity → DTO dönüşümü modülün `Mapping/` klasöründe tek yerde; handler'lara kopyalanmaz. |

## 8. Güvenilirlik (REL)

| ID | Önem | Kural |
|---|---|---|
| REL-01 | Y | **Tek hata kanalı.** Beklenen iş hataları `Error` taşıyan `UseCaseException` ile fırlatılır; durum kodunu `ErrorType`, istemci sözleşmesini `Error.Code`/`Params` belirler. Domain invariant ihlalleri tipli domain exception ile taşınır. Kontrol akışı için genel `Exception`/`ArgumentException` kullanılmaz ([ADR 0012](../adr/0012-use-case-error-channel-and-messages.md)). |
| REL-02 | K | **Hata yutma yok.** Boş `catch`, sessiz `catch (Exception)` ve `throw ex;` yok: logla ve `throw;` ya da anlamlı sonuca çevir. |
| REL-03 | Y | Dış çağrılarda timeout ve sınırlı retry (jitter); retry edilen işlem idempotenttir. |
| REL-04 | Y | DB yazımı + mesaj yayını gerekiyorsa Outbox (bugün yok; ihtiyaçta). |
| REL-05 | Y | `BackgroundService` scope açar, `stoppingToken`'ı dinler, istisnayı loglar, düzgün kapanır. |
| REL-06 | O | `/health/live` ve `/health/ready` ayrı; zorunlu ayarlar açılışta doğrulanır (`ValidateOnStart`). |
| REL-07 | O | Zaman `TimeProvider` ile, anlık zamanlar UTC. |
| REL-08 | Y | `Nullable` açık; gerekçesiz `!` (null-forgiving) yok. |
| REL-09 | Y | **Kullanıcı metni katalogdan gelir.** Sunucuda ProblemDetails başlık/ayrıntı metni koda gömülmez; `Resources/ProblemMessages.resx` (varsayılan Türkçe) ve `ProblemMessages.en.resx` kullanılır, dil `Accept-Language` ile seçilir. `code` ve `params` dilden bağımsızdır (API-20). |

## 9. Performans (PERF)

| ID | Önem | Kural |
|---|---|---|
| PERF-01 | K | Baştan sona async: `.Result`, `.Wait()`, `.GetAwaiter().GetResult()`, sahte `Task.Run` ve `async void` yok. |
| PERF-02 | Y | `new HttpClient()` yok; `IHttpClientFactory` + timeout + resilience. |
| PERF-03 | Y | Önbellek gerektiğinde `HybridCache`; süre ve invalidation tanımlı; elle sözlük önbelleği yok. |
| PERF-04 | O | Sıcak yolda `LoggerMessage`; log mesajında string interpolasyonu yok. |
| PERF-05 | O | JSON `System.Text.Json` ile. |
| PERF-06 | O | Ölçmeden optimize edilmez. |
| PERF-07 | Y | Büyük yanıt ve dosyalar stream veya `IAsyncEnumerable` ile; tamamı belleğe alınmaz. |
| PERF-08 | O | Bağımsız I/O `Task.WhenAll` ile; sınırsız paralellik yok. |
| PERF-09 | O | Container için GC, bağlantı havuzu ve ReadyToRun bilinçli ayarlanır. |

## 10. Gözlemlenebilirlik, konfigürasyon ve kod kalitesi (OBS, CFG, QLT)

| ID | Önem | Kural |
|---|---|---|
| OBS-01 | Y | Yapılandırılmış log (message template + parametre); her yanıtta korelasyon kimliği (`X-Trace-Id`, ProblemDetails `traceId`). Sır, token ve kişisel veri loglanmaz (SEC-06). |
| OBS-02 | O | İz ve metrik için OpenTelemetry (ücretsiz, vendor-neutral). |
| OBS-03 | O | Doğru log seviyesi; aynı hata katman katman tekrar loglanmaz. |
| CFG-01 | Y | Options pattern: `AddOptions<T>().Bind().ValidateDataAnnotations().ValidateOnStart()` + `IOptions<T>`; iş sınıfında `IConfiguration` okunmaz. |
| CFG-02 | Y | Yaşam süresi hataları yok (singleton içinde scoped bağımlılık); Development'ta `ValidateScopes` ve `ValidateOnBuild`. |
| CFG-03 | O | Service locator ve static servis erişimi yok; birden çok implementasyon için keyed services. |
| CFG-04 | O | Ortam farkı yalnız konfigürasyonla; `#if DEBUG` ile iş mantığı değişmez. |
| QLT-01 | Y | `Nullable` açık, .NET analyzer'ları, Meziantou ve Roslynator etkin; uyarı kusurdur: yeni uyarı eklenmez (mevcut uyarılar baseline). Hedef `TreatWarningsAsErrors`. |
| QLT-02 | O | Analyzer önem dereceleri `apps/api/.editorconfig`'te; yerel kalite kapısında `dotnet format --verify-no-changes` çalıştırılır. |
| QLT-03 | O | Modern C#: file-scoped namespace, primary constructor, `record`, `required`/`init`, collection expression, pattern matching, `sealed`. |
| QLT-04 | O | Async metotlar `Async` ile biter; `Helper/Utils/Manager/Common/Base` adları yeniden adlandırılır. |
| QLT-05 | O | Yorum "neden"i anlatır; `#region` yok; XML doc yalnız public sözleşmelerde. |
| QLT-06 | O | Varsayılan erişim `internal`; `InternalsVisibleTo` yalnız test projesine. |

## 11. Test

Yeni test yazılmaz ve testler yerelde veya otomatik iş akışlarında çalıştırılmaz ([process.md](../process.md) §6). Mevcut test projesi (`PersonalHub.Tests`, xUnit, ArchUnitNET) korunur ancak otomatik yürütülmez. Refactor öncesi karakterizasyon testi zorunluluğu yoktur; davranışın korunduğu derleme, kalite kapısı ve inceleme ile gösterilir.

## 12. Yerel kalite kapısı

- **Yerel, commit öncesi** (`apps/api` içinde; `global.json` SDK'yı orada sabitler):
  - `dotnet build PersonalHub.slnx -c Release` (yeni uyarı yok)
  - `dotnet format whitespace PersonalHub.slnx --verify-no-changes`
  - `dotnet format style PersonalHub.slnx --verify-no-changes`
  - Standarda geçirilmiş modül, Host veya BuildingBlocks yolunda: `dotnet csharpier check <yol>` (OKU-01)
- **Release ile derlenir:** çalışan Debug API'nin `bin/Debug` dosyalarını kilitlemesi derlemeyi bozmaz.
- **Otomasyon:** GitHub Actions kapalıdır; PR’larda otomatik restore, paket denetimi, format, derleme veya test yapılmaz.
- **İnceleme:** staged diff `backend-reviewer` ajanına incelettirilir; K ve Y bulgular commit'ten önce düzeltilir ya da kullanıcı açıkça kabul eder.
