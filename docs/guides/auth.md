# Kimlik doğrulama ve yetkilendirme

İvme API'si ve mobil istemcisi için oturum mimarisi, tehdit modeli ve kurulum. Tüm bileşenler ücretsizdir:
ASP.NET Core Identity, `Microsoft.AspNetCore.Authentication.JwtBearer`, `expo-secure-store` ve
`@react-native-google-signin/google-signin` (MIT, ücretsiz sürüm). Harici kimlik servisi veya ücretli plan gerekmez.

## Kod düzeni

Kimlik doğrulama kodu `apps/api/src/Modules/Auth` altındadır ([ADR 0010](../adr/0010-auth-module-extraction.md)):

| Proje | İçerik |
| --- | --- |
| `Auth.Api` | `/api/v1/auth` altındaki 12 Minimal API endpoint'i (`Endpoints/` altında her endpoint için ayrı klasör/dosya; `AuthEndpoints.cs` yalnızca route eşlemesini yapar), HTTP request kayıtları ve hız sınırı politikaları; hatalar `UseCaseException` ile `GlobalExceptionHandler`'a gider ([ADR 0012](../adr/0012-use-case-error-channel-and-messages.md)). Host `AddAuthModule()`, `MapAuthEndpoints()` ve `AddAuthModuleInfrastructure(configuration, environment)` çağırır |
| `Auth.Application` | On bir use case (Register, Login, GoogleSignIn, RefreshSession, Logout, LogoutAll, ForgotPassword, ResetPassword, ConfirmEmail, ResendConfirmation, GetCurrentUser), portlar (`IAccountStore`, `IAccountSignIn`, `IAccountSecurity`, `IAccountCodes`, `IAccountEmails`, `IAuthTokens`, `IRefreshTokenStore`, `IGoogleIdTokenValidator`), Identity'den bağımsız sözleşmeler, `AuthOptions` ve e-posta yapılandırması |
| `Auth.Infrastructure` | Portların Identity/EF uygulamaları (`IdentityAccountStore`, `IdentityAccountSignIn`, `IdentityAccountSecurity`, `IdentityAccountCodes`, `AccountEmails`, `TokenFactory`, `RefreshTokenService`), `AccessTokenIssuer`, Google doğrulaması, e-posta kuyruğu/taşıyıcıları, Identity kaydı, JWT bearer, development guest şeması |
| `Auth.Contracts` | Şimdilik boş; başka modülün tükettiği bir sözleşme doğduğunda kullanılır |

Kimlik kuralları Application'da use case olarak yaşar; `Auth.Api` yalnız isteği bağlar ve sonucu HTTP'ye çevirir, `Auth.Infrastructure` portları Identity ve EF üzerinde uygular. Host, `AddAuthModule()` ile use case ve hız sınırlarını, `MapAuthEndpoints()` ile Minimal API HTTP yüzeyini, `AddAuthModuleInfrastructure(configuration, environment)` ile Identity/token/e-posta altyapısını ayrı çağırır.

