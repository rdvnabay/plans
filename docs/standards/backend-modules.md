# Backend modül ve klasör standardı

_`apps/api` · Modül projeleri, katman yönü, Contracts ve ad alanlarının tek kaynağı_

Mimari karar [ADR 0009](../adr/0009-module-project-boundaries.md)'dadır. Bu standart hedef yapıyı tanımlar. Henüz taşınmamış kodun eski dört katmanlı projelerde bulunması yalnız kendi geçiş issue'su tamamlanana kadar kabul edilen geçici durumdur; yeni kod veya yeni modül için emsal değildir.

## 1. Hedef proje düzeni

```text
apps/api/
  src/Host/Api/                                  # Program.cs, HTTP pipeline, composition root
  src/Host/Infrastructure/                       # paylaşılan platform persistence: DbContext, Identity eşlemesi, migration'lar (geçiş)
  src/BuildingBlocks/
    Domain/                                      # ortak teknik domain primitives
    Application/                                 # command/query/handler arayüzleri, Error/ErrorType ve use case exception'ları
    Infrastructure/                             # Outbox ve ortak teknik adaptörler
    Web/                                         # HTTP yardımcıları ve ProblemDetails
  src/Modules/<Module>/
    <Module>.Domain/                             # yalnız modül domain'i
    <Module>.Application/                        # dikey dilimler, handler/validator
    <Module>.Infrastructure/                     # kendi persistence ve implementasyonları
    <Module>.Api/                                # endpoint/controller, HTTP request/response ve Api mapping
    <Module>.Contracts/                          # diğer modüllere açılan sözleşmeler
  tests/
    PersonalHub.Architecture.Tests/
    Modules/<Module>/<Module>.UnitTests/
    Modules/<Module>/<Module>.IntegrationTests/
```

Gerçek proje adları `PersonalHub.Api`, `PersonalHub.BuildingBlocks.Domain` ve `PersonalHub.Modules.Budget.Domain` biçimindedir. Host projesi `apps/api/src/Host/Api/PersonalHub.Api.csproj`, paylaşılan platform persistence projesi `apps/api/src/Host/Infrastructure/PersonalHub.Infrastructure.csproj` konumundadır; ikincisi modül DbContext'leri ayrılana (#305) ve Identity modüle taşınana (#346) kadar geçicidir.

| ID | Kural |
|---|---|
| YER-01 | **Namespace = assembly kökü + klasör yolu.** IDE0130 hata seviyesinde kalır. |
| YER-02 | **Bir dosya = bir üst düzey tip;** dosya adı tip adıyla aynıdır. |
| YER-03 | **Modül adı bütün katmanlarda aynıdır.** Örnek: `Modules/Budget/Budget.Application` ve `PersonalHub.Modules.Budget.Application`. |
| YER-04 | **Tip türüne değil sahibine göre yerleşir.** Modülün iş tipi kendi Domain/Application/Infrastructure katmanında; HTTP tipi kendi Api'sinde; dış sözleşme Contracts'tadır. |
| YER-05 | **BuildingBlocks yalnız teknik ortaklıktır.** İş kuralı, ürün enum'u, modül kimliği veya modüle özgü DTO BuildingBlocks'a konmaz. `SharedKernel` adlı genel business klasörü açılmaz. Modüller arası tip sahibinin `Contracts` projesidir. |
| YER-06 | **Modül kökünde dosya bulunmaz.** Her tip ilgili katman projesinde ve o katmanın dikey dilim/rol klasöründedir. |
| YER-07 | **Taşıma davranış değiştirmez.** Route, JSON alanı, HTTP status ve veri korunur. Sözleşme veya DB şeması değişikliği ayrı issue ve açık onay ister. |
| YER-08 | **Yalnız tanımlı proje sınırları kullanılır.** Yeni katman, ortak kütüphane veya paket eklemeden önce ADR/standart ve onay kapsamı belirlenir. |
| YER-09 | **HTTP request/response Api'nindir.** Request/response tipleri `<Module>.Api/Endpoints/<UseCase>/` altında endpoint ile aynı klasörde yaşar. Request → command/query dönüşümü endpoint içinde doğrudan constructor/argument eşlemesiyle yapılır; ayrı `<UseCase>Mapping` tipi, mapping dosyası veya `ToCommand()` / `ToQuery()` extension metodu oluşturulmaz. Application HTTP request tipini görmez. Request/response Domain entity'si veya Domain enum'u taşımaz; HTTP enum'u Api'de tanımlanır ve endpoint içinde use case tipine çevrilir. |

