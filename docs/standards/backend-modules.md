# Backend Modül ve Klasör Standardı

_PersonalHub API (`apps/api`) · Sürüm 1.0 · 18 Ekim 2026_

Bu doküman bir tipin **hangi projede, hangi klasörde ve hangi namespace'te** duracağının tek kaynağıdır. Mimari ilkeler (katman yönü, DDD, CQRS) `docs/backend-architecture.md`'de, inceleme kuralları `docs/rules/dotnet10-backend-refactor-kural-seti.md`'dedir. Klasör, dosya, namespace ve modüller arası erişim konusunda bu dokümanlar çelişirse **bu doküman geçerlidir**; diğerleri buraya yönlendirir.

Proje yapısı değişmez: tek modüler monolit, dört proje (`Api`, `Application`, `Domain`, `Infrastructure`) ve `Tests`. Modüller ayrı proje değil, her katmanda aynı adı taşıyan klasörlerdir (bkz. Bölüm 7).

## 1. Temel kurallar

| ID     | Kural                                                                                                                                                                                                                                                                                                        |
| ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| YER-01 | **Namespace = proje adı + klasör yolu.** `PersonalHub.Application/Modules/Budget/Commands/CreateEntry/` → `PersonalHub.Application.Modules.Budget.Commands.CreateEntry`. `.editorconfig`'te IDE0130 uyarı olarak zorlanır.                                                                                   |
| YER-02 | **Bir dosya = bir üst düzey tip; dosya adı = tip adı.** Küçük DTO'lar dahil. İstisna: aynı dosyadaki `private`/`file` iç tipler. Meziantou MA0048 bunu ölçer (`dotnet build apps/api/PersonalHub.slnx -c Release` çıktısında 18 Ekim 2026 itibarıyla 418 uyarı); modül aşamaları bu sayıyı sıfıra indirir.   |
| YER-03 | **Modül adı her katmanda aynıdır.** `Domain/Budget`, `Application/Modules/Budget`, `Infrastructure/Repositories/Budget`, `Infrastructure/Data/Configurations/Budget`. Modül listesi Bölüm 7'dedir.                                                                                                           |
| YER-04 | **Tip türüne göre değil, sahibine göre yerleş.** `Entities/`, `Enums/`, `DTOs/`, `Interfaces/`, `Validation/` gibi tür klasörleri yalnızca bu dokümanın açıkça izin verdiği yerlerde vardır. Bir modüle ait her tip o modülün klasöründedir.                                                                 |
| YER-05 | **Çöp kutusu klasör yok.** `Common`, `Helpers`, `Utils`, `Managers`, `Services`, `Shared`, `Misc` kullanılmaz. Modüller arası ortak tiplerin izinli tek yerleri: `Domain/SharedKernel/`, `Application/Abstractions/`, `Application/Exceptions/`, `Application/Time/` ve sahibi modülün `Contracts/` klasörü. |
| YER-06 | **Modül kökü boştur.** Modül klasörünün kökünde dosya durmaz; her dosya Bölüm 3'teki alt klasörlerden birindedir.                                                                                                                                                                                            |
| YER-07 | **Taşıma davranış değiştirmez.** Route, JSON alanı, durum kodu ve DB şeması taşıma sırasında değişmez. Tek gözlemlenebilir yan etki, namespace'i değişen sınıfların `ILogger` kategori adıdır (log filtreleri namespace bazlı değildir). EF entity'si taşıyan adımlar Bölüm 9'daki kurala uyar.              |
| YER-08 | **Tanımsız tip türü için yeni klasör açılmaz.** Bölüm 2–6'da yeri olmayan bir tip türü gerekiyorsa önce bu doküman güncellenir.                                                                                                                                                                              |

## 2. Domain (`PersonalHub.Domain`)

```text
PersonalHub.Domain/
  <Modül>/                  modülün entity, value object, enum, domain servisi ve exception'ları
    Book.cs                 aggregate root
    BookNote.cs             aggregate içi entity
    BookStatus.cs           modüle ait enum
  SharedKernel/             birden çok modülün paylaştığı domain tipleri
    ModuleType.cs
    PlanContent.cs
  Exceptions/               modülden bağımsız domain kuralı exception'ları
    DomainRuleViolationException.cs
    DuplicateEntityException.cs
```

- Entity, value object, enum, domain servisi, specification ve domain event aynı modül klasöründe, kavram adıyla durur (`BookReadingPolicy`, `ReadingSessionRecorded`). Ayrı `ValueObjects/`, `Enums/`, `Services/`, `Events/` klasörü açılmaz.
- `SharedKernel/` yalnızca **en az iki modülün (Domain veya Application katmanında) kullandığı** domain tipleri içindir. Tek modülün tipi oraya konmaz.
- Modüle özel domain exception'ı `Domain/<Modül>/` altında ve `DomainRuleViolationException`'dan türer; böylece `GlobalExceptionHandler` eşlemesi değişmez.
- Domain'de EF, ASP.NET Core veya Application referansı olmaz.

## 3. Application (`PersonalHub.Application`)

