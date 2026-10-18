# PersonalHub API — Refactor İnceleme Raporu

*Kural seti: .NET 10 Backend Refactor Kural Seti v1.0 · Kapsam: `apps/api` · Tarih: 18 Ekim 2026 · Kod değiştirilmedi.*

Biçim: `[KURAL-ID][önem] dosya:satır — sorun — önerilen düzeltme — risk`. Yollar `apps/api`'ye göredir; `root/` repo kökünü gösterir. Önem: K = kritik, Y = yüksek, O = orta. Sıralama kural setindeki önceliği izler (PKG, SEC → REL, DATA → ARC, DDD → SOL, DRY, SPG → PERF → QLT), aynı grup içinde önem sırasıyla.

## 0. Envanter

- **Çözüm:** `PersonalHub.slnx`, 4 katman ve 1 test projesi. Referans grafiği doğru: Domain → (yok), Application → Domain, Infrastructure → Application, Api → Application + Infrastructure. Ters veya döngüsel referans yok.
- **Dispatch:** MediatR yok. Somut handler sınıfları `Api/DependencyInjection.cs` içinde tek tek kaydediliyor ve controller'a doğrudan enjekte ediliyor.
- **Paketler (CPM açık):** FluentValidation 12.1.1, MailKit 4.18.1, EF Core/ASP.NET 10.0.12, Meziantou.Analyzer, xunit 2.9.3. Toplam 116 transitif paket var.
- **Zafiyet ve kullanım dışı:** `--vulnerable` temiz. `--deprecated` yalnızca `xunit` 2.x'i (Legacy) ve onun transitiflerini gösteriyor.
- **Build:** 0 hata. Tekilleştirilmiş yaklaşık 900 analyzer uyarısı var: MA0004 433, MA0048 209, MA0016 83, MA0006 50, MA0051 12, CA2208 5, CA1848 6, CS8604 2.
- **Testler:** 72/72 geçti (Release). Kapsam raporu yok.
- **Ortam notu:** Debug build, çalışan `PersonalHub.Api` sürecinin DLL kilidi yüzünden kopyalama adımında başarısız oldu; derleme ve test Release ile yapıldı. Docker build ve SQL Server'a karşı migration çalıştırılmadı. İlgili bulgular kod okumasıyla doğrulandı.

## 1. Paket ve lisans (PKG)

Ticari veya ücret modeline geçmiş bir paket **yok**: MediatR, AutoMapper, MassTransit, FluentAssertions, Polly, Verify, Duende, EPPlus, QuestPDF ve ImageSharp kullanılmıyor. Newtonsoft.Json yalnızca transitif geliyor (`EF Core Design`, `Microsoft.NET.Test.Sdk`), uygulama kodunda kullanılmıyor. FluentValidation (Apache-2.0) ve MailKit/MimeKit (MIT) ücretsiz.

- [PKG-03][Y] root/ — `packages.lock.json` yok, `RestorePackagesWithLockFile` kapalı, CI'da `--locked-mode` yok — Lock file'ı açın ve CI restore'una `--locked-mode` ekleyin — Risk: düşük.
- [PKG-08][Y] root/.github/workflows/ci.yml:23-25 — `--vulnerable`, `--deprecated` ve lisans taraması CI kapısı değil; NU1901–NU1904 uyarıları hata sayılmıyor (`TreatWarningsAsErrors=false`) — Bu adımları ekleyin, `WarningsAsErrors` içine `NU1901;NU1902;NU1903;NU1904` yazın — Risk: düşük.
- [PKG-05][O] root/ — `nuget.config` ve Package Source Mapping yok — nuget.org için `packageSourceMapping` ekleyin — Risk: yok.
- [PKG-06][O] PersonalHub.Application.csproj — `FluentValidation.DependencyInjectionExtensions` Application'da kullanılmıyor (kayıt Api'de yapılıyor) — Referansı Api'ye taşıyın — Risk: yok.
- [PKG-06][O] PersonalHub.Tests.csproj — `xunit` 2.9.3 NuGet'te Legacy olarak işaretli — `xunit.v3`'e geçin — Risk: düşük.
- [PKG-07] Uyumlu: Domain'in paket bağımlılığı yok; Application yalnızca FluentValidation'a bağlı, EF ve AspNetCore yok.

## 2. Güvenlik (SEC)

