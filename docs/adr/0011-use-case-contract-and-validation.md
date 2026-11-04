# ADR 0011: Use case sözleşmesi, doğrulama hattı ve okuma projeksiyonu

- Durum: Önerildi; hata kanalı kısmen değiştirildi: 0012
- Tarih: 2026-10-30

## Bağlam

`apps/api/src/Modules` altında 14 modül, 78 komut ve 31 query (109 handler) var. Ölçülen sapmalar:

- **Hata kanalı.** Yalnız 8 handler `Result` döndürüyor (hepsi Books). Kalan 101 handler beklenen hatayı
  exception ile bildiriyor: 47 `KeyNotFoundException`, 5 `ArgumentException`, 3 `ArgumentOutOfRangeException`,
  2 `ExamAccessDeniedException`, 1'er `ConflictException`, `ValidationException`, `DomainRuleViolationException`,
  `InvalidOperationException`. Auth ayrı bir model kullanıyor (`AuthResult`/`AuthFailure`, `AuthHttpResult`).
  Sonuç: mobil hata kataloğu yalnız Books kodlarını biliyor.
- **Sözleşme.** `BuildingBlocks.Application` içinde `ICommand`, `ICommand<TResult>`, `IQuery<TResult>`,
  `ICommandHandler`, `IQueryHandler` ve `IDispatcher` tanımlı; modüllerde kullanımı **0**. 109 handler
  `public sealed`, 71'i primary constructor. `Dispatcher` handler'ı `IServiceProvider` ile çözüyor; SOL-05 (K)
  ihlali.
- **Doğrulama.** `src/Host/Api/Filters/FluentValidationFilter.cs:20` validator'ı action argümanının runtime
  tipinden çözüyor. Komut action içinde kurulduğu için komut validator'ı hiç çalışmaz. 47 validator'ın 45'i
  API request DTO'sunda, 2'si `Islam.Application/Queries/*` altında, 2'si `RecurringPlans.Api/Validation`
  altında; komut/query klasöründe 2.
- **Okuma.** Application DbContext görmüyor (yalnız Budget'ta modül DbContext'i var). Tüm API'de `AsNoTracking`
  5 dosyada 6 kez geçiyor; 8 query handler entity yükleyip bellekte mapliyor (`GetBookById`, `GetGoal`,
  `GetRecurringPlan`, `GetSportsPreferences`, `GetLanguageProfiles`, `GetDailyTimelineDay`,
  `GetExamPreparation`, `GetQuranReadingStart`). 10 liste query'sinin hiçbirinde sayfalama yok.
- **Şekil.** 30 klasör adı kayıt adıyla uyuşmuyor (`CreateEntry` → `CreateBudgetEntryCommand` vb.);
  8 komut API `*Request` tipini alan olarak taşıyor; 61 komut `string UserId`, 3 komut `Guid UserId`;
  `DailyTimelineActivityCommandHandler` tek sınıfta 3 use case (`AddAsync`, `UpdateAsync`, `DeleteAsync`).

`docs/standards/backend.md` §2 hedefi zaten tarif ediyor: tek `HandleAsync`, `internal` handler, typed
sözleşme, validation behavior ve kararlı hata kodu. ADR 0010'un ek notu handler'ların `public` kalmasını geçici
konvansiyon sayıyor. `backend.md` §0 toplu taşımayı yalnız "planlı modül aşamaları" istisnasıyla kabul
ediyor; bu ADR o istisnanın çerçevesini çizer.

## Karar

1. **Sözleşme.** `ICommand` → `Task`; `ICommand<TResult>` → `Task<TResult>`;
   `IQuery<TResponse>` → `Task<TResponse>`. Handler arayüzleri `ICommandHandler<TCommand>`,
   `ICommandHandler<TCommand, TResult>`, `IQueryHandler<TQuery, TResponse>`. Komut DTO döndürmez: ya sonuçsuz
   ya yeni kimlik (`Guid`). Query her zaman `TResponse` döndürür; nullable dönüş yoktur. Beklenen hata imzada
   taşınmaz, `UseCaseException` ile fırlatılır ([ADR 0012](0012-use-case-error-channel-and-messages.md)).
2. **Handler.** `internal sealed`, tek public `HandleAsync`, tek use case, constructor injection. Başka
   handler'ı çağırmaz; paylaşılan mantık Domain, `Mapping/` veya `Internal/`'dadır. `internal` görünürlük
   için `InternalsVisibleTo` yalnız gerekli test projesine verilir; modül Api'si somut handler görmez,
   arayüz enjekte eder.
3. **Kayıt.** `BuildingBlocks.Application` `AddCommandHandler<TCommand, THandler>` ve
   `AddQueryHandler<TQuery, TResponse, THandler>` uzantılarını sağlar; use case başına tek satır, reflection
   taraması yok. `IDispatcher`/`Dispatcher` kaldırılır (kullanım 0). Controller `ICommandHandler<...>`
   enjekte eder; handler çağrısı action içinde tek satırdır.
4. **Doğrulama.** `<Command>Validator` / `<Query>Validator` kaydın yanında durur ve `AddCommandHandler`
   kaydının sardığı decorator'da çalışır; hata varsa `ValidationException` fırlatılır ve
   `GlobalExceptionHandler` mevcut `ValidationProblemDetails` biçimini (`code=validation_failed`) üretir.
   API request DTO validator'ları kaldırılır; alan kuralı tek yerde (komut/query) yazılır. Query validator'ı
   yalnız girdi varsa eklenir (sayfalama, tarih/ay aralığı, serbest metin durumu). Domain invariant'ları
   Domain'de kalır ve validator'da tekrarlanmaz.