```text
PersonalHub.Application/
  Modules/<Modül>/
    Commands/<UseCase>/       <UseCase>Command.cs, <UseCase>CommandHandler.cs
    Queries/<UseCase>/        <UseCase>Query.cs, <UseCase>QueryHandler.cs
    Contracts/                modül dışına açılan her tip: request/response DTO'ları, projeksiyonlar,
                              request validator'ları, request arayüzleri ve bunların dönüşümleri
    Abstractions/             modülün portları (Infrastructure implement eder)
    Mapping/                  modül içi entity → DTO dönüşümleri
    Internal/                 2+ handler'ın paylaştığı modül içi uygulama mantığı
  Abstractions/               modüller arası ortak portlar (ITransactionRunner, IUserTimeZoneProvider)
  Exceptions/                 modülden bağımsız uygulama exception'ları (ConflictException, ForbiddenAccessException)
  Time/                       ortak zaman yardımcıları (PersonalHubTime)
```

| Ne                                                                                      | Nereye                                                                                        | Ad                                                                |
| --------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- | ----------------------------------------------------------------- |
| Durum değiştiren use case                                                               | `Commands/<UseCase>/`                                                                         | `CreateBookCommand`, `CreateBookCommandHandler`                   |
| Okuma use case'i                                                                        | `Queries/<UseCase>/`                                                                          | `GetBookByIdQuery`, `GetBookByIdQueryHandler`                     |
| HTTP request/response DTO'su, projeksiyon                                               | `Contracts/`                                                                                  | `CreateBookRequest`, `BookResponse`, `BookDetailProjection`       |
| Validator                                                                               | doğruladığı tipin yanında: request ise `Contracts/`, query/command ise kendi use case klasörü | `CreateBookRequestValidator`, `GetQuranReadingQueryValidator`     |
| Başka modülün de kullandığı tip (request arayüzü, ortak validator kuralı, DTO dönüşümü) | sahibi modülün `Contracts/` klasörü                                                           | `IPlanContentRequest`, `PlanContentRules<T>`, `PlanContentMapper` |
| Repository/reader portu                                                                 | `Abstractions/`                                                                               | `IBookRepository`, `IHealthSummaryReader`                         |
| Modül içi entity → DTO dönüşümü                                                         | `Mapping/`                                                                                    | `BookMapper` (static extension)                                   |
| Birden çok handler'ın kullandığı hesaplama/kurucu                                       | `Internal/` (erişim `internal`)                                                               | `RecurringPlanCalendar`                                           |
| Modüle özel uygulama exception'ı                                                        | `Application/Exceptions/`'daki bir tipten türeyerek `Internal/`                               | — (şu an yok)                                                     |

- `<UseCase>` klasör adı fiil + nesnedir ve `Command`/`Query` son eki taşımaz: `Commands/CreateBook/`, `Queries/GetBookById/`.
- `FluentValidationFilter` action argümanının tipine göre validator bulduğu için validator'ların çoğu request doğrular ve `Contracts/`'tadır. Bir query/command doğrudan doğrulanıyorsa (ör. `GetQuranReadingQuery`) validator'ı o use case klasöründedir. Validator adı her zaman `<DoğrulananTip>Validator`'dır.
- Saf iş kuralı `Internal/`'a değil, Domain'e (entity metodu veya domain servisi) gider. `Internal/` yalnızca uygulama düzeyi orkestrasyon içindir.
- `Mapping/` ile `Internal/` ayrımı: çıktısı DTO olan dönüşüm, kaç handler kullanırsa kullansın `Mapping/`'tedir (ör. `GoalProgressProjection`, `ExportSessionProjection`). `Internal/` DTO üretmeyen ve 2+ handler'ın paylaştığı hesaplama ve kurucular içindir (ör. `RecurringPlanCalendar`). Yalnızca tek bir handler'ın kullandığı DTO üretmeyen yardımcı, o handler'ın use case klasöründe durur (ör. `Sports/Commands/UpdateSportSession/SportActivityLog`); ikinci bir kullanıcı çıkarsa `Internal/`'a taşınır.
- Sabitler onları kullanan tipin içinde `const` olarak durur; birden çok tip kullanıyorsa sahibi modülde kavram adıyla bir static sınıf olur (`Domain/Books/BookLimits.cs`). `Constants.cs` gibi toplama dosyaları açılmaz.
- Handler ve validator DI kayıtları şimdilik `Api/DependencyInjection.cs` (`AddPersonalHubApplication`) içindedir. Modül başına kayıt metodu bu standardın kapsamında değildir.

## 4. Infrastructure (`PersonalHub.Infrastructure`)

```text
PersonalHub.Infrastructure/
  Data/
    PersonalHubDbContext.cs
    EfTransactionRunner.cs, SqlUserTimeZoneProvider.cs   ortak portların EF implementasyonları
    Configurations/<Modül>/   IEntityTypeConfiguration<T> sınıfları, entity başına bir dosya
    Identity/                 Identity persistence tipleri (PersonalHubUser, RefreshToken)
    Seeding/                  geliştirme verisi ve katalog seed'leri
    Migrations/               EF migration'ları (bkz. Bölüm 9)
  Repositories/<Modül>/       modül portlarının implementasyonları (Sql<Ad>Repository, Sql<Ad>Reader)
  <Konu>/                     EF dışı adapter'lar (dosya, e-posta, dış servis), konu adıyla; şu an yok
  DependencyInjection.cs
```

- Infrastructure yerleşimi, implement ettiği portun Application'daki yerini yansıtır: modül portu → `Repositories/<Modül>/`, ortak port → `Data/` (EF tabanlıysa) veya `<Konu>/`.
- EF konfigürasyonu `OnModelCreating` içinde büyümez. Her entity'nin `IEntityTypeConfiguration<T>` sınıfı `Data/Configurations/<Modül>/` altındadır; DbContext `ApplyConfigurationsFromAssembly` kullanır.
- Test dublörleri (`InMemory*Repository`) üretim projesinde durmaz; test projesine aittir.