## 2. Bağımlılık yönü ve görünürlük

| Proje | İzinli referanslar |
|---|---|
| `BuildingBlocks.Domain` | BCL |
| `BuildingBlocks.Application` | BCL; Domain bağımlılığı yok |
| `BuildingBlocks.Infrastructure` | `BuildingBlocks.Application`, `BuildingBlocks.Domain`, kendi teknik framework bağımlılıkları |
| `BuildingBlocks.Web` | `BuildingBlocks.Application`, ASP.NET Core |
| `<Module>.Domain` | `BuildingBlocks.Domain` |
| `<Module>.Application` | Kendi Domain'i, `BuildingBlocks.Application`, ihtiyaç duyduğu diğer modüllerin yalnız `Contracts` projeleri; DI uzantıları için sınırlı ASP.NET Core (HTTP, Identity veya EF tipi kullanmaz) |
| `<Module>.Infrastructure` | Kendi Application/Domain/Contracts'ı, `BuildingBlocks.Infrastructure` |
| `<Module>.Api` | Kendi Application/Contracts projeleri, `BuildingBlocks.Web`, teknik ortak sabit/arayüz için `BuildingBlocks.Application`; istek doğrulaması için sağlayıcı modülün yalnız `Contracts` projesi. HTTP request/response ve request→command/query mapping'i buradadır. HTTP request/response Domain entity'si veya Domain enum'u taşımaz |
| `<Module>.Contracts` | BCL ve kararlı teknik primitive'ler; Domain/Application/Infrastructure/EF/AspNetCore yok |
| Host | `BuildingBlocks.Web`, modül Api ve Infrastructure composition projeleri; modül iç use case veya veri tipleri yok. Bootstrap, `Host/Api/Modularity/IModule` ve açık `ModuleRegistry` üzerinden yürütülür. |
| Host/Infrastructure (`PersonalHub.Infrastructure`) | `BuildingBlocks.Application`, `BuildingBlocks.Infrastructure`, `Users.Contracts` (UserClock). Teknik kesişen altyapı bileşenleri (`UserClock`, `UniqueConstraintViolationInterceptor`) barındırır; modül DbContext'i taşımaz |

- Modül başka modülün Domain, Application, Infrastructure veya Api projesine referans vermez. Proje referansı allowlist'i derleme zamanında sınırdır; architecture testleri kuralları ayrıca doğrular.
- **Identity ve Users persistence:** Identity verisi (`PersonalHubUser`, `RefreshToken`, `AuthDbContext`) `Auth.Infrastructure` içine, kullanıcı tercihleri (`UserPreferences`, `UsersDbContext`) `Users.Infrastructure` içine taşındı ([ADR 0010](../adr/0010-auth-module-extraction.md)). Merkezi `PersonalHubDbContext` kaldırıldı.
- Host, `Host/Api/Modularity/IModule` sözleşmesini uygulayan adapter'ları açık `ModuleRegistry` listesinde tutar. Adapter'ın `RegisterServices` metodu ilgili modülün public kayıt girişlerini katman bazında ve açıkça çağırır: `Add<Module>ModuleApi()`, `Add<Module>ModuleApplication()` ve mevcutsa `Add<Module>ModuleInfrastructure(...)`. API kayıt metodu Application veya Infrastructure kayıtlarını zincirleme çağırmaz. Application DI yalnız handler/use-case validator kayıtlarını; API DI endpoint keşfi ve HTTP request validator kayıtlarını; Infrastructure DI repository, DbContext ve adaptör kayıtlarını yapar. Infrastructure projesi olmayan modül için yapay DI katmanı oluşturulmaz. `MapEndpoints` yalnız o modülün public endpoint eşleme girişini çağırır. Modül altyapısı ayrı bir `Add<Module>ModuleInfrastructure(configuration, environment)` girişine sahipse aynı adapter onu da çağırır. Modül assembly'leri otomatik keşfedilmez; modül içindeki mevcut `IEndpoint` assembly taraması kendi API sınırında kalır. `IModule` Host'a özgüdür; `BuildingBlocks` içine veya modüller arası iletişim sözleşmesine dönüştürülmez.
- Handler, repository implementasyonu, DbContext ve minimal API endpoint sınıfı varsayılan `internal`'dır; MVC controller'ı keşfedilebilmesi için `public` olur. Host'a açık yalnız modül bootstrap ve HTTP kayıt girişleri; başka modüle açık yalnız Contracts tipleridir. Aynı modülün Api assembly'sine internal erişim gerekirse yalnız o assembly `InternalsVisibleTo` listesinde bulunur.
- Contracts entity, repository, `IQueryable`, EF tipi veya HTTP controller içermez. Sadece başka modülün gerçekten tükettiği senkron arayüz, ID tabanlı model ve integration event bulunur. HTTP request/response yalnız dış modül tarafından da tüketilecekse Contracts'a alınır.