Identity verisi (`PersonalHubUser`, `RefreshToken`, tablo eşlemeleri, migration'lar) platform sınırında, `src/Host/Infrastructure` altındaki `PersonalHub.Infrastructure` projesinde kalır. Bu yüzden kalan tek geçici kenar `Auth.Infrastructure → PersonalHub.Infrastructure`'dır; Identity modüle taşınırken portlara dönüşecektir (#346 aşama 2). `ICurrentUser`/`HttpCurrentUser` ve `MissingUserIdentityException` modül dışıdır.

## Akış

```
Mobil ──(e-posta+şifre | Google ID token)──▶ POST /api/v1/auth/{login|register|google}
          ◀── { accessToken (JWT, 15 dk), refreshToken (opak, 30 gün kayan / 90 gün mutlak) }

İstek     ──Authorization: Bearer <access>──▶ API (imza + süre yerelde doğrulanır, DB'ye gidilmez)
401       ──POST /auth/refresh { refreshToken }──▶ yeni access + YENİ refresh (eskisi tüketildi)
Çıkış     ──POST /auth/logout { refreshToken }──▶ o oturum ailesi iptal
```

| Uç nokta | Yetki | Not |
| --- | --- | --- |
| `GET /api/v1/auth/options` | Anonim | `guestEnabled` (yalnız Development), `googleEnabled` |
| `POST /register`, `/login`, `/google` | Anonim, `auth` hız sınırı | Token çifti döner |
| `POST /refresh`, `/logout` | Anonim, `auth-token` hız sınırı | Gövdede refresh token |
| `POST /logout-all` | Oturum | Tüm cihazlar + security stamp yenilenir |
| `GET /me` | Oturum | e-posta, `emailConfirmed`, roller, giriş yöntemleri |
| `POST /forgot-password` | Anonim, `auth` | Her zaman `204`; hesap varsa e-postaya 6 haneli kod |
| `POST /reset-password` | Anonim, `auth` | e-posta + kod + yeni şifre → token çifti; diğer oturumlar kapanır |
| `POST /confirm-email` | Oturum, `auth` | Kayıtta gönderilen kodla e-postayı doğrular |
| `POST /resend-confirmation` | Oturum, `auth` | Yeni doğrulama kodu |

Yetkilendirme: varsayılan (fallback) politika her uç noktada doğrulanmış kullanıcı ister. Yönetici uç noktaları
`[Authorize(Roles = "Administrator")]` kullanır; rol JWT'deki `role` talebinden okunur.

## Tasarım kararları

- **Kısa ömürlü JWT (HS256, 15 dk).** Her istekte DB sorgusu yok (performans). Token yalnız `sub`, `jti` ve rolleri taşır;
  e-posta gibi kişisel veri yoktur. `iss`, `aud`, imza, süre ve algoritma (yalnız HS256) doğrulanır; saat kayması 30 sn.
- **Dönen refresh token + tekrar kullanım tespiti** (OAuth 2.0 Security BCP). 256 bit rastgele değer; veritabanında yalnız
  SHA-256 özeti (`RefreshTokens` tablosu) tutulur. Her yenilemede eski token tüketilir; tüketilmiş bir token tekrar gelirse
  çalınma varsayılır ve o girişin tüm ailesi iptal edilir. Tüketme işlemi atomik `UPDATE … WHERE ConsumedAt IS NULL`
  ile yapılır; iki eşzamanlı istek aynı token'ı iki kez kullanamaz.
- **Google ile giriş:** cihaz Google'dan ID token alır; API bunu Google'ın JWKS anahtarlarıyla yerelde doğrular
  (imza, `iss`, `aud` = bizim istemci kimliklerimiz, süre, `email_verified`). Sunucuda Google istemci sırrı yoktur.
  Hesap `AspNetUserLogins` üzerinden Google `sub` değerine bağlanır (e-posta değişse de aynı hesap).
- **Hesap ele geçirme önlemi:** e-posta doğrulaması olmadan şifreyle açılmış bir hesap, aynı adrese Google ile girildiğinde
  Google sahipliği kanıtladığı için bağlanır; ancak doğrulanmamış şifre silinir ve tüm oturumlar kapatılır. Böylece
  başkasının adresini önceden kaydeden kişi erişimini kaybeder.
- **Yönetici rolü** yalnız `Auth:AdministratorEmails` listesindeki **doğrulanmış** e-postalara (ör. Google ile giriş)
  oturum açılırken verilir. Başkasının adresini şifreyle kaydetmek yönetici yapmaz.
- **Kaba kuvvet:** hesap başına 5 hatalı denemede 15 dk kilit; IP başına kayan pencere sınırı (giriş/kayıt/Google 20,
  refresh/çıkış 60 istek / 10 dk), aşımda `429`. Bilinmeyen hesap ve yanlış şifre aynı mesajı ve benzer süreyi döndürür.
- **Şifre politikası:** en az 12 karakter, büyük/küçük harf, rakam, sembol. İstemci aynı kuralı `packages/shared/src/auth.ts`
  ile önceden gösterir; son söz sunucudadır. Hata mesajları Türkçedir (`TurkishIdentityErrorDescriber`).
- **Mobil saklama:** refresh token `expo-secure-store` (Android Keystore / iOS Keychain, `WHEN_UNLOCKED_THIS_DEVICE_ONLY`);
  erişim token'ı yalnız bellekte. Eşzamanlı 401'ler tek yenileme isteği paylaşır; token
  bu arada yenilendiyse geç gelen 401 yeni token'la tekrarlanır, çıkıştan sonra eski oturumun isteği tekrarlanmaz.
  SecureStore işlemleri çağrı sırasıyla çalışır. Çıkışta TanStack Query önbelleği temizlenir.
- **Şifre sıfırlama ve e-posta doğrulaması** uzun bağlantılar yerine e-postayla gelen **6 haneli kodlarla** yapılır
  (telefonda yazması kolay). Kodlar Identity'nin e-posta TOTP sağlayıcısıyla üretilir: security stamp'e bağlıdır,
  birkaç dakikada (en fazla ~9 dk) geçersizleşir ve şifre değişir değişmez ölür. Her yanlış kod başarısız giriş sayılır;
  hesap kilidi (5 deneme / 15 dk) tahmin denemesini kod ömrü başına birkaç denemeyle sınırlar. Bunun bir yan etkisi,
  arka arkaya yanlış kod girmenin şifreyle girişi de 15 dk kilitlemesidir.
- **Hesap var mı sızıntısı yok:** "Şifremi unuttum" her adres için aynı `204` yanıtını verir; e-postalar arka plan kuyruğundan
  (`AccountEmailQueue`) gönderildiği için yanıt süresi de değişmez ve yavaş SMTP girişi bekletmez. Bilinmeyen adresle
  sıfırlama denemesi "yanlış kod" ile aynı mesajı alır.
- **Sıfırlama sahipliği kanıtlar:** kod o adrese ulaştığı için başarılı sıfırlama e-postayı doğrulanmış sayar, tüm refresh
  token'ları iptal eder ve önceden başkasının açtığı (doğrulanmamış) hesabı gerçek sahibine geri verir.
- **E-posta gönderimi ücretsiz:** MailKit ile herhangi bir SMTP sunucusu (Gmail uygulama şifresi, Brevo ücretsiz katman vb.).
  Port 465 doğrudan TLS, diğerleri STARTTLS; şifresiz SMTP kullanılmaz. Development'ta e-postalar `.eml` dosyası olarak
  `%TEMP%/personalhub-mail` klasörüne yazılır; kodlar loglara düşmez. Loglarda alıcı adresi ve kod yer almaz.
- **Misafir modu** (`X-PersonalHub-Guest`) yalnız Development ortamında çalışır; başka ortamda başlık yok sayılır.

## Tehdit modeli (özet)

| Tehdit | Önlem |
| --- | --- |
| Çalınan erişim token'ı | 15 dk ömür; HTTPS + HSTS (üretim) |
| Çalınan refresh token | Dönüşüm + tekrar tespiti → aile iptali; SecureStore; DB'de yalnız özet |
| Veritabanı sızıntısı | Refresh token'lar özet; şifreler Identity PBKDF2 |
| Şifre deneme / kimlik bilgisi doldurma | Hesap kilidi + IP hız sınırı + güçlü şifre politikası |
| Hesap var mı yok mu sorgulama | Genel hata mesajı, eşit süre (kayıt ekranı doğası gereği "zaten var" der) |
| Sahte Google token'ı / başka uygulamanın token'ı | JWKS imzası + `aud` kontrolü |
| Ön kayıtla hesap ele geçirme | Google bağlanırken doğrulanmamış şifre silinir, oturumlar kapanır |
| Algoritma karıştırma (`alg: none`, RS/HS) | Yalnız HS256 kabul edilir |
| Sıfırlama / doğrulama kodu tahmini | Kısa ömürlü TOTP + yanlış kodda hesap kilidi + IP hız sınırı |
| "Şifremi unuttum" ile hesap tarama | Her adrese aynı `204`, kuyruktan gönderim (eşit süre) |
| Başkasının e-postasını doğrulanmış gösterme | Doğrulama yalnız o adrese giden kodla; kod denemesi kilitle sınırlı |

Bilinen sınırlar: JWT durumsuz olduğu için "tüm cihazlardan çıkış" ve şifre sıfırlama sonrası mevcut erişim token'ları
en fazla 15 dk daha geçerlidir. E-posta kuyruğu bellektedir; API yeniden başlarken kuyruktaki e-postalar kaybolabilir
(kullanıcı yeni kod isteyebilir). Ters vekil (proxy) arkasında `ReverseProxy:KnownProxies` veya `ReverseProxy:KnownNetworks`
verilmelidir; verilmezse HSTS ve HTTPS yönlendirmesi düz HTTP görür ve IP tabanlı sınırlar bütün istemcileri vekilin
kovasına koyar ([local-development.md](local-development.md)).

## Kurulum

### API

Sırlar `appsettings*.json`'a yazılmaz. Development'ta imza anahtarı verilmezse her açılışta rastgele üretilir
(istemciler yeniden açılışta otomatik yenilenir). Diğer ortamlarda anahtar zorunludur, yoksa API açılmaz.

Komutlar `apps/api` içinden çalıştırılır:

```bash
cd apps/api
dotnet user-secrets set "Auth:Jwt:SigningKey" "<en az 32 bayt rastgele değer>" --project src/Host/Api/PersonalHub.Api.csproj
dotnet user-secrets set "Auth:Google:ClientIds:0" "<web-istemci-kimliği>.apps.googleusercontent.com" --project src/Host/Api/PersonalHub.Api.csproj
dotnet user-secrets set "Auth:AdministratorEmails:0" "sen@gmail.com" --project src/Host/Api/PersonalHub.Api.csproj
```

Üretimde ortam değişkenleri: `Auth__Jwt__SigningKey`, `Auth__Google__ClientIds__0`, `Auth__AdministratorEmails__0`.
Rastgele anahtar üretmek için: `openssl rand -base64 48`.

E-posta (Development'ta gerekmez; kodlar `%TEMP%/personalhub-mail` altındaki `.eml` dosyalarında). Üretimde SMTP
tanımlı değilse API çalışır ama e-posta gönderilmez ve uyarı loglanır. Gmail örneği (Google hesabında 2 adımlı doğrulama
açıkken "Uygulama şifreleri"nden alınan 16 karakterlik şifre):

```bash
cd apps/api
dotnet user-secrets set "Auth:Email:Smtp:Host" "smtp.gmail.com" --project src/Host/Api/PersonalHub.Api.csproj
dotnet user-secrets set "Auth:Email:Smtp:UserName" "sen@gmail.com" --project src/Host/Api/PersonalHub.Api.csproj
dotnet user-secrets set "Auth:Email:Smtp:Password" "<uygulama-şifresi>" --project src/Host/Api/PersonalHub.Api.csproj
dotnet user-secrets set "Auth:Email:FromAddress" "sen@gmail.com" --project src/Host/Api/PersonalHub.Api.csproj
```

Gerçek e-postayı Development'ta da denemek için ayrıca `Auth:Email:Mode` = `Smtp` ver. Üretimde ortam değişkenleri
`Auth__Email__Smtp__Host` vb. `Auth:Email:Mode` = `Pickup` yalnız Development'ta geçerlidir; diğer ortamlarda
doğrulama kodları diske yazılmasın diye API açılışta durur.

Veritabanı: `AddRefreshTokens` migration'ı Development'ta açılışta otomatik uygulanır; diğer ortamlarda
`dotnet ef database update` ile uygulanır.

### Google Cloud Console (ücretsiz)

1. Bir proje oluştur → **OAuth izin ekranı** (External, uygulama adı "İvme", kapsamlar: `openid`, `email`, `profile`).
2. **Kimlik bilgileri → OAuth istemci kimliği** oluştur:
   - **Web uygulaması** türü: bu kimlik hem mobilde `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID` hem API'de `Auth:Google:ClientIds` olur
     (Android ID token'ının `aud` değeri web istemci kimliğidir).
   - **Android** türü: paket adı `com.personalhub.app` + imzalama sertifikasının SHA-1 değeri
     (`eas credentials` veya `cd android && ./gradlew signingReport`). Geliştirme, önizleme ve Play imzası için ayrı SHA-1 ekle.
   - iOS derlemesi gerekiyorsa **iOS** türü; ters çevrilmiş kimliği `GOOGLE_IOS_URL_SCHEME` olarak ver.
3. Mobil `.env`: `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID=...`. Google yerel modül içerdiği için **Expo Go'da çalışmaz**;
   `pnpm --filter @personalhub/mobile build:dev` ile geliştirme derlemesi gerekir. Yapılandırma yoksa düğme gizlenir.

## Testler

- API: `apps/api/tests/PersonalHub.Tests/Auth/AuthFlowTests.cs` — gerçek ara katman zinciri, bellek içi SQLite, sahte Google doğrulayıcı
  (kayıt, giriş, kilit, hız sınırı, dönüşüm, tekrar tespiti, çıkış, Google bağlama, ele geçirme önlemi, yönetici rolü);
  `AccountRecoveryTests.cs` — sahte e-posta kutusuyla doğrulama kodu, kod tahmininde kilit, sıfırlama, kodun tekrar
  kullanılamaması, zayıf şifrede kodun yanmaması, bilinmeyen adresin sızmaması.
- Mobil: `src/auth/__tests__/session.test.ts` (single-flight, 401 → yenile → tekrar, süre dolunca çıkış, ağ hatasında koruma,
  sıfırlama), `src/features/auth/__tests__/SignInScreen.test.tsx` (şifremi unuttum dahil),
  `src/features/profile/__tests__/EmailVerification.test.tsx`.
- Paylaşılan: `packages/shared/src/auth.test.ts`.