## 5. Api (`PersonalHub.Api`)

```text
PersonalHub.Api/
  Program.cs, DependencyInjection.cs, PersonalHubDbContextFactory.cs   giriş noktaları
  Controllers/                <Kaynak>Controller.cs, modül başına bir veya daha fazla
  Configuration/              bir özelliğe bağlı olmayan host ayarlarının options sınıfları ve kayıt extension'ları
  ErrorHandling/              IExceptionHandler implementasyonları ve ProblemDetails yardımcıları
  Filters/                    MVC/endpoint filter'ları (FluentValidationFilter)
  Middleware/                 ASP.NET Core middleware'leri (RequestTelemetryMiddleware)
  Observability/              iz/korelasyon yardımcıları (RequestTraceId)
  HealthChecks/               IHealthCheck implementasyonları
  Identity/                   kimlik doğrulama ve hesap akışları (endpoint, token, e-posta, kendi options'ları)
```

- Controller'lar ince kalır ve route'ları değişmez. Controller adı route kaynağını izler; modül eşlemesi Bölüm 7'dedir.
- Exception → HTTP eşlemesi yalnızca `ErrorHandling/GlobalExceptionHandler`'dadır. Controller'da exception yakalanıp durum koduna çevrilmez.
- Middleware, filter ve health check yeni bir tane eklendiğinde de bu klasörlere gider; proje köküne dosya eklenmez.

## 6. Proje fark etmeksizin geçerli yerleşimler

| Ne                                 | Nereye                                                                                                                                               |
| ---------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| Options sınıfı                     | Onu kullanan özelliğin klasöründe (`Api/Identity/Auth/AuthOptions.cs`). Özelliğe bağlı olmayan host ayarı → `Api/Configuration/`.                    |
| `BackgroundService`/hosted service | Onu kullanan özelliğin klasöründe (`Api/Identity/Auth/Email/`). Özelliği olmayan → `Api/BackgroundServices/` (şu an yok).                            |
| `IServiceCollection` extension'ı   | Kaydettiği özelliğin klasöründe veya projenin `DependencyInjection.cs`'inde.                                                                         |
| Diğer extension method'lar         | Genişlettiği kavramın sahibinin yanında: mapping → `Mapping/` veya `Contracts/`, domain → `Domain/<Modül>/`. `Extensions/` klasörü açılmaz.          |
| Testler (mevcut)                   | `PersonalHub.Tests/<Modül>/` veya platform konusu (`Observability/`, `Auth/`); namespace klasörü izler. Kullanıcı tercihi gereği yeni test yazılmaz. |

## 7. Modül haritası

