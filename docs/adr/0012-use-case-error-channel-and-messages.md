# ADR 0012: Use case hata kanalı ve kullanıcı metni kataloğu

- Durum: Kabul edildi
- Tarih: 2026-11-03
- Yerini aldığı maddeler: [ADR 0011](0011-use-case-contract-and-validation.md) karar 1 ve 7 (hata kanalı)

## Bağlam

API'de aynı davranış için üç ayrı hata taşıma biçimi vardı:

- `BuildingBlocks.Application.Result` yalnız 8 handler'da (hepsi Books) kullanılıyordu; kalan 101 handler beklenen
  hatayı exception ile bildiriyordu.
- Auth kendi modelini taşıyordu: `AuthResult`/`AuthFailure` ile use case sonucu, `AuthHttpResult` ile HTTP eşlemesi ve
  orada gömülü Türkçe başlık/metinler.
- `Result` için ayrı bir HTTP eşlemesi (`ResultHttpExtensions`, `ErrorProblemDetails`, `ErrorActionResult`) vardı.

Sonuç: aynı kavram (beklenen iş hatası) iki farklı sözleşmeyle taşınıyor, iki yerde HTTP'ye çevriliyor ve yeni hata
eklemek hangi kanalın kullanıldığına göre farklı iş gerektiriyordu.

Kullanıcı metinleri de tek yerde değildi: ProblemDetails başlıkları `GlobalExceptionHandler`, `ErrorProblemDetails`,
`Program.cs`, `RequestBindingMessages` ve `FluentValidationFilter` içinde gömülüydü. Sunucuda `AddLocalization` ve
`Accept-Language` desteği yoktu; tüm yanıtlar Türkçeydi ve ikinci dil eklemek kod değişikliği gerektiriyordu.

## Karar

1. **Tek hata kanalı.** Beklenen iş hatası `Error` (kararlı `code`, `ErrorType`, `params`) taşıyan
   `UseCaseException` ile fırlatılır. Handler imzaları düz değer döndürür: `Task`, `Task<TResult>`; imzalarda `Result`
   yoktur. `Result`, `Result<T>`, `ResultHttpExtensions`, `ErrorProblemDetails` ve `ErrorActionResult` kaldırılır.
   `UseCaseException` beklenen hatadır; genel `Exception`, `ArgumentException` veya `InvalidOperationException` beklenen
   hata için kullanılmaz.
2. **Alan hataları.** Use case içinde reddedilen alan girdisi `UseCaseValidationException` ile taşınır; FluentValidation
   hattından gelen hata `ValidationException` olarak kalır. İkisi de aynı `ValidationProblemDetails` gövdesine
   (`code=Validation.Failed`, `errors: { alan: [mesaj] }`) eşlenir.
3. **Tek eşleme noktası.** Exception → HTTP dönüşümü yalnız `ErrorHandling/GlobalExceptionHandler`'dadır. Durum kodu
   `ErrorType`'tan (`ProblemDefaults.StatusFor`) türetilir; `UseCaseException` kendi `code` ve `params` alanlarını
   taşır. 429 için `ErrorType.TooManyRequests` vardır. Modül kendi hata kodlarını `<Module>Errors` sınıfında
   `public static readonly Error` olarak tek kez tanımlar (Books: `BooksErrors`, Auth: `AuthErrors`).
4. **Kullanıcı metni tek katalogda.** Host'ta `Resources/ProblemMessages.resx` (nötr dil = Türkçe) ve
   `ProblemMessages.en.resx`; metinler `ErrorHandling/ProblemMessages` üzerinden okunur. Çerçeve metinleri
   (`ProblemText` üyeleri = resx anahtarları) ve hataya özel metinler (`{code}.Title`, `{code}.Detail`) aynı katalogdadır.
   Kodun özel metni yoksa türün varsayılanı kullanılır; yeni kod eklemek katalog değişikliği gerektirmez.
