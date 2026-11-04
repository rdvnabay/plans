# ADR 0010: Auth modülünün katman projelerine taşınması ve Identity platform sınırı

- Durum: Kabul edildi; HTTP katmanı 2026-11-04'te Minimal API'ye döndürüldü (son Ek)
- Tarih: 2026-10-28

## Bağlam

Kimlik doğrulama kodu Host içinde, `apps/api/src/Host/Api/Identity/Auth` altında yaşıyordu: uçlar, token servisleri,
yapılandırma/doğrulama, Google doğrulaması, e-posta kuyruğu ve taşıyıcıları, development guest şeması (17 dosya,
~1.000 satır). Identity verisi (`PersonalHubUser`, `RefreshToken`, `PersonalHubDbContext` eşlemeleri, migration'lar ve
snapshot) ise merkezi `PersonalHub.Infrastructure` içindedir ve şema değişikliği ayrı onay gerektirir.

[ADR 0009](0009-module-project-boundaries.md) her modül için katman projeleri ve `Contracts` sınırı öngörür; ayrıca
"Identity kendi platform sınırında kalır" der. Auth bu nedenle iş modülü değil, platform yeteneği olarak da
değerlendirilebilirdi; ancak `/api/v1/auth` uçları, token ve e-posta davranışı Host'ta kaldıkça modül sınırı ve
test/allowlist envanteri Host'a bağlı kalıyordu.

## Karar

1. Auth kodu `apps/api/src/Modules/Auth` altında dört projeye taşınır; Host yalnız `AddAuthModule(configuration,
   environment)` ve `MapAuthEndpoints()` çağırır.
   - `Auth.Api`: endpoint'ler, istek/yanıt kayıtları, hız sınırı politikaları, `MapAuthEndpoints`.
   - `Auth.Application`: `AuthOptions` ve alt yapılandırma tipleri, `TokenResponse` sözleşmesi.
   - `Auth.Infrastructure`: `AccessTokenIssuer`, `RefreshTokenService`, `TokenFactory`, `GoogleIdTokenValidator`,
     `AuthOptionsValidator`, `TurkishIdentityErrorDescriber`, e-posta kuyruğu/taşıyıcıları, Identity kaydı, JWT bearer
     ve development guest şeması.
   - `Auth.Contracts`: boş bırakılır; dışarı açılan ilk sözleşme doğduğunda kullanılır (envanter parity).
2. Taşıma davranış değiştirmez: route'lar, istek/yanıt gövdeleri, `{ data }` zarfları, HTTP durumları ve hız sınırı
   politikaları aynıdır. Şema, migration ve snapshot'a dokunulmaz.