## 3. Domain

`<Module>.Domain` içinde aggregate, entity, value object, domain service, domain event ve repository portu sahibinin kavramına göre gruplanır. Aggregate root repository arayüzü `Abstractions/` altındadır; port yalnız modülün kendi Infrastructure'ı implemente eder. Uygulama/read portları ihtiyaç halinde Application'dadır.

`BuildingBlocks.Domain` içinde yalnız ADR 0009'daki `Entity<TId>`, `AggregateRoot<TId>`, record `ValueObject`, `IDomainEvent` ve ADR 0015'teki `IdGenerator` gibi gerçek ortak davranış bulunur. Tipli kimlikler (`<Ad>Id`) modülün Domain'inde `internal` tanımlanır, converter'ları modülün `Infrastructure/Persistence` klasöründedir; BuildingBlocks'a veya Contracts'a konmaz. Audit/sahiplik alanları ortak tabana zorla eklenmez. EF Core, ASP.NET Core, başka modül entity'si ve repository'si Domain'e giremez.

## 4. Application

```text
<Module>.Application/
  Commands/<UseCase>/       Command, handler, validator
  Queries/<UseCase>/        Query, handler, validator, response/projection
  Abstractions/             modülün kendi portları (gerekliyse)
  Mapping/                  modül içi mapping
  DependencyInjection.cs    bu modülün açık DI kaydı
```

Use case'ler dikey dilimdir; command/query ve handler aynı use case klasöründe yaşar, teknik `Handlers/`, `Validators/`, `Services/` kovaları açılmaz. Typed dispatcher `BuildingBlocks.Application`'dadır; MediatR yoktur. Dispatcher ve handler kaydı açık, modül başına yapılır. Beklenen hata `Error` taşıyan `UseCaseException` ile fırlatılır; modül kodları `<Module>Errors` sınıfında toplanır, durum kodu ve kullanıcı metni host tarafından üretilir ([ADR 0012](../adr/0012-use-case-error-channel-and-messages.md)). Handler ve message tipleri `internal`; yalnız kendi `.Api` assembly'si friend erişimiyle kullanır, başka modül bunlara referans veremez. Repository implementasyonu veya `DbContext` referansı yoktur.

## 5. Infrastructure ve API

- Her `<Module>.Infrastructure` kendi DbContext, `Persistence/Configurations`, migration seti ve repository implementasyonlarına sahiptir. DbContext/repository `internal` olur; tek public giriş modül kaydıdır. Migration başka modülün tablosuna veya snapshot'ına sahip çıkmaz.
- Her modülün tabloları kendi şemasındadır; şema adı küçük harf `snake_case`'dir (`budget.*`, `books.*`, `daily_timeline.*`, `recurring_plans.*`, `study_sessions.*` gibi) ve her DbContext kendi şemasındaki `__EFMigrationsHistory` tablosunu kullanır. Modüller arası foreign key, navigation, cross-context join ve repository çağrısı yoktur. Başka modülün kimliği yalnız ID olarak taşınır; okuma ihtiyacı Contracts arayüzü veya modülün dışa açık read modeliyle çözülür.
- Her `<Module>.Api` kendi HTTP endpoint/controller ve request/response tiplerine sahiptir. Endpoint bind/authorize → command/query oluşturma → handler/dispatcher çağrısı → HTTP sonucu akışında kalır; EF, transaction ve iş kuralı taşımaz. Request/response tipleri endpoint ile aynı `Endpoints/<UseCase>/` klasöründedir. Request → command/query alan eşlemesi endpoint metodunun içinde açıkça yapılır; ayrı mapping sınıfı/dosyası veya `ToCommand()` / `ToQuery()` metodu kullanılmaz. Application HTTP request tipini görmez. Request/response Domain entity'si veya Domain enum'u taşımaz.
- Host route/pipeline/auth composition'ını yürütür; iş modülünün endpoint detayını veya iç handler listesini bilmez.
- Integration event gerekiyorsa yayımlayan modülün Infrastructure'ı aynı DbContext transaction'ında outbox yazar. Consumer idempotent olmalıdır. Mevcut senkron akış sırf mimari için asenkronlaştırılmaz.