5. **Dil seçimi.** `AddPersonalHubRequestLocalization` varsayılan dili `tr`, desteklenen dilleri `tr` ve `en` yapar;
   `UseRequestLocalization` exception handler ve doğrulama hattından önce çalışır. `Accept-Language` desteklenen bir dil
   içermiyorsa Türkçe döner. `code`/`params` dilden bağımsızdır; yalnız `title`/`detail` çevrilir.
6. **İstemci kataloğu.** Mobil, kullanıcı metnini `code` + `params` üzerinden kendi kataloğundan üretir; katalog
   `AppLocale` anahtarlıdır ve eksik dil/anahtar derleme zamanında yakalanır. Çözümleme sırası: etkin dil → varsayılan
   dil → sunucu `detail`/`title` → genel mesaj. İstemci her isteğe `Accept-Language` ekler.
7. **Geriye uyumluluk.** Durum kodları, `code`, `params` ve `errors` alanları korunur; `title`/`detail` varsayılan dilde
   (Türkçe) döner. Yayınlanmış kodlar yeniden adlandırılmaz (API-20).

## Alternatifler

- **`Result` kalsın, Auth da `Result`'a taşınsın.** En küçük kavramsal değişiklik; ancak 101 handler zaten exception
  kullanıyor, dolayısıyla 101 handler'ı `Result`'a çevirmek gerekirdi. Exception'ın beklenen hata için kullanılması
  yerleşik ve tek kanal olduğu için reddedildi.
- **Beklenen hata için de genel `Exception`/`ArgumentException` kullanılsın.** Durum kodu ve `code` taşınmaz, eşleme
  string karşılaştırmasına döner. Reddedildi.
- **Metinler modüllerin içinde `.resx` olarak dursun.** Her modül kendi katalogunu ve dil kaydını yönetir; ortak
  ProblemDetails metinleri yine dağınık kalır. Tek Host kataloğu seçildi; modül metni gerekirse aynı dosyaya anahtar
  eklenir.
- **`IStringLocalizer`/DI tabanlı katalog.** `GlobalExceptionHandler` ve `RequestBindingMessages` imzalarını
  değiştirir, mevcut testleri ve model binding kaydını etkiler. Statik `ResourceManager` + `CultureInfo.CurrentUICulture`
  aynı sonucu daha küçük yüzeyle verir.
- **İstemcide `i18next`/`expo-localization`.** Yeni bağımlılık ve ekran metinlerinin taşınması bu kararın kapsamı
  dışında; katalog yapısı ikinci dili eklemeye hazır bırakıldı.

## Sonuçlar

- (+) Tek hata kanalı: 8 Books handler, 11 Auth handler ve iki controller aynı sözleşmeyi kullanır; yeni modül tek
  desenle hata verir.
- (+) Sunucuda kullanıcı metni tek dosyada; `Accept-Language: en` İngilizce, desteklenmeyen dil Türkçe döner.
- (+) Durum kodu `ErrorType`'tan türediği için modül 429 gibi kodları kendisi seçebilir; `GlobalExceptionHandler`'da
  yeni exception türü eşlemesi gerekmez.
- (+) `GlobalExceptionHandler` testleri imza değişmeden derlenir; yeni test yazılmaz.
- (−) `Error.Description` geliştirici/log metni olarak İngilizce kalır; kullanıcı metni ile karıştırılmamalıdır.
- (−) Auth doğrulama mesajları hâlâ Türkçe metin taşır; katalog anahtarına çevrilmesi doğrulama mesajları işidir.
- (+) Modül bazında beklenen NotFound hataları kararlı `UseCaseException(Error)` kodlarına taşındı; genel
  `KeyNotFoundException` ve `ArgumentException` artık beklenmeyen hata olarak 500'e düşer.
- Açık işler: sözleşme ve validation decorator #373; doğrulama mesajlarının kataloğa taşınması; başarı yanıtlarındaki
  İngilizce `message` alanlarının kaldırılması (kırıcı, onay ister).
