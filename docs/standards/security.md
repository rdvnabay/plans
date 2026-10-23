# Güvenlik standardı

_Backend, mobil ve repo · Kimlik doğrulamanın tasarımı ve kurulumu: [../guides/auth.md](../guides/auth.md)_

İlkeler: varsayılan kapalı (her uç kimlik ister, istisna gerekçeli); en az veri (kişisel veri yalnız gerektiği kadar toplanır, loglanmaz, üçüncü tarafa gitmez); sır repoda değil; katmanlı savunma (doğrulama, yetki, hız sınırı, güvenlik başlıkları).

## 1. Backend (SEC)

| ID | Önem | Kural |
|---|---|---|
| SEC-01 | K | **Sırlar repoda yok.** Geliştirmede .NET User Secrets veya ortam değişkeni, üretimde ortam değişkeni ya da secret store. Geçmişe giren sır döndürülür (rotate). |
| SEC-02 | K | **Varsayılan kapalı yetki.** Fallback politika her uçta doğrulanmış kullanıcı ister; `[AllowAnonymous]` gerekçelidir. Kullanıcı yalnız kendi kaydına erişir: sorgu ve değişiklik principal'daki kimlikle filtrelenir, başkasının kaydı 404 döner (IDOR). Yönetici rolü yalnız doğrulanmış ve yapılandırmada listelenmiş e-postalara verilir. |
| SEC-03 | K | **Enjeksiyon yok.** Parametreli sorgu (DATA-06); dosya yolu ve URL girdileri doğrulanır (path traversal, SSRF). |
| SEC-04 | Y | **Kimlik bilgileri.** Parola Identity `PasswordHasher` (PBKDF2) ile; JWT 15 dk, yalnız HS256, imza/issuer/audience/süre doğrulanır; refresh token her kullanımda döner, tekrar kullanımda aile iptal edilir, DB'de yalnız SHA-256 özeti tutulur. |
| SEC-05 | Y | **Ağ.** CORS origin'leri yalnız yapılandırmadan gelir ve açılışta doğrulanır; adlandırılmış tek politika, `AllowAnyOrigin`/`AllowAnyMethod`/`AllowAnyHeader` ve joker origin yok. Üretimde HTTPS yönlendirme ve HSTS; güvenlik başlıkları tanımlı. Ters vekil arkasında yalnız `ReverseProxy:KnownProxies`/`KnownNetworks`'teki vekiller `X-Forwarded-*` gönderebilir. Pipeline sırası: `UseForwardedHeaders` → … → `UseCors` → `UseRateLimiter` → `UseAuthentication` → `UseAuthorization`. |
| SEC-06 | Y | **Hassas veri loglanmaz:** parola, token, doğrulama kodu, e-posta ve kişisel içerik. Hata yanıtında iç ayrıntı yok. |
| SEC-07 | Y | **Dosya yükleme** (gelirse): boyut, tür ve magic-byte denetimi; rastgele dosya adı; web kökü dışında saklama. |
| SEC-08 | O | **Kötüye kullanım koruması.** Auth uçlarında IP başına hız sınırı ve hesap kilidi; veri ve export uçlarında kullanıcı başı limiter (#109). İnceleme listesi: OWASP API Security Top 10. |
| SEC-09 | Y | **Güvensiz serileştirme yok** (`BinaryFormatter`, `TypeNameHandling`). |
| SEC-10 | Y | **Ortam ayrımı.** Misafir başlığı, açılışta otomatik migration ve rastgele JWT anahtarı yalnız Development'tadır. Diğer ortamlarda JWT imza anahtarı ve DataProtection anahtar yolu zorunludur; eksikse API açılmaz. |

## 2. Mobil (MSEC)

| ID | Önem | Kural |
|---|---|---|
| MSEC-01 | K | Refresh token yalnız SecureStore'da (`WHEN_UNLOCKED_THIS_DEVICE_ONLY`); erişim token'ı yalnız bellekte. AsyncStorage'a token veya sır yazılmaz. |
| MSEC-02 | K | Log, analitik ve Sentry'ye kişisel içerik (plan ve kayıt metni, not, e-posta) gitmez; Sentry olayları gönderilmeden önce maskelenir. |
| MSEC-03 | Y | Üretim ve beta API'si yalnız HTTPS; açık metin trafiği yalnız development profilinde. |
| MSEC-04 | Y | `.env` commit edilmez; build sırları EAS ortam değişkenlerindedir. `EXPO_PUBLIC_*` değerleri uygulamaya gömülür, sır değildir. |
| MSEC-05 | Y | Çıkışta kişisel veri, eşitleme kuyruğu ve sorgu önbelleği cihazdan temizlenir; sonraki hesap görmez. |
| MSEC-06 | Y | Beta öncesi: hesap silme ve veri dışa aktarma mobilde erişilebilir; gizlilik politikası ve KVKK aydınlatma metni yayında; Play Data Safety formu doldurulmuş. |
| MSEC-07 | O | Derin bağlantı ve bildirimden açılan ekranlar parametreleri doğrular ve oturum denetimini atlamaz. |
| MSEC-08 | O | İnceleme listesi: OWASP MASVS-L1. |

## 3. Repo ve geliştirme ortamı

- Sır taşıyan dosyalar (`.env`, `apps/mobile/.env`) gitignored'dır ve Claude Code tarafından okunmaz; `.env.example` dosyaları yalnız yer tutucu taşır.
- Docker Compose yalnız yerel geliştirme içindir: portlar loopback'e bağlıdır, Development ayarları ve yerel SA parolası paylaşılan bir sunucuda kullanılmaz.
- Sır, token veya kişisel veri PR açıklamasına, issue'ya veya commit mesajına yazılmaz.

## 4. Bağımlılık güvenliği

- NuGet: `NuGetAudit` (`all`), NU1901–NU1904 hata; restore sırasında NuGet zafiyet denetimi uygulanır. Kullanımdan kalkma ve lisans denetimi otomatik çalıştırılmaz.
- npm üretim bağımlılığı zafiyetleri otomatik denetlenmez; güncelleme öncesi manuel `pnpm audit --prod` incelemesi yapılabilir ([dependencies.md](dependencies.md) JS-07).
- Güncelleme ve lisans kuralları: [dependencies.md](dependencies.md).

## 5. İnceleme

- Commit öncesi inceleme ajanları bu kuralları uygular (backend için SEC, mobil için MSEC).
- Kimlik, yetki, sahiplik, girdi işleme veya sırla ilgili değişiklikte PR açmadan önce `/security-review` çalıştırılır.
- Bulunan açık `security` etiketli issue olur; K önemli açık P0 veya P1'dir ve sprint'e hemen alınır.

## 6. Bilinen sınırlar

- JWT durumsuz olduğu için çıkıştan veya parola sıfırlamadan sonra erişim token'ı en fazla 15 dk geçerli kalır.
- E-posta kuyruğu bellektedir; yeniden başlatmada kuyruktaki e-postalar kaybolabilir (#110).
- Açık sertleştirme işleri #109'da izlenir.
