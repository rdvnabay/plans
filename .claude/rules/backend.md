---
paths:
  - 'apps/api/**'
---

# Backend kuralları (apps/api)

Kısa özet. Ayrıntı ve kural ID'leri: `docs/standards/backend.md` (backend standardı), `docs/standards/backend-modules.md` (bir tipin hangi klasör ve namespace'te duracağı; yerleşimde tek kaynak), `docs/standards/api-http.md`, `docs/standards/security.md` ve `docs/standards/dependencies.md`. Çelişkide standart, yerleşimde modül standardı geçerlidir.

## Repo yapısı

- `apps/api` kendi başına bir .NET çözümüdür: `global.json`, `Directory.Build.props`, `Directory.Packages.props`, `dotnet-tools.json` ve C# `.editorconfig` kuralları burada. `dotnet` komutları (özellikle `dotnet ef` ve `dotnet tool restore`) `apps/api` içinden çalıştırılır.
- Tek modüler monolit: `PersonalHub.Api` → `Application` → `Domain`; `Infrastructure` → `Application` → `Domain`. Domain hiçbir projeye, Application Infrastructure/Api'ye bağlanmaz (ARC-01).
- Modüller ayrı proje değil, `PersonalHub.Application/Modules/<Modül>/` klasörleri. Modül sınırı namespace ile korunur: bir modül başka modülün repository implementasyonuna, `DbSet`'ine veya iç tiplerine erişmez; açık bir application port kullanır (ARC-02). Ortak okuma modelleri `Modules/Activity` altındaki belgelenmiş portlardan geçer.
- Use case başına bir command/query + handler, `Modules/<Modül>/<Commands|Queries>/<UseCase>/` altında. DTO ve request validator `Contracts/`, port `Abstractions/`, mapping `Mapping/`; modül kökü boş. Ayrıntı ve geçiş aşamaları: `docs/standards/backend-modules.md`. Namespace = klasör yolu, dosya başına bir tip. Handler tek `HandleAsync` taşır. Çok amaçlı `*Service`, `Helper`, `Manager`, `Common` yok.
- Controller ince: bind → handler çağır → HTTP sonucu. EF sorgusu, transaction, iş kuralı yok (ARC-05).
- Mediator yok; handler'lar doğrudan DI ile enjekte edilir. Mapping elle, modül içi küçük metotlarla.

## Yazarken (yeni ve dokunulan kod)

Mevcut kodun bir kısmı bu maddelere henüz uymuyor (public setter'lar, doğrudan `DateTime.UtcNow`). Bunlar örnek alınmaz; yalnızca dokunulduğunda düzeltilir.

- Invariant'lar aggregate içinde; setter yerine anlamlı metot (`Book.RecordProgress(...)`) (DDD-01/02).
- Zaman `TimeProvider` ile; `DateTime.Now/UtcNow` doğrudan çağrılmaz. Anlık zamanlar UTC (REL-07; Domain için DDD-09).
- I/O yapan her metot `CancellationToken` alır ve aşağı geçirir (API-06). `.Result`, `.Wait()`, `async void` yok (PERF-01).
- Okumalar `AsNoTracking` + projeksiyon; filtre/sayfalama SQL'de; döngüde sorgu yok (DATA-01/02). `IQueryable` Infrastructure dışına çıkmaz.
- Kullanıcıya ait her sorgu ve değişiklik, istek principal'ından gelen kullanıcı kimliğiyle sınırlanır (SEC-02).
- Hata: boş `catch` ve `throw ex;` yok (REL-02); iş hatası tipli domain exception ile, HTTP'ye merkezi ProblemDetails eşlemesiyle.
- Eşikler: metot ≤ 30 satır, sınıf ≤ 300, ctor bağımlılığı ≤ 5, parametre ≤ 4, iç içe blok ≤ 3. Aşıyorsa böl (SOL-01, SPG).
- Sihirli değer yok: `const`, `enum` veya Options (SPG-03). Ayar `IOptions<T>` + `ValidateOnStart` ile okunur (CFG-01).

## CORS ve güvenlik

- Origin'ler yalnızca config'ten (`Cors:AllowedOrigins`, `FrontendCorsOptions`) gelir ve açılışta doğrulanır; koda origin yazılmaz.
- Tek adlandırılmış politika (`FrontendCorsServiceCollectionExtensions.PolicyName`). Metot ve header'lar açıkça listelenir; `AllowAnyOrigin`, `AllowAnyMethod`, `AllowAnyHeader` ve joker origin eklenmez.
- `Program.cs`'teki sıra korunur: `UseCors(PolicyName)` → `UseRateLimiter` → `UseAuthentication` → `UseAuthorization`.
- Sır, token ve kişisel veri loglanmaz (SEC-06). Ham SQL'de string birleştirme yok (DATA-06).

## Sınırlar

- Public API sözleşmesi (route, JSON şeması, durum kodu) ve DB şeması açık onay olmadan değişmez; şema değişikliği yalnızca incelenmiş EF Core migration ile.
- Yeni paket eklemeden önce lisans, bakım ve yerleşik .NET alternatifi kontrol edilir; ticari/ücret modelli paketler (MediatR, AutoMapper, FluentAssertions v8+, MassTransit v9+ vb.) yasak (PKG).
- Kullanıcı tercihi: yeni test yazılmaz, testler yerelde çalıştırılmaz; mevcut testler silinmez. Doğrulama build ile yapılır.
- Eski kod yalnızca dokunulduğunda veya somut bir hata için düzeltilir; klasör görünümü için toplu taşıma yapılmaz. Tek istisna `docs/standards/backend-modules.md` §9'daki planlı modül aşamalarıdır.

## Doğrulama

- `apps/api` içinde: Build `dotnet build PersonalHub.slnx -c Release` (yeni uyarı eklenmez). Format `dotnet format whitespace|style PersonalHub.slnx --verify-no-changes`.
- Oturum sonunda Stop hook'u, `apps/api` veya kök `.editorconfig` değiştiyse çözümü derler; hata varsa düzeltmeden bitirme.
- Commit öncesi staged diff `backend-reviewer` ajanına incelettirilir (AGENTS.md, adım 5).