3. Identity persistence platform sınırında kalır. Bu yüzden tek geçici sapma olarak modül iki platform kenarı taşır:
   `Auth.Api → Auth.Infrastructure` ve hem `Auth.Api` hem `Auth.Infrastructure` → `PersonalHub.Infrastructure`
   (Identity kayıtları). Kenarlar csproj'da ve architecture allowlist'inde açıkça görünür; başka modül bunları örnek
   almaz. Identity modüle taşınırken bu kenarlar portlara dönüşür (#346).
4. `AuthorizationRoles` `BuildingBlocks.Web`'ten `BuildingBlocks.Application`'a taşınır; böylece Infrastructure,
   `TokenFactory` içinde rol adını Web katmanına bağımlı olmadan kullanır ve `AuthEndpoints.AdministratorRole` sabiti
   kaldırılır. Rol sabitini kullanan `Tech.Api`, `BuildingBlocks.Application`'a açık referans verir; geçişli erişime
   bırakılmaz.
5. `AccountEmailOptions.IsValidFromAddress`, MimeKit yerine BCL `MailAddress.TryCreate` kullanır; `Auth.Application`
   MailKit'e bağımlı olmaz. Bu doğrulama ASCII dışı (SMTPUTF8/IDN) adresleri kabul etmez; `Auth:Email:FromAddress`
   böyle bir adres içeriyorsa API açılışta doğrulama hatası verir. E-posta taşıma paketleri (MailKit, Pkcs pin'i) ve JWT
   bearer paketi Host'tan `Auth.Infrastructure`'a taşınır; yeni paket eklenmez.
6. `ICurrentUser`, `HttpCurrentUser` ve `MissingUserIdentityException` modül dışı (cross-cutting) kalır.
7. Mimari allowlist, Application modül envanteri ve dokümanlar bu yapıya göre güncellenir; testler yalnız
   namespace/referans uyarlamasıyla geçer.

## Alternatifler

- **Auth'u Host'ta bırakmak:** en küçük diff, ama Host'ta iş davranışı ve endpoint envanteri kalır; ADR 0009'un modül
  sınırı ve allowlist denetimi Auth için uygulanamaz. Reddedildi.
- **Beş proje (Domain dahil):** Auth'ta şu an ayrı bir domain modeli yok; boş proje envanteri yanıltıcı olur. Domain,
  gerçek bir kural doğduğunda eklenir. Reddedildi.
- **Identity persistence'ı da `Auth.Infrastructure`'a taşımak:** tablo eşlemeleri, migration seti ve snapshot sahipliği
  değişir; bu şema onayı gerektiren ayrı bir iştir ve bu ADR'nin "şema değişmez" kapsamını aşar. Ertelendi.
- **`Auth.Api`'yi infrastructure'a referans vermeden portlarla beslemek:** token servisleri, Identity kaydı ve JWT
  bearer yapılandırması hâlâ platform persistence'ına dayandığı için şimdilik portlar yalnız dolaylama katmanı eklerdi.
  Identity modüle taşınırken değerlendirilecek.

## Sonuçlar

- (+) Auth kodu modül sınırında; Host yalnız composition çağrılarını bilir; route/JSON/status korunur.
- (+) Architecture allowlist ve Application modül envanteri Auth'u da kapsar; yeni referanslar açık karar gerektirir.
- (+) `Auth.Application` MailKit ve ASP.NET HTTP tiplerinden bağımsız kalır; `AuthorizationRoles` doğru katmanda.
- (−) `Auth.Api`'nin `Auth.Infrastructure` ve `PersonalHub.Infrastructure` kenarları geçici sapma, boş `Auth.Contracts` envanterde sapma olarak durur.
- (−) Identity persistence hâlâ merkezi Infrastructure'da; Auth tabloları platform migration setiyle yönetilir.
- Açık işler: Identity'nin modüle taşınması ve `Auth.Api` kenarlarının portlara dönüştürülmesi #346; YER-02
  ("bir dosya = bir tip") uyumu için çok tipli Auth dosyalarının bölünmesi #345 (#341 kapsamı dışında).

## Ek: 2026-10-29 — use case ve portlar (aşama 1)

#346'nın birinci aşaması karar 1'i ve karar 3'ü şu şekilde güncelledi; karar 2 (davranış aynı kalır) aynen geçerlidir:

1. `Auth.Application` on bir use case barındırır: Register, Login, GoogleSignIn, RefreshSession, Logout, LogoutAll,
   ForgotPassword, ResetPassword, ConfirmEmail, ResendConfirmation (command + handler) ve GetCurrentUser (query +
   handler). Handler'lar `DependencyInjection.AddAuthModuleApplication()` ile açıkça kaydedilir. Handler ve
   command/query tipleri, Books/Tech modülleriyle aynı konvansiyonda `public`; `internal` + `InternalsVisibleTo`
   hizalaması modül geneli ayrı bir iştir.
2. Identity tipleri Application'a sızmaz. Application sekiz port tanımlar: `IAccountStore` (hesap okuma/oluşturma/bağlama),
   `IAccountSignIn` (şifre doğrulama ve lockout), `IAccountSecurity` (e-posta onayı, şifre kaldırma/sıfırlama, security
   stamp), `IAccountCodes`, `IAccountEmails`, `IAuthTokens`, `IRefreshTokenStore` ve `IGoogleIdTokenValidator`;
   Identity/EF uygulamaları `Auth.Infrastructure`'dadır. `IssuedRefreshToken`, `RefreshRotationResult`,
   `RefreshRotationStatus`, `GoogleIdentity` ve doğrulayıcı arayüzü Infrastructure'dan Application'a taşındı;
   `TokenFactory : IAuthTokens` ve `RefreshTokenService : IRefreshTokenStore` oldu (#253 kapandı). Application yalnız
   DI uzantı metotları için `Microsoft.AspNetCore.App` framework referansı taşır; HTTP, Identity veya EF tipi kullanmaz.
3. `Auth.Api → Auth.Infrastructure` ve `Auth.Api → PersonalHub.Infrastructure` kenarları kalktı; HTTP katmanı yalnız
   `Auth.Application` ve `BuildingBlocks.Web` (`ICurrentUser`) görür. `AuthResult` → HTTP eşlemesi tek yerde
   (`AuthHttpResult`) durur; 401/400/404/429/204 durumları, Türkçe ProblemDetails başlık ve metinleri korunur.
   Host, `AddAuthModule()` ile use case'leri ve hız sınırlarını, `AddAuthModuleInfrastructure(configuration,
   environment)` ile Identity/token/e-posta altyapısını ayrı çağırır.
4. Kalan tek geçici kenar `Auth.Infrastructure → PersonalHub.Infrastructure`'dır: Identity persistence'ı, `Users`
   tablosunun kimlik/profil olarak bölünmesi ve `identity.*` şeması #346'nın ikinci aşamasında ele alınır ve şema
   onayı gerektirir.

## Ek: 2026-11-04 — controller (ARC-05)

`Auth.Api`'deki minimal API dosyaları (`AuthEndpoints`, `AccountRecoveryEndpoints`) tek `AuthController`'a taşındı;
`MapAuthEndpoints()` kaldırıldı ve Host controller'ı `AddAuthModuleApi(IMvcBuilder)` ile kaydediyor (#400). Karar 2
geçerliliğini korur: route'lar, istek/yanıt gövdeleri, HTTP durumları, `AllowAnonymous` dağılımı ve hız sınırı
politikaları değişmedi.


## Ek: 2026-11-04 — Minimal API'ye dönüş

#409 kapsamında 2026-11-04 tarihli controller eki geçersiz kılınmıştır. Auth HTTP yüzeyi yeniden `Auth.Api/Endpoints/AuthEndpoints.cs` altında Minimal API olarak tanımlanır; Host `AddAuthModuleApi(IMvcBuilder)` yerine `MapAuthEndpoints()` çağırır. Önceki controller eki karar geçmişi olarak korunur; bu ek yürürlükteki HTTP composition kararını belirler.

On iki route, HTTP metotları, request/response alanları, yanıt zarfları, HTTP durum kodları, `AllowAnonymous` dağılımı ve `auth` / `auth-token` hız sınırı politikaları korunur. Rate limit'ler aynı IP partition, sliding-window, 10 dakikalık pencere, 5 segment ve kuyruksuz ayarlarla devam eder. Auth uçları OpenAPI'de tek `Auth` etiketi altında gruplanır. MVC controller ve `AddAuthModuleApi` kaldırılır; HTTP request tipleri yalnız Auth.Api içinde kullanıldığı için `internal` kalır. Use case, Identity, token, e-posta ve persistence davranışına dokunulmaz.