## 6. BuildingBlocks ve merkezi paket yönetimi

`Directory.Build.props`, `Directory.Packages.props`, `global.json` ve `dotnet-tools.json` mevcut konumunda (`apps/api`) kalır; bütün yeni projeler aynı merkezi sürüm yönetimini kullanır. Ücretli/ticari lisanslı paket eklenmez. BuildingBlocks'a modül isimleri, iş enum'ları, ürün use case'i veya modüller arası repository eklenmez. Ortak tip ancak en az iki modül tarafından gerçekten kullanılan, teknik ve kararlıysa buraya taşınır.

## 7. Modül envanteri ve geçiş bağımlılıkları

Güncel main'deki başlangıç modülleri: Activity, Books, Budget, DailyTimeline, Dashboard, Exams, Export, Goals, Health, Islam, Language, RecurringPlans, Sports, StudySessions, Tech ve Users (eski adıyla UserModules; kullanıcı tercihleri de bu modüle dahildir). Identity iş modülü değil platform yeteneğidir; hedef host/platform sınırı geçiş envanterinde ayrıca ele alınır.

Auth modülü `src/Modules/Auth` altında dört projeyle çıkarıldı ([ADR 0010](../adr/0010-auth-module-extraction.md)): `Auth.Api` `Endpoints/AuthEndpoints.cs` altında 12 Minimal API endpoint'i, HTTP request kayıtları ve hız sınırı politikaları; `Auth.Application` on bir use case (Register, Login, GoogleSignIn, RefreshSession, Logout, LogoutAll, ForgotPassword, ResetPassword, ConfirmEmail, ResendConfirmation, GetCurrentUser), portlar (`IAccountStore`, `IAccountSignIn`, `IAccountSecurity`, `IAccountCodes`, `IAccountEmails`, `IAuthTokens`, `IRefreshTokenStore`, `IGoogleIdTokenValidator`), Identity'den bağımsız sözleşmeler ve yapılandırma tipleri; `Auth.Infrastructure` portların Identity/EF uygulamaları, token servisleri, Google doğrulaması, e-posta kuyruğu/taşıyıcıları, JWT bearer ve development guest şeması; `Auth.Contracts` şimdilik boş (envanter parity). Identity persistence (`PersonalHubUser`, `RefreshToken`, DbContext eşlemeleri, migration'lar) `src/Host/Infrastructure` altındaki `PersonalHub.Infrastructure` projesinde platform sınırında kalır; bu iş şema ve migration'a dokunmadı. `ICurrentUser`, `HttpCurrentUser` ve `MissingUserIdentityException` modül dışı (cross-cutting) kalır.

Mevcut kodda gözlenen çapraz modül kullanımları geçiş sırasını belirlemek için başlangıç verisidir; yeni referans izni değildir:

| Tüketen | Sağlayıcı/sınır | Yapılacak |
|---|---|---|
| Books, Exams, Goals, Islam, Language, Sports, StudySessions, Tech | Activity / StudySessions | Oturum yazma portunun gerçek sahibini belirle; yalnız sağlayıcı Contracts'ı kullan. |
| Dashboard, Export | Activity | Okuma modellerini ID tabanlı ve dar Contracts arayüzüne taşı. |
| Dashboard, Export | Exams | Sınav neti kuralı için sağlayıcı modülün read contract'ını kullan. |
| Goals | Sports | Spor ilerleme sorgusunu Sports.Contracts üzerinden sağla. |
| DailyTimeline, RecurringPlans | Birbirleri | Mevcut karşılıklı bağımlılık proje çıkarımından önce tek yönlü sözleşme veya host orchestration ile kırılmalı. |

`ModuleType`, `SessionModule` ve `PlanContent` gibi mevcut ortak business tiplerinin BuildingBlocks'a taşınması otomatik değildir; her biri sahibi modül ve tüketici Contracts'ı belirlenerek ele alınır. Bu geçiş kararları ve sıra [ADR 0009](../adr/0009-module-project-boundaries.md) ile #288'de izlenir.

## 8. Architecture ve modül testleri

`PersonalHub.Architecture.Tests` projesi `apps/api/tests/` altında, normal test projesinden ayrı tutulur ve merkezi sürüm yönetimindeki mevcut ArchUnitNET paketini kullanır. Geçiş süresince proje referans allowlist'i ile Application modüllerinin bilinen çapraz bağımlılık envanteri denetlenir; listedeki çapraz modül kenarları geçicidir ve proje çıkarımı sırasında yalnız sağlayıcının `Contracts` referansına dönüştürülür. Modül projeleri çıkarıldıkça kurallar yeni `Contracts`, public surface, Host bootstrap ve modül başına Infrastructure sınırlarını fiilen denetleyecek biçimde genişletilir. Kurallar en az şunları doğrular:

- Her proje yalnız ADR 0009'daki referans allowlist'ine uyar; modül bağımlılığı yalnız `*.Contracts` üzerinden geçer.
- Domain, EF Core/AspNetCore ve başka modül assembly'lerine bağımlı değildir.
- Contracts, entity/repository/handler/EF tiplerini dışarı açmaz; modülün public surface'i izin listesiyle sınırlıdır.
- Host yalnız `Add<Module>Module` ve HTTP girişlerini (`Add<Module>ModuleApi` veya `Map<Module>Endpoints`) çağırır.
- Her modülün Infrastructure'ı yalnız kendi DbContext ve şemasına erişir.

Modül birim testleri Domain/Application davranışını, entegrasyon testleri kendi Infrastructure/DbContext'ini sınar. Testler geçiş boyunca korunur; yeni architecture test kapsamı proje çıkarımıyla birlikte adım adım eklenir. Kullanıcının mevcut maliyet kısıtı nedeniyle GitHub Actions workflow'u bu standardın parçası olarak açılmaz.

## 9. Geçiş ve EF kuralı

Her modül ayrı issue, worktree, dal ve PR ile çıkarılır; bir PR tek modül veya tek teknik yapı taşını kapsar. Önce Contracts/bağımlılık yönü, sonra proje ayırımı, en son gerekiyorsa fiziksel tablo/şema migration'ı yapılır. API route/JSON/status ve veriler her aşamada korunur. Geriye uyumlu olmayan API değişikliği, DB şeması, migration/snapshot ve yeni bağımlılık mevcut onay kuralına tabidir.

Her DbContext'in ayrı migration assembly/klasörü ve snapshot'ı olur. EF entity veya schema taşıyan issue'da `ef-migration` skill'i kullanılır; güncel Context snapshot doğrulama adımları modül başına tekrar edilir. Eski migration dosyaları geriye dönük yeniden yazılmaz (tek seferlik onaylı istisna: merkezi `PersonalHubDbContext` kaldırıldıktan sonra #648'de bütün modül DbContext'leri temiz `InitialCreate` baseline'ına sıfırlandı). Proje klasörü taşınırken migration dosyaları içerik, dosya adı ve migration ID değişmeden projeyle birlikte taşınır; bu yeniden yazım sayılmaz. Assembly/namespace yeniden adlandırma ayrı onay gerektirir; onaylanırsa yalnız dosyalardaki `namespace` satırı yeni assembly adına göre güncellenir, `Up`/`Down` gövdesi ve migration ID değişmez. Migration üretimi, veri kopyalama, geri alma ve üretime dağıtım planı issue'da açıkça yazılır. Bir modülün geçişi tamamlanmadan eski ve yeni context aynı tabloyu eşzamanlı sahiplenmez.

Yalnız CLR namespace/assembly değişiminde şema aynı kalmalıdır: `has-pending-model-changes` sonucu temiz olmalı; `SnapshotProbe` migration'ının `Up`/`Down`'ı boş olmalı ve EF'in ürettiği snapshot düzenlenmiş snapshot ile entity adları/blok sıralaması dışında eşleşmelidir. Probe dosyaları silinir, snapshot doğrulanmış kopyadan geri yüklenir ve probe commit edilmez. Gerçek schema/table taşımasında bu boş-probe şartı uygulanmaz; beklenen `Up`/`Down` ve SQL veri koruma, kilitlenme, rollback ve expand-contract açısından incelenir.