- [SEC-05/SEC-08][Y] PersonalHub.Api/Program.cs:123-127, Identity/Auth/AuthServiceCollectionExtensions.cs:118-120 — `UseForwardedHeaders` yok, ama container düz HTTP :5000 sunuyor ve önünde TLS sonlandıran bir proxy olmalı. Bu durumda HSTS ve HTTPS yönlendirme çalışmaz. Rate limit `RemoteIpAddress`'e göre bölündüğü için tüm kullanıcılar proxy IP'sinin tek kovasını paylaşır (20 deneme / 10 dk): tek bir kişi herkesin girişini kilitleyebilir — `ForwardedHeadersOptions` + KnownProxies tanımlayın ve pipeline'da ilk olarak `UseForwardedHeaders()` çağırın — Risk: düşük; yanlış KnownProxies IP sahteciliğine izin verir.
- [SEC-02][Y] Application/Modules/Exams/Commands/CreateMockExamCommandHandler.cs:13-22 + Infrastructure/Repositories/SqlExamRepository.cs:27-32 — `GetSubjectByIdAsync` tüm kullanıcıların kişisel konularını (`OwnerUserId`) yüklüyor. Bir kullanıcı başka bir kullanıcının kişisel konu id'sini denemesine bağlayıp konunun adını okuyabilir (IDOR) — Konu filtresi `OwnerUserId == null || OwnerUserId == userId` ekleyin — Risk: düşük.
- [SEC-01][O] root/.env.example:3 — Somut bir SA parolası commit edilmiş ve docker-compose bunu aynen kullanıyor. Yalnızca yerelde (127.0.0.1), ama tekrar kullanılabilir bir varsayılan — Yer tutucu koyun; bu parolayla çalışmış örnekleri döndürün (rotate). Geçmişte başka sır bulunmadı — Risk: yok.
- [SEC-02/CFG-04][O] root/docker-compose.yml:28 — Compose `ASPNETCORE_ENVIRONMENT=Development` ile çalışıyor. Bu, guest-header kimlik doğrulamasını (`X-PersonalHub-Guest`), otomatik migration'ı ve rastgele JWT anahtarını açar. Compose barındırma için kullanılırsa kimlik doğrulama atlatılabilir — Development'ı `docker-compose.override.yml`'e alın — Risk: düşük.
- [SEC-05][O] PersonalHub.Api/appsettings.json:34 — `AllowedHosts: "*"` — Üretimde gerçek host adlarını yazın — Risk: düşük.
- [SEC-04][O] PersonalHub.Api/Program.cs:26-36 — DataProtection anahtarları diskte şifrelenmeden duruyor — `ProtectKeysWith*` kullanın ya da volume şifrelemesine güvenin — Risk: düşük.
- [SEC-08][O] Application/Validation/RequestValidators.cs:36 — Huawei içe aktarımında `Activities` için üst sınır yok; her öğe birkaç sorgu ve SaveChanges çalıştırıyor (bkz. DATA-01) — `Must(c => c.Count <= 500)` ekleyin — Risk: düşük.
- [SEC-08][O] PersonalHub.Api/Program.cs:152 — Yalnızca iki auth rate-limit policy'si var; veri ve export uçları için global veya kullanıcı başı bir limiter yok — `GlobalLimiter` ekleyin — Risk: düşük.
- **Uyumlu:** FallbackPolicy kimlik istiyor ve `AllowAnonymous` gerekçeli. Diğer sorgular `currentUser.Id` ile filtreleniyor (IDOR yok). Ham SQL yok. Parola için Identity PasswordHasher ve 12 karakter politikası var. JWT 15 dk, HS256 sabit, issuer/audience doğrulanıyor. Refresh token hash'li saklanıyor, rotasyonlu ve yeniden kullanım tespiti var. CORS açık bir origin listesiyle sınırlı. Güvenlik başlıkları tanımlı. Hassas veri loglanmıyor. BinaryFormatter yok.

## 3. Güvenilirlik (REL), konfigürasyon (CFG), gözlemlenebilirlik (OBS)

- [REL-02/OBS-01][Y] PersonalHub.Api/GlobalExceptionHandler.cs:31-34 — 500 yolunda `LogError` exception nesnesi olmadan çağrılıyor; .NET 10'da middleware de ayrıca loglamıyor. Sonuç: **üretim hatalarının stack trace'i hiçbir yerde kalmıyor** — `logger.LogError(exception, ...)` — Risk: düşük.
- [REL-01/DDD-10/API-02][Y] GlobalExceptionHandler.cs:20-29 + ~150 `throw new KeyNotFound/Argument/InvalidOperationException` (örn. Controllers/ExamsController.cs:65, Infrastructure/Repositories/SqlTechRepository.cs:51-109) — İş hataları exception ile ifade ediliyor. Framework'ten gelen `ArgumentException`'lar 400'e dönüşüp gerçek hataları gizliyor. Domain kural ihlalleri (`InvalidOperationException`, örn. Book.StartNewReadingCycle, ExamSubject.AddTopic, TechPhase.AddTopic) **500** dönüyor — `DomainException`/`NotFoundException` hiyerarşisi kurun (veya `Result` kullanın), yalnızca bunları 400/404/409/422'ye eşleyin — Risk: orta; durum kodları değişebilir, önce karakterizasyon testi yazılmalı.
- [CFG-01][Y] Identity/Auth/AuthServiceCollectionExtensions.cs:16-33,62-82; Infrastructure/DependencyInjection.cs:27 — Auth, Jwt, RefreshToken, Google ve Email ayarları `configuration.Get<T>()` ile okunup elle kontrol ediliyor ve ham singleton olarak kaydediliyor — `AddOptions<T>().Bind().ValidateDataAnnotations().ValidateOnStart()` + `IOptions<T>` — Risk: düşük–orta; auth testleri mevcut.
- [REL-03][Y] Identity/Auth/Email/AccountEmailQueue.cs:58-75, EmailTransports.cs:12-24 — SMTP gönderimi tek deneme yapıyor ve kuyruk bellekte. Geçici bir hata veya restart, parola sıfırlama kodunu sessizce kaybettiriyor — `Microsoft.Extensions.Resilience` ile sınırlı retry + jitter ekleyin; gerekirse kalıcı outbox — Risk: düşük.
- [REL-02][O] DatabaseReadinessHealthCheck.cs:26-29 — Çıplak `catch` exception'ı atıyor — `HealthCheckResult.Unhealthy("...", ex)` — Risk: yok.
- [REL-02][O] Infrastructure/Data/SqlUserModulesRepository.cs:20-23 — `JsonException` yutuluyor ve kullanıcının modül tercihleri sessizce varsayılana dönüyor — En azından uyarı logu yazın — Risk: düşük.
- [REL-02/OBS-01][O] Identity/Auth/Email/AccountEmailQueue.cs:15-21,69-73 — Kuyruk dolunca e-postalar sessizce düşüyor (`DropWrite` + yok sayılan `TryWrite`), hata logunda yalnızca exception tipi var — Düşenleri loglayın veya metrik tutun, exception'ı loglayın — Risk: yok.
- [REL-03/DATA-09][O] Infrastructure/DependencyInjection.cs:30 — `EnableRetryOnFailure` yok — Açın; bunu yaparsanız `EfTransactionRunner`'ı `CreateExecutionStrategy().ExecuteAsync` ile sarmak gerekir — Risk: orta.
- [REL-05][O] AccountEmailQueue.cs:56-75 — Graceful shutdown'da kuyrukta kalan e-postalar boşaltılmıyor — `StopAsync` içinde kısa bir timeout'la boşaltın — Risk: düşük.
- [REL-07/DDD-09][O] Controllers/HealthController.cs:19-20 (`DateTime.Today`, sunucu saati), SportsController.cs:69, EmailTransports.cs:32, MockExamDtos.cs:38, RecordLanguageSessionRequestValidator.cs:17 + Domain varsayılanları (bkz. DDD-09) — `TimeProvider` ve `IUserTimeZoneProvider` kullanın — Risk: düşük.
- [CFG-01][O] Program.cs:85-103 — CORS seçenekleri doğrulanıyor ama policy ikinci bir ham `GetSection` okumasından kuruluyor — Policy'yi doğrulanmış `IOptions<FrontendCorsOptions>`'tan kurun — Risk: düşük.
- [CFG-03][O] Api/DependencyInjection.cs:94 + Program.cs:67 — `GlobalExceptionHandler` iki kez kaydediliyor — Birini silin — Risk: yok.
- [OBS-02][O] Program.cs:22-23 — OpenTelemetry yok, log formatı JSON değil ve scope taşımıyor — OTel (AspNetCore, HttpClient, SqlClient) + `AddJsonConsole(IncludeScopes)` — Risk: düşük.
- [OBS-03][O] appsettings.json:2-6 — `Microsoft.EntityFrameworkCore` Information seviyesinde; üretimde her SQL komutu loglanıyor — `Warning` yapın — Risk: yok.
- [API-02][O] GlobalExceptionHandler.cs:23,45-52 — 409 için `Type` alanı 500 bölümüne düşüyor. BCL'nin dosya/ACL hatalarında da fırlattığı `UnauthorizedAccessException` 401'e eşleniyor — `409 => "15.5.10"` ekleyin; 401 için özel bir `UnauthenticatedException` kullanın — Risk: yok.
- **Uyumlu:** `.Result`, `.Wait()` ve `async void` yok. `new HttpClient` yok. 98 action'ın hepsi `CancellationToken` alıp aşağı geçiriyor. `/health/live` ve `/health/ready` ayrı. Captive dependency yok. `#if DEBUG` yok. Nullable açık.