5. **Komut/query şekli.** Positional `sealed record`, veri-only. API `*Request` tipi komut içinde taşınmaz;
   controller alan alan çevirir. Kullanıcı kimliği komut sınırında `Guid`'dir; `ICurrentUser` için tek bir
   `RequireUserId()` uzantısı parse eder, handler `Guid.TryParse` yapmaz. Kimlik çözülemezse mevcut
   `MissingUserIdentityException` 401'e eşlenir.
6. **Okuma.** Query handler DbContext görmez; okuma portu DTO döndürür ve `AsNoTracking` + `Select`
   port uygulamasında uygulanır (DATA-02, DATA-10; port `IQueryable` döndürmez). Query `SaveChanges`
   çağırmaz. Liste query'leri `Page`/`PageSize` taşır (varsayılan 1/50); yanıt zarfını değiştirmek ayrı ve
   geriye uyumluluk onayı gerektiren bir iştir.
7. **Hata.** Beklenen hata `Error` taşıyan `UseCaseException` ile fırlatılır; domain invariant ihlali
   `DomainRuleViolationException`'dır (ADR 0012). Auth `AuthResult`/`AuthFailure` kanalından aynı kanala geçer;
   `AuthHttpResult` gibi ikinci bir HTTP eşleme noktası kalmaz.
8. **Adlandırma.** Klasör = kayıt adı (`CreateEntry` → `CreateBudgetEntry`); dosya = `<Kayıt>.cs`,
   `<Kayıt>Handler.cs`, `<Kayıt>Validator.cs`, `<Kayıt>Response.cs`. Yeni ve dokunulan query yanıtları
   `…Response`; mevcut `…Dto` adları query dokunuldukça değişir. Komut/query klasörüne başka tip konmaz;
   ortak tipler (ör. `AnalyticsTimeframe`) `BuildingBlocks.Application`'dadır.
9. **Kapsam ve sıra.** Geçiş "planlı modül aşaması" olarak modül modül yapılır: BuildingBlocks sözleşmesi
   → pilot DailyTimeline → küçük modüller (Users, Goals, Budget, Health) → kalan modüller → Auth. Her modül
   kendi issue'su ve PR'ıdır. API sözleşmesi, DB şeması ve mobil davranış değişmez.

Hedef klasör şekli:

```text
Commands/CreateBook/
├── CreateBookCommand.cs           sealed record CreateBookCommand(...) : ICommand<Guid>;
├── CreateBookCommandHandler.cs    internal sealed ... : ICommandHandler<CreateBookCommand, Guid>
└── CreateBookCommandValidator.cs  AbstractValidator<CreateBookCommand>

Queries/GetBookById/
├── GetBookByIdQuery.cs            sealed record GetBookByIdQuery(Guid BookId) : IQuery<BookDetailResponse>;
├── GetBookByIdQueryHandler.cs     internal sealed ... : IQueryHandler<GetBookByIdQuery, BookDetailResponse>
└── BookDetailResponse.cs
```

## Alternatifler

- **DTO validator'da kalsın.** En küçük diff; ancak `backend.md` §2'deki "validator komutun yanında"
  hedefi uygulanmaz ve komut iş kuralı doğrulaması HTTP modeline bağlı kalır. Reddedildi.
- **Handler içinde `ValidateAndThrowAsync`.** Pipeline değişmez; fakat 76 handler'a `IValidator<T>`
  bağımlılığı ve doğrulama sorumluluğu ekler, "handler yalnız orkestrasyon" ilkesini bozar. Decorator
  tercih edildi.
- **MediatR veya benzeri pipeline paketi.** Yeni bağımlılık; typed arayüzler ve tek decorator yeterli.
  Reddedildi.
- **Okuma portlarında `IQueryable` sızdırmak.** DATA-10'u ihlal eder, sorgu şekli Infrastructure'dan
  Application'a taşar. Reddedildi.
- **Handler'ları `public` bırakmak (ADR 0010 ek notu).** Api'yi somut handler'a bağlar ve modül sınırını
  zayıflatır. Bu ADR o notu geçersiz kılar.
- **14 modülü tek PR'da taşımak.** `backend.md` §0 ile çelişir, inceleme ve geri alma maliyeti yüksek.
  Reddedildi.

## Sonuçlar

- (+) Tek hata kanalı: beklenen hatalar `UseCaseException` + kararlı kod (ADR 0012); mobil katalog tüm modüllerde
  çalışır.
- (+) Validator komut/query'nin yanında ve gerçekten çalışır; ölü komut validator'ı oluşmaz.
- (+) Handler'lar tek use case ve `internal`; kayıt use case başına tek satır, service locator yok.
- (+) Okumalar SQL'de projekte edilir; bellek ve izleme maliyeti düşer, `AsNoTracking` varsayılan olur.
- (−) 109 handler, 47 validator, 64 komut ve 16 controller'a dokunan çok aşamalı geçiş; modül başına PR.
- (−) `ICurrentUser` genişlemesi Host/Auth sınırında küçük bir değişiklik; `Guid` kimlik dönüşümü mekanik
  ama geniştir.
- (−) `*Dto` → `*Response` yeniden adlandırması modül modül ilerler; geçiş boyunca iki adlandırma bir arada
  durur.
- Açık işler: sözleşme ve validation decorator #369; pilot DailyTimeline, Auth hata modeli birleştirmesi,
  sayfalama ve `*Dto` adlandırması bu ADR'ın ardından ayrı issue olarak açılır.