| Modül           | Domain tipleri                                                                                                                   | Controller                                                        | Repository                                                                         |
| --------------- | -------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| Activity        | — (StudySessions'ın okuma/yazma portunu paylaşır)                                                                                | —                                                                 | SqlStudySessionRepository                                                          |
| Books           | Book, BookNote, BookStatus                                                                                                       | BooksController                                                   | SqlBookRepository                                                                  |
| Budget          | BudgetEntry, BudgetScope, BudgetEntryType                                                                                        | BudgetController                                                  | SqlBudgetRepository                                                                |
| DailyTimeline   | DailyTimelineDay, DailyTimelineActivity, DailyTimelineActivityType, DailyTimelineActivityStatus, PlanTargetUnit                  | DailyTimelineController                                           | SqlDailyTimelineRepository                                                         |
| Dashboard       | —                                                                                                                                | DashboardController                                               | —                                                                                  |
| Exams           | ExamSubject, ExamTopic, ExamType, MockExam, MockExamScope, MockExamResult                                                        | ExamsController                                                   | SqlExamRepository                                                                  |
| Export          | —                                                                                                                                | ExportController                                                  | —                                                                                  |
| Goals           | Goal                                                                                                                             | GoalsController                                                   | SqlGoalRepository                                                                  |
| Health          | DailyStepCount, WeightMeasurement, HealthSettings                                                                                | HealthController                                                  | SqlHealthRepository, SqlHealthSummaryReader                                        |
| Islam           | IslamCategory, IslamTopic, IslamStudyNote, PrayerTrackingDay, QuranReadingProgressDay, QuranJuzCompletion                        | IslamController, PrayerTrackingController, QuranReadingController | SqlIslamRepository, SqlPrayerTrackingRepository, SqlQuranReadingProgressRepository |
| Language        | LanguageProfile, VocabularyCard, LanguageSkillType, ReviewResult                                                                 | LanguagesController                                               | SqlLanguageRepository                                                              |
| RecurringPlans  | RecurringPlan                                                                                                                    | RecurringPlansController                                          | SqlRecurringPlanRepository                                                         |
| Sports          | SportSession, PersonalRecord                                                                                                     | SportsController                                                  | SqlSportRepository                                                                 |
| StudySessions   | StudySession                                                                                                                     | SessionsController                                                | (Activity portu)                                                                   |
| Tech            | TechPhase, TechTopic, TechResource, TechTopicProgress, TechResourceProgress, TechPortfolioProject, TechTopicStatus, ResourceType | TechController                                                    | SqlTechRepository                                                                  |
| UserModules     | —                                                                                                                                | UserModulesController                                             | SqlUserModulesRepository                                                           |
| UserPreferences | —                                                                                                                                | UserPreferencesController                                         | SqlUserPreferencesRepository                                                       |

Ortak domain tipleri (`Domain/SharedKernel`): `ModuleType` (modül kimliği; `StudySession` entity'si ile Activity, Books, Dashboard, Exams, Export, Goals, Islam, Language, StudySessions ve Tech modüllerinde kullanılır), `PlanContent` (DailyTimeline ve RecurringPlans).

### Modüller arası erişim

Bir modül başka modülün yalnızca `Contracts/` ve `Abstractions/` tiplerini kullanabilir; `Commands/`, `Queries/`, `Mapping/` ve `Internal/` modül dışına kapalıdır. İzinli bağımlılıklar aşağıdaki listedir; listede olmayan bir bağımlılık bu doküman güncellenmeden yazılmaz.

| Tüketen                                                           | Kullandığı                                               | Neden                                                                                                                             |
| ----------------------------------------------------------------- | -------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| Books, Exams, Goals, Islam, Language, Sports, StudySessions, Tech | Activity (`IStudySessionRepository`)                     | çalışma oturumu kaydı ortak entegrasyon sınırıdır                                                                                 |
| Dashboard, Export                                                 | Activity                                                 | modüller arası okuma modelleri                                                                                                    |
| Goals                                                             | Sports (`Abstractions/ISportRepository`)                 | spor hedeflerinin ilerlemesi spor seanslarından hesaplanır (Aşama 11'de görünür oldu; önce `Application/Interfaces` arkasındaydı) |
| RecurringPlans                                                    | DailyTimeline (`Contracts/`)                             | plan içeriği sözleşmeleri ve gün DTO'su                                                                                           |
| DailyTimeline                                                     | RecurringPlans (`Abstractions/IRecurringPlanRepository`) | günü tekrarlayan planlardan üretmek                                                                                               |

DailyTimeline ↔ RecurringPlans karşılıklı bağımlılığı bilinçlidir ve yalnızca `Contracts/`/`Abstractions/` üzerinden kalmalıdır. Bugün iki ihlal vardır ve Aşama 16–17'de giderilir: `RecurringPlanChangeResultBuilder`, DailyTimeline'ın `GetDailyTimelineDayQueryHandler.ToDto` metodunu çağırıyor; `PlanContentMapper`, `PlanContentRules<T>` ve `IPlanContentRequest` DailyTimeline modül kökünde duruyor.

## 8. Bilinçli istisnalar

- `Infrastructure/Data/Migrations/`: Migration dosyaları taşınmaz ve yeniden adlandırılmaz.
- `Api` kökündeki üç giriş noktası (`Program.cs`, `DependencyInjection.cs`, `PersonalHubDbContextFactory.cs`). Design-time factory, EF araçları Api'yi startup projesi olarak kullandığı için Api'dedir.
- Kimlik (`Api/Identity`) bir iş modülü değil, platform özelliğidir; Application modülü yoktur.

## 9. Geçiş planı

Geçiş modül modül, her aşama ayrı dal ve PR olarak yapılır. Aşamalar davranış değiştirmez (`refactor`). Yeni test yazılmaz; doğrulama build ve aşağıdaki kontrollerle yapılır. Bu aşamalar, `docs/backend-architecture.md` §9–10'daki "yalnızca klasör görünümü için taşıma yapma" kuralının planlı istisnasıdır; plan dışı toplu taşıma yapılmaz.

**Her aşamanın doğrulama listesi:**

1. `apps/api` içinde `dotnet build PersonalHub.slnx -c Release` hatasız; uyarı sayısı artmaz, IDE0130 sıfır kalır, MA0048 azalır.
2. `apps/api` içinde `dotnet format whitespace|style PersonalHub.slnx --verify-no-changes`.
3. Route ve DTO alan adları değişmedi (controller diff'i yalnızca `using` satırları).
4. EF entity'si taşındıysa: aşağıdaki EF kuralı.

**EF entity'si taşıyan aşamalar:** `PersonalHubDbContextModelSnapshot.cs` entity'leri CLR tam adıyla tutar (ör. Aşama 10'da `"PersonalHub.Domain.Entities.Book"` → `"PersonalHub.Domain.Books.Book"`). Namespace değişince snapshot'taki bu adlar yeni namespace'e güncellenir; eski migration'ların `.Designer.cs` dosyalarına dokunulmaz: her Designer kendi `TargetModel`'ini string adlarla kurar ve kendi içinde tutarlıdır; geri alma ve script üretimi yalnızca ilgili migration'ın kendi modelini kullanır. Snapshot bir migration dosyası olduğu için bu adımı içeren her PR açıkça kullanıcı onayı ister.

`dotnet ef migrations has-pending-model-changes` CLR adı değişikliğini **görmez** (Aşama 1'de snapshot eski adları taşırken de "değişiklik yok" dedi); yalnızca şema farkını yakalar. Bu yüzden snapshot düzenlemesi şöyle doğrulanır (komutlar `apps/api` içinden, çalışan Debug API'ye çarpmamak için `--configuration Release` ile):

1. `dotnet ef migrations has-pending-model-changes --project PersonalHub.Infrastructure --startup-project PersonalHub.Api --configuration Release` → "No changes" (şema farkı yok).
2. Düzenlenmiş snapshot'ın bir kopyası alınır; `dotnet ef migrations add SnapshotProbe ...` ile deneme migration'ı üretilir.
3. Deneme migration'ının `Up`/`Down` gövdeleri boş olmalı ve EF'in yeniden yazdığı snapshot, düzenlenmiş kopyayla birebir aynı olmalıdır (satır sonları hariç).
   - EF snapshot'ta entity'leri CLR adına göre sıralar; namespace değişince entity bloğunun yeri değişebilir (Aşama 2'de Goal bloğu). Fark yalnızca bu taşımaysa EF'in yazdığı snapshot alınır, eski snapshot ile farkın "ad değişikliği + blok taşıması" olduğu doğrulanır ve 2–3. adımlar tekrarlanır.
4. Deneme migration dosyaları silinir, snapshot kopyadan geri konur. Deneme migration'ı asla commit edilmez.

### Aşama 0 — Ortak yapılar (PR #16)

- Api: `GlobalExceptionHandler` → `ErrorHandling/`, `FluentValidationFilter` → `Filters/` (namespace düzeltmesi), `RequestTelemetryMiddleware` → `Middleware/`, `DatabaseReadinessHealthCheck` → `HealthChecks/`.
- Application: ortak portlar `ITransactionRunner`, `IUserTimeZoneProvider` → `Application/Abstractions/`.
- Infrastructure: `DevelopmentDataSeeder`, `ExamCurriculumCatalog` → `Data/Seeding/`.
- `.editorconfig`: IDE0130 (namespace = klasör) uyarı seviyesinde. Aşama 0 sonunda IDE0130 uyarısı sıfırdır.
- Taşınan tipleri kullanan test dosyalarında yalnızca `using` satırları güncellendi.
- Dokümanlar bu standarda yönlendirildi; çelişen klasör tarifleri kaldırıldı.

### Aşama 1 — Araç ve Identity persistence (PR #17)

- `dotnet-ef` 10.0.12 yerel aracı (`dotnet-tools.json`, Microsoft, MIT; EF Core paketleriyle aynı sürüm) eklendi.
- `PersonalHubUser`, `RefreshToken` → `Data/Identity/` (namespace `PersonalHub.Infrastructure.Data.Identity`); snapshot'taki 8 CLR adı güncellendi (kullanıcı onayıyla). Deneme migration'ı boş çıktı ve EF'in ürettiği snapshot düzenlemeyle birebir aynıydı.

### Aşama 2…18 — Modüller

Tamamlananlar:

- **Aşama 2 — Goals (PR #18):** `Goal` → `Domain/Goals/`; `IGoalRepository` → `Abstractions/`; `GoalProgressProjection` (Goal → `GoalDto` dönüşümü) → `Mapping/`; `GoalDtos.cs` beş dosyaya bölündü; `SqlGoalRepository` → `Repositories/Goals/`; Goal EF konfigürasyonu `Data/Configurations/Goals/GoalConfiguration.cs`'e çıkarıldı ve DbContext `ApplyConfigurationsFromAssembly` kullanmaya başladı. MA0048 209 → 204.
- **Aşama 3 — UserPreferences (PR #19):** `IUserPreferencesRepository` → `Abstractions/`; `UserPreferencesDtos.cs` dört dosyaya bölündü; `SqlUserPreferencesRepository` `Data/` altından `Repositories/UserPreferences/` altına taşındı. Domain tipi ve EF konfigürasyonu olmadığı için snapshot değişmedi. MA0048 204 → 200.
- **Aşama 4 — UserModules (PR #20):** handler'lar kendi use case klasörlerine (`Queries/GetUserModules/`, `Commands/UpdateUserModules/`) taşındı ve diğer modüllerle tutarlı olsun diye `GetUserModulesQuery`/`UpdateUserModulesCommand` tipleri eklendi; `IUserModulesRepository` → `Abstractions/`; `ModuleCatalog`, `ModuleDefinition`, `ModulePreference` (HTTP yanıtında ve Infrastructure'da kullanıldıkları için) ve controller dosyasının içinde tanımlı olan `UpdateUserModulesRequest` → `Contracts/`; `SqlUserModulesRepository` → `Repositories/UserModules/`. JSON sözleşmesi ve route değişmedi; snapshot değişmedi. MA0048 200 → 197.
- **Aşama 5 — Activity + StudySessions (PR #21):** `StudySession` → `Domain/StudySessions/`; `ModuleType` → `Domain/SharedKernel/` (ilk SharedKernel tipi); Activity portu `IStudySessionRepository` → `Activity/Abstractions/`, aynı dosyadaki `StudySessionModuleSummary` ve `StudySessionDashboardData` → `Activity/Contracts/`; `StudySessionDtos.cs` üç dosyaya bölündü; `SqlStudySessionRepository` → `Repositories/Activity/`; StudySession EF konfigürasyonu `Data/Configurations/StudySessions/` altına çıkarıldı. Snapshot'ta StudySession adı güncellendi ve blok EF sırasına taşındı (kullanıcı onayıyla; deneme migration'ı boş, snapshot birebir aynı). Taşınan tipleri kullanan test dosyalarında yalnızca `using` satırları güncellendi. MA0048 197 → 192. **Ertelenen:** `InMemoryStudySessionRepository` ve `InMemorySportRepository` test dublörleri hâlâ `Infrastructure/Repositories/` altında; test projesine taşınmaları test kodunu değiştirdiği için kullanıcı tercihi gereği bekliyor.
- **Aşama 6 — Budget (PR #22):** `BudgetEntry` ve iki enum'u (`BudgetScope`, `BudgetEntryType`; eski `BudgetEnums.cs` bölündü) → `Domain/Budget/`; `CreateEntry`, `UpdateEntry`, `DeleteEntry` → `Commands/`, `GetEntries` → `Queries/`; `IBudgetRepository` → `Abstractions/`; `BudgetEntryRequestValidator` modül kökünden `Contracts/`'a; `BudgetDtos.cs` iki dosyaya bölündü; `SqlBudgetRepository` → `Repositories/Budget/`; BudgetEntry EF konfigürasyonu `Data/Configurations/Budget/` altına çıkarıldı. Snapshot'ta BudgetEntry adı güncellendi ve blok EF sırasına taşındı (kullanıcı onayıyla; deneme migration'ı boş, snapshot birebir aynı). MA0048 192 → 188.
- **Aşama 7 — Health (PR #24):** `HealthEntities.cs` bölündü; `DailyStepCount`, `WeightMeasurement`, `HealthSettings` → `Domain/Health/`; `IHealthRepository`, `IHealthSummaryReader` → `Abstractions/`; `SqlHealthRepository`, `SqlHealthSummaryReader` → `Repositories/Health/`; üç entity'nin EF konfigürasyonu `Data/Configurations/Health/` altına çıkarıldı (HealthSettings'teki tam nitelikli `Domain.Entities.HealthSettings.DefaultStepGoal` kısa ada indi). Snapshot'ta üç entity adı güncellendi ve bloklar EF sırasına taşındı (kullanıcı onayıyla; deneme migration'ı boş, snapshot birebir aynı). MA0048 188 → 185.
- **Aşama 8 — Export (PR #25):** `ExportSessionProjection` (oturumları `ExportSessionDto`/`ExportSummaryDto`'ya dönüştüren iç yardımcı) modül kökünden `Mapping/`'e; `ExportDtos.cs` iki dosyaya bölündü. Domain tipi ve EF konfigürasyonu yok, snapshot değişmedi. MA0048 185 → 183.
- **Aşama 9 — Dashboard (PR #26):** `Application/DTOs/DashboardDtos.cs` (5 tip, yalnızca Dashboard handler'ı kullanıyor) → `Modules/Dashboard/Contracts/`, dosya başına bir tip; gereksiz `Domain.Enums` using'leri düştü. Domain tipi ve EF konfigürasyonu yok, snapshot değişmedi. MA0048 183 → 178.
- **Aşama 10 — Books (PR #27):** `BookEntities.cs` bölündü; `Book`, `BookNote`, `BookStatus` → `Domain/Books/`; `Application/DTOs/BookDtos.cs` (9 tip) → `Books/Contracts/`, dosya başına bir tip; `Application/Interfaces/IBookRepository.cs` → `Books/Abstractions/`; `BookDetailProjection` modül kökünden `Mapping/`'e; `Application/Validation/RequestValidators.cs` içindeki dört Book validator'ı → `Books/Contracts/` (Sports validator'ları kendi aşamasına kadar orada kaldı); `SqlBookRepository` → `Repositories/Books/`; Book ve BookNote EF konfigürasyonları `Data/Configurations/Books/` altına çıkarıldı. Snapshot'ta iki entity adı güncellendi ve bloklar EF sırasına taşındı (kullanıcı onayıyla; deneme migration'ı boş, snapshot birebir aynı). MA0048 178 → 163.
- **Aşama 11 — Sports (PR #28):** `SportEntities.cs` bölündü; `SportSession`, `PersonalRecord` → `Domain/Sports/`; `Application/DTOs/SportDtos.cs` (11 tip) → `Sports/Contracts/`, dosya başına bir tip; `Application/Interfaces/ISportRepository.cs` → `Sports/Abstractions/`; `SportSessionProjection` → `Mapping/`; `SportActivityLog` (spor seansını Activity günlüğüyle eşitleyen, DTO üretmeyen yardımcı; yalnızca `UpdateSportSession` kullanıyor) modül kökünden o use case klasörüne taşındı ve erişimi `internal` oldu; Goals → Sports bağımlılığı §7 tablosuna eklendi; son iki validator `RequestValidators.cs`'ten `Sports/Contracts/`'a taşındı ve boşalan dosya silindi; `SqlSportRepository` → `Repositories/Sports/`; iki entity'nin EF konfigürasyonu `Data/Configurations/Sports/` altına çıkarıldı. Snapshot'ta iki entity adı güncellendi ve bloklar EF sırasına taşındı (kullanıcı onayıyla; deneme migration'ı boş, snapshot birebir aynı). Taşınan tipleri kullanan 3 test dosyasında yalnızca `using` satırları güncellendi. MA0048 163 → 148. `InMemorySportRepository` test dublörü ertelenmiş haliyle yerinde.
- **Aşama 12 — Language (PR #30):** `LanguageEntities.cs` ve `LanguageEnums.cs` bölündü; `LanguageProfile`, `VocabularyCard`, `LanguageSkillType`, `ReviewResult` → `Domain/Language/`; sekiz komut klasörü `Commands/`, iki sorgu klasörü `Queries/` altına alındı; use case klasörlerindeki request validator'ları doğruladıkları request'lerin yanına, `Contracts/`'a taşındı; `DeleteLanguageProfile.cs` (2 tip) komut ve handler olarak bölündü; `UpdateLanguageProfile.cs` (5 tip) bölündü: request, `UpdatedLanguageProfileDto` ve validator `Contracts/`'a, komut ve handler use case klasöründe kaldı; port dosyasındaki `VocabularyCardCounts` projeksiyonu `Contracts/`'a, `ILanguageRepository` `Abstractions/`'a; `VocabularyCardDtoFactory` → `Mapping/`; `LanguageDtos.cs` yedi dosyaya bölündü; `SqlLanguageRepository` → `Repositories/Language/`; iki entity'nin EF konfigürasyonu `Data/Configurations/Language/` altına çıkarıldı. Snapshot'ta iki entity adı güncellendi ve bloklar EF sırasına taşındı (kullanıcı onayıyla; deneme migration'ı boş, snapshot birebir aynı). Taşınan tipleri kullanan 3 test dosyasında yalnızca `using` satırları güncellendi. MA0048 148 → 129.
- **Aşama 13 — Tech (PR #31):** `TechEntities.cs` (6 tip) ve `TechEnums.cs` bölündü → `Domain/Tech/`; `...Command`/`...Query` son ekli on use case klasörü son eksiz adlarla `Commands/`, `Queries/` altına alındı; parametre alan on handler'a diğer modüllerle tutarlı olsun diye Command/Query tipleri eklendi (gövdeler parametre açma dışında aynı, controller çağrıları `new ...Command(...)` oldu); `ITechRepository` → `Abstractions/`; `TechDtos.cs` on dosyaya bölündü; validator'lardaki kendi namespace'ine verilen gereksiz `using` kaldırıldı; `SqlTechRepository` → `Repositories/Tech/`; altı entity'nin EF konfigürasyonu (ilişkiler dahil) `Data/Configurations/Tech/` altına çıkarıldı. Snapshot'ta altı entity adı (ilişki referanslarıyla birlikte 16 geçiş) güncellendi ve bloklar EF sırasına taşındı (kullanıcı onayıyla; deneme migration'ı boş, snapshot birebir aynı). MA0048 129 → 111.
- **Aşama 14 — Exams (PR #32):** `ExamEntities.cs` ve `MockExam.cs` (içindeki `MockExamScope` enum'u dahil) bölündü → `Domain/Exams/`; `ExamType` enum'u da `Domain/Exams/`'e (enum'u yalnızca Exams kullanıyor; DailyTimeline, RecurringPlans, UserPreferences ve plan/gün entity'lerindeki `ExamType` aynı adlı `string` özellik olduğu için SharedKernel ölçütü sağlanmıyor); `Commands/` kökündeki `CreateMockExamCommandHandler` → `Commands/CreateMockExam/` (iki test dosyası handler'ı doğrudan çağırdığı için imzası değişmedi; Command tipi eklenmesi test kodunu değiştireceğinden ertelendi); `IExamRepository` → `Abstractions/`; `ExamDtos.cs` yedi, `MockExamDtos.cs` beş dosyaya bölündü; `MockExamDtoFactory` → `Mapping/` (modülün kendi controller'ı da kullanıyor); split dosyalara taşınan gereksiz `using FluentValidation` satırları düştü; `SqlExamRepository` → `Repositories/Exams/`; dört entity'nin EF konfigürasyonu (ilişki ve navigation ayarları dahil) `Data/Configurations/Exams/` altına çıkarıldı. Snapshot'ta dört entity adı güncellendi ve bloklar EF sırasına taşındı (kullanıcı onayıyla; deneme migration'ı boş, snapshot birebir aynı). Taşınan tipleri kullanan test dosyalarında yalnızca `using` satırları güncellendi. MA0048 111 → 94. **Ayrı iş:** `ExamsController` `IExamRepository`'yi doğrudan enjekte ediyor (ARC-05, ince controller); bir sorgu handler'ına taşınması davranış/DI değişikliği olduğu için bu aşamaya alınmadı.
- **Aşama 15 — Islam:** `IslamEntities.cs` (4 tip) bölündü, `QuranJuzCompletion` ve `QuranReadingProgressDay` ile birlikte `Domain/Islam/`'a; karma `Notes/`, `Topics/`, `RecordSession/`, `Summary/` klasörleri dosya dosya `Commands/<UseCase>/` ve `Queries/<UseCase>/` altına dağıtıldı; bu klasörlerdeki request validator'ları `Contracts/`'a; `GetQuranReadingStartQueryHandler.cs` içindeki `QuranReadingStartDto` `Contracts/`'a; `IslamDtos.cs` yedi dosyaya bölündü; `IIslamRepository` → `Abstractions/`. Ortak klasörlerde kalan son tipler de modüle alındı: `Application/DTOs/PrayerTrackingDtos.cs` ve `QuranReadingDtos.cs` → `Contracts/` (dosya başına bir tip), `Application/Interfaces/IPrayerTrackingRepository` ve `IQuranReadingProgressRepository` → `Abstractions/`, `Application/Validation` içindeki request validator'ları `Contracts/`'a, query validator'ları (`GetPrayerTrackingQueryValidator`, `GetQuranReadingQueryValidator`) doğruladıkları sorgunun use case klasörüne. Böylece `Application/DTOs`, `Application/Interfaces` ve `Application/Validation` tamamen boşaldı. Üç repository → `Repositories/Islam/`; altı entity'nin EF konfigürasyonu `Data/Configurations/Islam/` altına çıkarıldı. Snapshot'ta altı entity adı güncellendi ve bloklar EF sırasına taşındı (kullanıcı onayıyla; deneme migration'ı boş, snapshot birebir aynı). Test dosyalarına dokunulmadı. MA0048 94 → 73.

Her modül aşaması aynı dört adımı izler:

1. **Domain:** modülün tipleri `Domain/<Modül>/` altına, dosya başına bir tip olacak şekilde; ortak tipler `Domain/SharedKernel/`'a; snapshot adları güncellenir.
2. **Application:** `Commands/`, `Queries/`, `Contracts/`, `Abstractions/`, `Mapping/`, `Internal/` düzeni; modüle ait tipler `Application/DTOs`, `Application/Interfaces`, `Application/Validation` klasörlerinden modüle taşınır; çok tipli DTO dosyaları bölünür.
3. **Infrastructure:** repository → `Repositories/<Modül>/`; modülün EF konfigürasyonu `OnModelCreating`'den `Data/Configurations/<Modül>/` altına çıkarılır.
4. **Doğrulama:** yukarıdaki liste.

Sıra, küçük ve neredeyse uyumlu modüllerden büyük ve dağınık olanlara doğrudur:

| Aşama | Modül                    | Başlıca sapmalar                                                                                                                                                                                                                                                                   |
| ----- | ------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 2     | Goals                    | **Tamamlandı** (yukarıdaki not). Önceki sapmalar: port ve projeksiyon modül kökündeydi; `GoalDtos.cs` 5 tipti                                                                                                                                                                      |
| 3     | UserPreferences          | **Tamamlandı** (yukarıdaki not). Önceki sapmalar: port modül kökündeydi; `UserPreferencesDtos.cs` 4 tipti; repository `Data/` altındaydı                                                                                                                                           |
| 4     | UserModules              | **Tamamlandı** (yukarıdaki not). Önceki sapmalar: handler'lar ve port modül kökündeydi; `ModulePreference.cs` 3 tipti; repository `Data/` altındaydı                                                                                                                               |
| 5     | Activity + StudySessions | **Tamamlandı** (yukarıdaki not; test dublörü taşıması ertelendi). Önceki sapmalar: `IStudySessionRepository.cs` 3 tipti; `StudySession` ve `ModuleType` tür klasörlerindeydi                                                                                                       |
| 6     | Budget                   | **Tamamlandı** (yukarıdaki not). Önceki sapmalar: use case klasörleri `Commands/Queries` dışındaydı; validator ve port kökteydi                                                                                                                                                    |
| 7     | Health                   | **Tamamlandı** (yukarıdaki not). Önceki sapmalar: portlar kökteydi; `HealthEntities.cs` 3 tipti                                                                                                                                                                                    |
| 8     | Export                   | **Tamamlandı** (yukarıdaki not). Önceki sapmalar: projeksiyon kökteydi; `ExportDtos.cs` 2 tipti                                                                                                                                                                                    |
| 9     | Dashboard                | **Tamamlandı** (yukarıdaki not). Önceki sapma: DTO'lar `Application/DTOs/DashboardDtos.cs` içindeydi (5 tip)                                                                                                                                                                       |
| 10    | Books                    | **Tamamlandı** (yukarıdaki not). Önceki sapmalar: DTO'lar `Application/DTOs`, port `Application/Interfaces`, validator'lar `Application/Validation` altındaydı; projeksiyon kökteydi; `BookEntities.cs` 2 tipti                                                                    |
| 11    | Sports                   | **Tamamlandı** (yukarıdaki not; test dublörü taşıması ertelendi). Önceki sapmalar: DTO'lar `Application/DTOs/SportDtos.cs` (11 tip), port `Application/Interfaces`, validator'lar `Application/Validation` altındaydı; kökte iki dosya vardı                                       |
| 12    | Language                 | **Tamamlandı** (yukarıdaki not). Önceki sapmalar: use case klasörleri `Commands/Queries` dışındaydı; `UpdateLanguageProfile.cs` 5 tipti; DTO factory kökteydi                                                                                                                      |
| 13    | Tech                     | **Tamamlandı** (yukarıdaki not). Önceki sapmalar: use case klasörleri `...Command`/`...Query` son ekliydi ve `Commands/Queries` dışındaydı; handler'larda Command/Query tipi yoktu; `TechDtos.cs` 10, `TechEntities.cs` 6 tipti                                                    |
| 14    | Exams                    | **Tamamlandı** (yukarıdaki not; CreateMockExam için Command tipi ertelendi). Önceki sapmalar: `Commands/` kökünde gevşek dosya vardı; `ExamDtos.cs`/`MockExamDtos.cs` çok tipliydi                                                                                                 |
| 15    | Islam                    | **Tamamlandı** (yukarıdaki not). Önceki sapmalar: `Notes/`, `Topics/`, `RecordSession/`, `Summary/` klasörleri `Commands/Queries` dışındaydı; Prayer/Quran DTO, port ve validator'ları `Application/DTOs`, `Interfaces`, `Validation` altındaydı                                   |
| 16    | RecurringPlans           | kökte 7 dosya (calendar, mapper, DTO, validator, client id); `PlanContent` → SharedKernel; `RecurringPlanChangeResultBuilder`'ın DailyTimeline query handler'ına doğrudan çağrısı `Contracts/` dönüşümüne çevrilir                                                                 |
| 17    | DailyTimeline            | kökte DTO, validator, port ve plan içerik sözleşmeleri (`PlanContentMapper`, `PlanContentRules<T>`, `IPlanContentRequest` → `Contracts/`); `Commands/Queries` alt klasörsüz dosyalar                                                                                               |
| 18    | Kapanış                  | boşalan `Domain/Entities`, `Domain/Enums` klasörleri silinir (`Application/DTOs`, `Interfaces`, `Validation` Aşama 15'te boşaldı ve kaldırıldı); Goals validator'larındaki kendi namespace'ine verilen gereksiz `using` kaldırılır; kalan istisna yoksa IDE0130 hataya yükseltilir |

Bir modül aşaması ürün işiyle çakışırsa ürün işi önce gelir; aşama o modülün değişiklikleri birleştikten sonra yapılır.