## 4. Veri erişimi (DATA)

- [EK-1][K] Infrastructure/Data/Migrations/20261013180830_AddUserSpecificTechProgress.cs:16-24 — `TechTopics.Status` ve `TechResources.IsCompleted` `LegacyShared*` adıyla yeniden adlandırılmış. Bu kolonlar InitialSchema'da `NOT NULL` ve varsayılansız tanımlı (InitialSchema.cs:300,323), sonraki hiçbir migration bunları kaldırmıyor ve model artık bu kolonları bilmiyor. **SQL Server'da yeni TechTopic veya TechResource eklemek "Cannot insert NULL" ile 500 vermeli.** Testler SQLite'ta modelden şema kurduğu için bu yakalanmıyor. Gerçek DB'de doğrulanmadı — Kolonları kaldıran (veya nullable/default yapan) bir contract migration ekleyin — Risk: düşük.
- [DATA-01][K] Application/Modules/Language/GetProfiles/GetLanguageProfilesQueryHandler.cs:23-26 — N+1: her profil için tüm kartlar yükleniyor, sonra yalnızca sayılıyor — Tek bir `GroupBy(LanguageCode)` sayım projeksiyonu — Risk: düşük.
- [DATA-01][K] Application/Modules/Books/Queries/GetLibrarySummary/GetLibrarySummaryQueryHandler.cs:17-21 — N+1: her kitap için notlar ayrı sorgulanıyor — Tek bir `BookId IN (...)` sorgusu — Risk: düşük.
- [DATA-01][K] Application/Modules/Exams/Commands/CreateMockExamCommandHandler.cs:11-13 — N+1: sonuç başına tracked + Include sorgusu (100'e kadar) — Farklı subject id'lerini tek sorguda çekin — Risk: düşük.
- [DATA-01/DATA-03][K] Sports/Commands/ImportHuaweiActivities/ImportHuaweiActivitiesCommandHandler.cs:250-265 + RecordSportSession/RecordSportSessionCommandHandler.cs:23-50 — Her aktivite için 2-4 SaveChanges ve tüm rekorların yüklenip bellekte `FirstOrDefault` ile aranması — Varlıkları önce oluşturun, rekorları bir kez hesaplayın, tek SaveChanges yapın — Risk: orta; HuaweiImportTransactionTests var.
- [DATA-03][Y] 13 `Sql*Repository`'nin tamamı (örn. SqlBookRepository.cs:33-57, SqlStudySessionRepository.cs:103,133) — Repository metotları kendi içinde SaveChanges çağırıyor; tek bir use case 3-4 SaveChanges yapıyor (RecordReadingSessionCommandHandler.cs:49-71) — Unit of work kurun: repository yalnızca Add/Remove yapsın, handler bir kez SaveChanges çağırsın — Risk: orta.
- [DATA-02][Y] Okumalar tracked: SqlStudySessionRepository.cs:26-32, SqlSportRepository.cs:17-23,52-58, SqlBookRepository.cs:17-23,60-66, SqlGoalRepository.cs:17-23, SqlRecurringPlanRepository.cs:10-20, SqlTechRepository.cs:30-37,125-131, SqlIslamRepository.cs:17-22 — `AsNoTracking` veya DTO projeksiyonu kullanın — Risk: düşük; çağıranın sonucu değiştirip değiştirmediğini kontrol edin.
- [DATA-02][Y] Tümünü yükleyip bellekte filtreleme: GetExamAnalyticsQueryHandler.cs:33-39, ExportSessionProjection.cs:65-67, RecordReadingSessionCommandHandler.cs:27-30, GetSportsAnalytics:136 / GetSportsSummary:12 / GetSportsCalendar:15, GetIslamSummaryQueryHandler.cs:51-69, GetTechRoadmapSummaryQueryHandler.cs:14-19, SqlStudySessionRepository.cs:84-86 (streak için tüm geçmiş) — Where, tarih penceresi ve Sum/Count işlemlerini SQL'e taşıyın; streak'e sınırlı bir pencere verin — Risk: düşük–orta; saat dilimi gruplaması korunmalı.
- [DATA-04][Y] PersonalHubDbContext.cs:330 — Concurrency token yalnızca DailyTimelineDay'de var. Book, BudgetEntry, Goal, MockExam, PrayerTrackingDay ve RecurringPlan'da eşzamanlı güncellemeler sessizce kayboluyor — `rowversion` ekleyin (409 eşlemesi zaten var) — Risk: düşük; migration gerekir.
- [DATA-05][Y] PersonalHubDbContext.cs:48-411 — Tüm konfigürasyon OnModelCreating içinde (365 satır, dosya 413 satır) — Varlık başına bir `IEntityTypeConfiguration<T>` + `ApplyConfigurationsFromAssembly` — Risk: düşük; snapshot diff'i boş olmalı.
- [DATA-05][Y] PersonalHubDbContext.cs — Yaklaşık 30 string alanda `HasMaxLength` yok ve bunlar `nvarchar(max)` oluyor: StudySession.Notes, Book.Isbn/Category/Summary, BookNote.Content, TechResource.Url, IslamStudyNote.Content vb. — Validator'larla uyumlu uzunluklar verin — Risk: orta; mevcut veri kırpılabilir, önce kontrol edin.
- [DATA-05][Y] PersonalHubDbContext.cs:110-190,211-216,312-318 — Books, Goals, SportSessions, PersonalRecords, LanguageProfiles, VocabularyCards, IslamStudyNotes ve TechPortfolioProjects'te UserId indeksi yok; BookNotes.BookId'de de yok. LanguageProfiles'ta `(UserId, LanguageCode)` unique değil (check-then-insert yarışı). Satır 103'teki indeks satır 104'ün öneki, yani gereksiz — Gerçek sorgulara göre indeks ekleyin — Risk: düşük.
- [DATA-03][O] SqlBookRepository.cs:47-48 + PersonalHubDbContext.cs:128-132 — BookNote'un Book'a FK'si yok; notlar yüklenip RemoveRange ile siliniyor — FK + cascade veya `ExecuteDeleteAsync` — Risk: düşük; önce yetim kayıtlar temizlenmeli.
- [DATA-07][Y] Aynı migration:16-24 + root/.github/workflows/ci.yml — `RenameColumn` geriye uyumlu değil; pipeline'da migration script'i veya bundle adımı yok — Expand-contract kullanın; CI'da `--idempotent` script veya `ef bundle` üretin — Risk: orta.
- [DATA-08][O] — Audit alanları (CreatedAt, UpdatedAt) elle ve tutarsız dolduruluyor — `SaveChangesInterceptor` + `TimeProvider` — Risk: düşük.
- **Uyumlu:** Ham SQL ve lazy-loading yok. `IQueryable` dışarı sızmıyor. Migrate yalnızca Development'ta çalışıyor. Decimal precision'lar açık. Enum'lar string olarak ve uzunluklu saklanıyor. RefreshToken işlemleri `ExecuteUpdate`/`ExecuteDelete` kullanıyor.

## 5. Mimari (ARC)

- [ARC-05][Y] Controllers/HealthController.cs:11-67 — Controller DbContext'i doğrudan kullanıyor, EF sorgusu ve upsert yapıyor, sihirli sınırlar ve `DateTime.Today` içeriyor, entity döndürüyor ve `BadRequest(string)` kullanıyor. Health modülünün Application katmanı yok — `Modules/Health` (handler, repository, validator) oluşturun — Risk: orta; test yok, önce karakterizasyon testi gerekir.
- [ARC-01/ARC-05][Y] Identity/Auth/RefreshTokenService.cs:25-116, AuthEndpoints.cs:58,92-135 — Api katmanında doğrudan DbContext kalıcılığı ve endpoint içinde hesap bağlama mantığı var — Refresh token store'u bir port arkasında Infrastructure'a, akışları application service'e taşıyın — Risk: orta; güvenlik açısından kritik, AuthFlowTests var.
- [ARC-05][Y] ExamsController.cs:22,45,104-105 (repository'yi doğrudan çağırıyor); SportsController.cs:69-73, BudgetController.cs:25-26, UserModulesController.cs:17,25 (varsayılanlar, 370 günlük kural, Guid parse ve `{error=...}` yanıtı controller'da) — Bu mantığı handler ve validator'a taşıyın — Risk: düşük.
- [ARC-03][Y] Application/{DTOs,Interfaces,Validation,Exceptions,Time}/ — Bunlar çöp kutusu klasörler; Book, Sport, Prayer ve Quran diğer modüllerden farklı yerleşmiş, RequestValidators.cs Sport ve Exam'i karıştırıyor — Dosyaları `Modules/<Feature>` altına taşıyın, ortak öğeleri BuildingBlocks'a koyun — Risk: düşük.
- [ARC-06][Y] Program.cs (171 satır), Api/DependencyInjection.cs:91-184 — Inline CORS, güvenlik başlığı middleware'i, dev seed ve InvalidModelState fabrikası Program.cs içinde. `AddPersonalHubApplication` Api projesinde duruyor — Modül başına `Add<Modül>Module()` ve extension metotlar yazın — Risk: düşük.
- [ARC-08][Y] PersonalHub.Tests — Mimari test yok — NetArchTest ile katman yönü, "Application/Domain'de EF/AspNetCore yok" ve "controller DbContext'e bağlı değil" kurallarını test edin — Risk: düşük.
- [ARC-07/API-07][Y] GetStudySessionsQueryHandler.cs:10, GetExamCurriculumQueryHandler.cs:8, ExamsController.cs:125,133, TechController.cs:80, HealthController.cs:16-26 — Entity'ler API'den dönüyor (`[JsonIgnore]` domain'e sızmış, ExamEntities.cs:12) — DTO + mapping extension — Risk: düşük–orta; JSON şeması değişebilir, onay gerekir.
- [ARC-04][O] SportDtos.cs (13 tip), TechDtos.cs (10), BookDtos.cs (9), RequestValidators.cs (7), MockExamDtos.cs (6), UpdateLanguageProfile.cs (5), *Entities.cs — Bir dosya = bir tip; `.editorconfig` ile IDE0130 ve dosya adı kuralını zorlayın (MA0048 209 uyarı) — Risk: düşük.
- [ARC-09][O] root/ — `global.json` yok — SDK'yı `rollForward: latestFeature` ile sabitleyin — Risk: yok.

## 6. Domain-Driven Design (DDD)

- [DDD-01][K] Domain/Entities/BookEntities.cs:7-20,64-68; StudySession.cs:7-29; SportEntities.cs:65-71 (PersonalRecord); TechEntities.cs:7-12,40-45,69-74,144-151; LanguageEntities.cs:7-18 — Anemik modeller: public setter var ve handler'lar nesneyi initializer ile kuruyor veya doğrudan değiştiriyor (CreateBook, CreateStudySession, RecordReadingSession, RecordSportSession, Tech handler'ları) — Private setter, `Create` factory ve davranış metotları (`PersonalRecord.TryImprove` vb.) — Risk: orta.
- [DDD-02][K] Domain/Entities/MockExam.cs:30-42,66-78 — Factory'ler boş userId veya başlık, negatif sayı, `wrongAnswerDivisor == 0` ve boş sonuç listesini kontrol etmiyor. CreateBookCommandHandler `TotalPages <= 0`'ı geçiriyor. `HealthSettings.Create` userId kontrol etmiyor — Guard'ları factory'ye koyun — Risk: düşük.
- [DDD-03][Y] DailyTimelineDay.cs:20,25; MockExam.cs:28; IslamEntities.cs:39; TechEntities.cs:12,45 — Koleksiyonlar mutable `List<>` olarak açık — Private alan + `IReadOnlyCollection` (ExamSubject örneğindeki gibi) — Risk: düşük.
- [DDD-03/DDD-05][Y] RecordSportSession, RecordReadingSession, RecurringPlanCommandHandler.cs:194-199 — Tek işlemde birden çok aggregate değişiyor ve yan etkiler (StudySession aynası) handler'da senkron çalışıyor; domain event yok — Domain event + aynı transaction'da dispatch, ya da açık bir unit of work — Risk: orta.
- [DDD-06][Y] SqlStudySessionRepository.cs:112-134 — Repository içinde ModuleType'a göre domain dallanması var ve RecordReadingSessionCommandHandler.cs:57-60 değişikliği iki kez uyguluyor. SqlTechRepository.cs:39-44,96-104 root yerine çocuk entity üzerinden çalışıyor — Handler tracked entity'yi yükleyip davranışı çağırsın, sonra kaydetsin — Risk: orta.
- [DDD-09][Y] BookEntities.cs:19,20,29,58,68; StudySession.cs:28-29; Goal.cs:14; SportEntities.cs:14,15,71; LanguageEntities.cs:17-18; IslamEntities.cs:127; TechEntities.cs:74,151 + ~25 `Guid.NewGuid` — Domain içinde saat ve id üretimi var — `now` ve id'yi parametre olarak geçirin (`Guid.CreateVersion7()`) — Risk: düşük.
- [DDD-04][Y] UserId her yerde `string` (Identity'de Guid), `Goal.PeriodType` "weekly"/"monthly" string'i, RecurringPlan.cs:28'de ExamType string, `LanguageProfile.CurrentLevel` string — Strongly-typed id ve enum/value object kullanın — Risk: **yüksek**; şema ve API değişir, onay gerekir.
- [DDD-07][O] GetDashboardSummaryQueryHandler.cs:122-123 ve ExportSessionProjection.cs:31-32 her zaman 4'e bölüyor, ExamAnalytics ve CreateMockExam LGS için 3 kullanıyor. **LGS kullanıcısı ekrandan ekrana farklı net görüyor.** Streak hesabı da iki yerde tekrar ediyor — `NetScore.For(examType)` domain servisi — Risk: düşük.
- [DDD-08][O] `StudySession` / `IStudySessionRepository` aslında genel bir aktivite günlüğü (`ForSport`) — `ActivityLogEntry` olarak yeniden adlandırın — Risk: orta.
- **Uyumlu:** BudgetEntry, Goal, SportSession, RecurringPlan, DailyTimelineDay, VocabularyCard, Health*, Quran*, PrayerTrackingDay ve ExamSubject private setter'lı ve guard'lı factory'lere sahip.

## 7. SOLID, DRY, spagetti (SOL, DRY, SPG)

- [SPG-02][Y] RecurringPlanCommandHandler.cs:13-231 — Tek sınıfta beş use case var. `UpdateFromAsync` 82 satır ve bool bayraklı bir karar ağacı. Idempotency bloğu kopyalanmış (31-38 / 80-87) — Use case başına handler, `RecurringSplitPolicy` domain servisi ve ortak `EnsureIdempotentAsync` — Risk: orta; iyi test kapsamı var.
- [SPG-02][Y] Uzun metotlar: GetDashboardSummaryQueryHandler.cs:23-156 (134 satır), GetTechRoadmapSummary:12-107 (96), GetIslamSummary:16-91 (76), RecordReadingSession:17-81 (65), GoalProgressProjection:21-81 (61), GetExamAnalytics (45/44) — Hesaplayıcı ve projeksiyon sınıflarına bölün — Risk: orta; bu alanlarda test yok.
- [SPG-01/SPG-02][Y] RecordSportSessionCommandHandler.cs:11-55 — 5 seviye iç içe blok; elle yazılan kontroller validator'la çelişiyor (validator 0 dakikaya izin veriyor, handler reddediyor); sihirli "km" birimi var — Domain metodu, tekrarlanan kontrolleri silin, `DistanceUnit` — Risk: düşük.
- [SOL-01][Y] ExamsController.cs:34-58 (11 ctor bağımlılığı), TechController.cs:20-30 (10) — Action başına `[FromServices]` kullanın veya controller'ı bölün — Risk: düşük.
- [SOL-02/SPG-03][Y] GetSportsAnalyticsQueryHandler.cs:18-27, GetExamAnalyticsQueryHandler.cs:25-30,64-83 — "daily/weekly/monthly/yearly" sihirli string'i birçok yerde switch ediliyor ve varsayılanlar tutarsız (Sports yearly, Exams daily) — `Timeframe` enum + strategy — Risk: düşük.
- [DRY-01][Y] ExamsController.cs:63,75,91,103,119 — `Enum.TryParse<ExamType>` + throw bloğu 5 kez tekrarlanıyor — Route'ta enum binding — Risk: düşük.
- [DRY-01][Y] 47 adet `?? throw new KeyNotFoundException(...)`, mesajlar Türkçe ve İngilizce karışık — `NotFoundException.For<T>(id)` / `GetOwnedOrThrowAsync` — Risk: düşük.
- [DRY-01][Y] Goals: CreateGoal:33-36, UpdateGoal:17-20, GetGoal:14-17, GetGoals:14-17 — Aynı "oturumlar + spor + saat dilimi → projeksiyon" bloğu 4 kez var — `GoalProgressReader` — Risk: düşük.
- [DRY-03][O] BudgetEntryDto (3 kopya), LanguageProfileDto (2), IslamNoteDto (3), PrayerTrackingDayDto (2), ExamProgressDto (2), modül metadata sözlükleri (3) — Merkezi `ToDto` extension'ları ve tek bir `ModuleCatalog` — Risk: düşük.
- [DRY-01][O] RequestValidators.cs:8-30 (Create ve Update aynı), dil seviye dizisi (2 kopya), Goal "weekly"/"monthly" (3 kopya) — `Include()` ve domain sabitleri — Risk: düşük.
- [SPG-03][O] "Administrator" 9 yerde string olarak geçiyor (`AuthEndpoints.AdministratorRole` varken); "Europe/Istanbul" 6 yerde; 10 MB ve 30 sn değerleri Program.cs'te; sınav yanlış oranı handler'da — Sabitler veya Options sınıfları — Risk: düşük.
- [SPG-04][O] Domain/Entities/IslamEntities.cs:141-163 — `Update(...)` 13 bool parametre alıyor — `PrayerDayStatus` record'u — Risk: düşük.
- [SPG param][O] MockExam.cs:30 (11 parametre), :66 (10), BudgetEntry.cs:21 (9), SportEntities.cs:19 (8), UpdateTechTopicCommandHandler.cs:9 (6 primitive, command record yok) — Parametre record'ları — Risk: düşük.
- [SOL-04][O] ITechRepository (13 üye), ILanguageRepository (10), IStudySessionRepository (10, raporlama dahil) — Okuma ve yazma rol arayüzlerine bölün — Risk: düşük.
- [SOL-05][O] DailyTimelineActivityCommandHandlers.cs:26,41,92,104 ve RecurringPlanCommandHandler.cs:205 başka handler'ların static metotlarını çağırıyor. `PersonalHubTime` static ve varsayılan bir saat dilimi alıyor — `DailyTimelineProjection` + enjekte edilen `IUserClock` — Risk: düşük.
- [SPG-07][O] Handler soyutlaması olmadığı için decorator uygulanamıyor; `Ok(new { data = ... })` zarfı ~80 kez yazılmış; Quran ve Prayer controller'ları global filtreye rağmen elle doğrulama yapıyor — `ICommandHandler<,>` + decorator'lar ve bir zarf result filter'ı — Risk: düşük.
- [SPG-06][O] Infrastructure/Repositories/InMemorySportRepository.cs, InMemoryStudySessionRepository.cs yalnızca testlerde kullanılıyor ama üretim assembly'sinde duruyor. csproj'lar Directory.Build.props'taki ayarları tekrarlıyor — Testlere taşıyın, tekrarları silin — Risk: düşük.
- [SOL-06][O] 8 controller, 10 repository, DbContext ve 16 entity `sealed` değil — Varsayılan olarak sealed yapın — Risk: düşük.

## 8. API katmanı (API)

- [API-04][Y] GET /sessions (date olmadan), /books, /exams/{type}/mock-exams, /languages/{code}/cards, /goals, /recurring-plans, /islam/topics/{id}/notes — Sayfalama yok ve sınırsız — Keyset sayfalama + azami sayfa boyutu — Risk: orta; API sözleşmesi değişir, onay gerekir.
- [API-05][O] Create işlemleri 200 dönüyor (SportsController.cs:35, BudgetController.cs:39, ExamsController.cs:112,125,148, IslamController.cs:44, TechController.cs:65, LanguagesController.cs:29). Delete bazı yerlerde mesajla 200, bazılarında 204 dönüyor. `CreatedAtAction` liste ucunu gösteriyor — 201 + gerçek Location ve 204 kullanın — Risk: orta; breaking change, onay gerekir.
- [API-03][O] OpenAPI yalnızca Development'ta açık, "api/v1" her controller'da literal olarak yazılmış, sözleşme testi yok — Route sabiti + OpenAPI snapshot testi — Risk: düşük.
- [API-08][O] Response compression yok — Brotli/Gzip (json, csv) — Risk: düşük.
- **Uyumlu:** Global FluentValidation filtresi, RFC 9457 ProblemDetails + traceId, 30 sn request timeout ve 10 MB body limiti var.

## 9. Performans (PERF)

- [PERF-07][Y] Export/Queries/ExportAsCsv/ExportAsCsvQueryHandler.cs:14-38 + ExportController.cs:114,126-132 — Tüm geçmiş tracked olarak yükleniyor, StringBuilder'da kuruluyor ve `GetBytes` ile bir kez daha kopyalanıyor — `IAsyncEnumerable` + AsNoTracking projeksiyonla `Response.Body`'ye stream edin — Risk: düşük.
- [PERF-03][O] — Önbellek yok. `IUserTimeZoneProvider` 13 handler'da her istekte DB'ye gidiyor; global müfredatlar her özet çağrısında Include ile yeniden yükleniyor — `HybridCache` + yazma yollarında invalidation — Risk: düşük.
- [PERF-04][O] RequestTelemetryMiddleware.cs:22-26, GlobalExceptionHandler.cs:31-34 — Sıcak yolda `LoggerMessage` kullanılmıyor (CA1848) — `[LoggerMessage]` partial metotları — Risk: yok.
- [PERF-02][O] Identity/Auth/GoogleIdTokenValidator.cs:26-29 — `HttpDocumentRetriever` kendi HttpClient'ını kullanıyor, timeout yok — `IHttpClientFactory` named client — Risk: düşük.
- [PERF-06][O] GetDashboardSummaryQueryHandler.cs:92 her istekte `new CultureInfo("tr-TR")` ve metadata sözlüğü oluşturuyor; GetSportsAnalyticsQueryHandler.cs:171-216 dönem × oturum sayısı kadar saat dilimi dönüşümü yapıyor — Önce ölçün, sonra static/frozen veri kullanın — Risk: düşük.
- [PERF-05][O] JSON source generation yok — DTO'lar için `JsonSerializerContext` — Risk: düşük.
- [PERF-09][O] GC, ReadyToRun ve pool ayarı yok — Container için değerlendirin — Risk: düşük.

## 10. Kod kalitesi (QLT), test (TST), CI/CD

- [CI][K] PersonalHub.Api/Dockerfile:4-9 — `dotnet restore`'dan önce yalnızca csproj'lar kopyalanıyor; `root/Directory.Packages.props` ve `Directory.Build.props` kopyalanmıyor. CPM açık olduğu için PackageReference'ların sürümü yok: restore ya hata verir ya da en düşük sürümleri çözer. Ayrıca analyzer ve Nullable ayarları imajda yok. Docker build çalıştırılmadı — Restore'dan önce `COPY Directory.Build.props Directory.Packages.props ./` ekleyin — Risk: düşük.
- [CI][Y] root/.github/workflows/ci.yml:23-25 — Pipeline yalnızca restore → build → test yapıyor. Eksikler: `-warnaserror`, `dotnet format --verify-no-changes`, zafiyet/deprecated/lisans taraması, kapsam raporu, `--locked-mode`, Docker build ve migration script'i — Bunları birleştirme kapısı olarak ekleyin — Risk: düşük.
- [CI/EK][Y] PersonalHub.Api/Dockerfile:16-28 — Runtime imajı root olarak çalışıyor, curl kuruyor ve chiseled değil — `USER $APP_UID`, chiseled imaj, .NET tabanlı bir health probe — Risk: düşük; DataProtection volume izinlerine dikkat.
- [QLT-01][Y] root/Directory.Build.props — `TreatWarningsAsErrors=false`, `AnalysisLevel=latest-recommended` — Önce baseline çıkarın (~900 uyarı), sonra kademeli olarak `latest-all` + warnings-as-errors — Risk: orta.
- [QLT-02][O] root/.editorconfig — Yalnızca Meziantou kurulu, kurallar `suggestion` seviyesinde — Roslynator ve SonarAnalyzer ekleyin, önemli kuralları `warning` yapın — Risk: düşük.
- [QLT-06][O] — Api, Domain ve Infrastructure'da 0 `internal` tip var — Infrastructure implementasyonlarını internal yapın + testler için `InternalsVisibleTo` — Risk: düşük.
- [QLT-03][O] GetDashboardSummaryQueryHandler.cs:11-21, ExamsController.cs:22-58 — Eski ctor + alan stili — Primary constructor kullanın — Risk: yok.
- [TST-01/TST-06][Y] — Testler Auth, RecurringPlan/DailyTimeline, DaySessions, Language, Sport ownership, Huawei ve PersonalHubTime'ı kapsıyor. **Books, Exams, Goals, Budget, Islam/Prayer/Quran, Tech, Dashboard, Export ve Health için test yok** — Bu modüllerde refactor'dan önce karakterizasyon testi yazın; CI'a coverlet ekleyin — Risk: yok.
- [TST-02][Y] PersonalHub.Tests/Auth/AuthApiFactory.cs:23,45 — Entegrasyon testleri SQLite in-memory'de koşuyor, üretim SQL Server. EK-1'deki migration hatası bu yüzden yakalanmadı. Birim ve entegrasyon testleri aynı projede — Testcontainers MsSql + ayrı UnitTests ve IntegrationTests projeleri — Risk: düşük.
- [TST-03][Y] — Mimari test ve OpenAPI sözleşme testi yok (bkz. ARC-08).
- [TST-04][O] SportSessionTests.cs:10-35, LanguagePracticeTests.cs:34, Ownership/*.cs, HuaweiImportTransactionTests.cs:19-21 — `DateTime.UtcNow` / `TimeProvider.System` kullanılıyor, `FakeTimeProvider` yok — `Microsoft.Extensions.TimeProvider.Testing` — Risk: düşük.
- [TST-05][O] — Test adları `Metot_Durum_Beklenen` biçiminde değil; RecurringPlanApiTests.cs 336 satır — Yeniden adlandırın ve bölün — Risk: yok.

## Ek bulgular (kural setinde olmayan)

- [EK-1][K] Legacy NOT NULL kolonları, Tech eklemelerini bozuyor (bkz. Bölüm 4).
- [EK-2][Y] RecurringPlanCommandHandler.cs:208 — `Today()` varsayılan Europe/Istanbul saatini kullanıyor ve `IUserTimeZoneProvider`'ı yok sayıyor. Başka saat dilimindeki kullanıcılar için başlangıç günü ve bölme günü bir gün kayabilir — Kullanıcının saat dilimini enjekte edin — Risk: düşük.
- [EK-3][Y] DailyTimelineDays, PrayerTrackingDays, QuranReadingProgressDays, DailyStepCounts ve HealthSettings ilk kez eşzamanlı oluşturulduğunda unique-key `DbUpdateException` alıyor ve bu **500** dönüyor — 409'a eşleyin veya upsert ile yeniden deneyin — Risk: düşük.
- [EK-4][O] Identity/Auth/RefreshTokenService.cs:56-65 — Eski token'ın atomik tüketilmesi (`ExecuteUpdate`) ile yeni token'ın eklenmesi (`SaveChanges`) aynı transaction'da değil. Ekleme başarısız olursa kullanıcı çıkış yapmış olur; istemci yeniden denediğinde bu "reuse" sayılır ve tüm token ailesi iptal edilir — İkisini tek bir transaction'a alın — Risk: düşük.
- [EK-5][O] GetDashboardSummaryQueryHandler.cs:32-33 — `CurrentWeekMinutes` aslında kayan 7 günün toplamı, SportsSummary ise takvim haftasını kullanıyor — Hangisinin istendiğini netleştirin — Risk: düşük.
- [EK-6][O] RecordReadingSessionCommandHandler.cs:32 — `CreatedAt.Date` ile UTC gününe göre gruplanıyor, kullanıcının yerel günü kullanılmıyor — Risk: düşük.
- [EK-7][O] ExportAsCsvQueryHandler.cs:41-42 — CSV formula injection'a karşı önlem yok (`= + - @` ile başlayan alanlar) — Bu alanların başına `'` ekleyin — Risk: düşük.
- [EK-8][O] AuthEndpoints.cs:52-60,85-86 — Register "bu e-postayla hesap var" diyor ve 429 yalnızca var olan hesaplar için dönüyor; bu, hesap varlığının tespit edilmesine izin veriyor ve sınıf yorumundaki "jenerik hata" tasarımıyla çelişiyor — Bilinçli bir UX kararı olarak belgeleyin ya da düzeltin.
- [EK-9][O] Program.cs:131-139 — Sınav müfredatı yalnızca Development'ta seed ediliyor; üretim için bir seed yolu görünmüyor — Migration veya pipeline adımıyla seed edin.
- [EK-10][O] Tech handler'ları domain entity döndürüyor (UpdateTechTopicCommandHandler.cs:9) — DTO döndürün.
- [EK-11][O] PersonalHub.Api/PersonalHub.Api.http:3 — Eski `/weatherforecast` örneği duruyor — Silin.

## Önerilen uygulama sırası

Protokol gereği her biri ayrı ve küçük bir commit olacak. **Onay gerektirenler** ⚠ ile işaretli (public API, DB şeması).

1. **Hızlı ve düşük riskli düzeltmeler:** Dockerfile'a props kopyalama (CI-K), `LogError(exception)`, çift `GlobalExceptionHandler` kaydı, 409 Type linki, health check'teki `catch`, EF log seviyesi, CreateMockExam konu sahipliği filtresi (SEC-02).
2. ⚠ **EK-1 contract migration'ı** (legacy kolonları kaldırma veya nullable yapma) + Tech ekleme yolu için entegrasyon testi.
3. ForwardedHeaders + rate-limit partition'ı (deployment topolojisi bilgisi gerekiyor).
4. N+1 düzeltmeleri (Language, Books, MockExam). Önce karakterizasyon testleri. Huawei içe aktarma özelliği tamamen kaldırıldığı için ilgili bulgular (SEC-08 üst sınır, DATA-01 Huawei) geçersiz.
5. CI kapıları: lock file, `--locked-mode`, vulnerable/deprecated/lisans taraması, format, mimari testler, global.json.
6. `DomainException` hiyerarşisi ve exception eşlemesi (durum kodu değişebileceği için ⚠).
7. Options pattern (auth/email), e-posta retry, `FakeTimeProvider`.
8. ARC/DDD refactor'ları modül modül, test kapsamı olan modüllerden başlayarak: RecurringPlan, Sports, Language. Sonra Health, Goals, Dashboard (önce testleri yazılarak).
9. ⚠ DATA-04 rowversion, DATA-05 uzunluk ve indeksler, API-04 sayfalama, API-05 durum kodları, DDD-04 strongly-typed id: hepsi şema veya sözleşme değişikliği, ayrı onay ve sürümleme gerekir.
