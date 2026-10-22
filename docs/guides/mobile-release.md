# Mobil dağıtım: EAS ve kapalı test

_Amaç: uygulamayı herkese açık yayınlamadan **belirli kişilere, belirli bir süre** test ettirmek ve yapılandırılmış geri bildirim toplamak. Kaynaklar: [../product/research.md](../product/research.md) §4._

## 1. EAS: build ve OTA

| Profil | Çıktı | Kanal | Kullanım |
|---|---|---|---|
| `development` | Dev client APK | `development` | Geliştirme; yerel modüller (bildirim, SecureStore, Google girişi, Sentry) |
| `preview` | Internal APK | `preview` | Geliştirici cihazlarında hızlı doğrulama, internal halka |
| `production` | AAB | `production` | Play kapalı test ve sonrası |

- **Bugünkü durum:** profiller `eas.json`'da hazır; `eas init` (projectId), `runtimeVersion: fingerprint` ve `expo-updates` yayın aşamasında eklenir. O zamana kadar OTA kullanılmaz.
- **Ön koşullar:** `eas init` ile `projectId`, repo secret `EXPO_TOKEN`, EAS ortam değişkenleri (`EXPO_PUBLIC_API_BASE_URL`, `SENTRY_AUTH_TOKEN`). Sırlar repoya girmez.
- **İş akışı:** `.github/workflows/mobile-eas.yml` elle tetiklenir: `build` (EAS Build, `preview`/`production`) veya `update` (EAS Update OTA).
- **Yerelden:** `pnpm --filter @personalhub/mobile build:dev`, `build:preview`, `update:preview`.
- **Native mi, OTA mı:** yeni native paket, `app.config.ts` plugin veya izin değişikliği yeni build ister; yalnız JS ve asset değişikliği OTA ile gider. `runtimeVersion` politikası `fingerprint`'tir; uyumsuz OTA eski build'e inmez.

## 2. Dağıtım kanalları

| Ölçüt | Play **Internal** testing | Play **Closed** testing | Firebase App Distribution | EAS internal (APK bağlantısı) |
|---|---|---|---|---|
| Kapasite | ≤100 tester | Pratikte sınırsız (liste / Google Group) | 500 tester/proje | Sınırsız (bağlantı) |
| Kurulum | Play Store, opt-in bağlantısı | Play Store, opt-in bağlantısı | App Tester / e-posta | APK indir, "bilinmeyen kaynak" izni |
| Erişim denetimi | E-posta listesi | E-posta listesi / Google Group | Davet + kaldırma | **Yok**: bağlantıyı bilen indirir |
| Otomatik güncelleme | Evet | Evet | Bildirim, elle kurulum | Hayır (EAS Update ile JS OTA mümkün) |
| İnceleme süresi | Yok veya çok kısa | Play incelemesi (saatler–günler) | Yok | Yok |
| Geri bildirim | Sınırlı | Play özel geri bildirim | Uygulama içi ekran görüntülü | Yok (Sentry/form gerekir) |
| İleride Play'e çıkış | Saymaz | **Kişisel hesapta ön koşul:** ≥12 tester, 14 gün kesintisiz | Saymaz | Saymaz |
| Maliyet | Play hesabı (tek sefer 25 $) | Aynı | Ücretsiz | EAS ücretsiz katman |

**Birincil kanal: Google Play kapalı test (tek Google Group ile).** Play'in güvenli kurulum ve güncelleme akışı kullanılır; erişim Google Group üyeliğiyle açılıp kapanır, bu da beta süresini sınırlamayı sağlar. Production'a çıkma kararı verilirse 12 tester/14 gün ön koşulu bu süreçte karşılanır.

**Yardımcı kanallar:** Internal testing (geliştirici + 2–3 güvenilir kişi; kapalı test öncesi duman testi halkası), EAS preview APK (bağlantılar beta kullanıcılarıyla paylaşılmaz), Firebase App Distribution (Play hesabı açılamazsa yedek).

```text
dev (development build) ─▶ internal (Play internal / EAS preview) ─▶ kapalı beta (Play closed, Google Group)
          her PR                      sprint sonu RC                             beta penceresi
```

## 3. Süre ve erişim sınırlama

1. **Kanal:** kapalı teste yalnız beta Google Group'u eklenir; beta sonunda grup kapatılır veya test durdurulur.
2. **Uygulama (çift güvence):** API'nin yapılandırma ucu `betaEndsAt` ve `minSupportedVersion` döner. `betaEndsAt`'ten 3 gün önce bilgilendirme kartı, sonrasında salt okunur mod ve veri dışa aktarma; `minSupportedVersion` altındaki build "Güncelle" ekranı gösterir.
3. **Hesap:** beta hesapları davetle açılır; beta sunucusunda kayıt kapalı veya davet kodu zorunlu.
4. **Veri:** beta sonunda dışa aktarma ve hesap silme seçeneği; beta sunucusu verisi ilan edilen tarihte silinir (gizlilik metninde yazılı).

## 4. Geri bildirim

| Yöntem | Ne için | Ne zaman |
|---|---|---|
| Uygulama içi "Geri bildirim gönder" → Sentry User Feedback (ekran görüntüsü + son hata bağlamı) | Hata, kafa karışıklığı | Her an |
| Otomatik hata ve çökme raporu (Sentry) | Çökmeler, ANR, API hataları | Sürekli |
| Anonim kullanım olayları (açık rıza ile) | Aktivasyon ve elde tutma | Sürekli |
| Haftalık 3 soruluk anket (uygulama içi kart) | Değer algısı | Beta haftası 1 ve 2 sonu |
| Kapanış anketi + 3–5 kısa görüşme | Derin içgörü | Beta sonu |

**Beta metrikleri:** D1/D7 elde tutma, "günü planla" ritüelini haftada en az 4 gün yapan kullanıcı oranı, crash-free oturum ≥ %99.5, SUS ≥ 70, P0/P1 hata sayısı.

## 5. Sürüm ve kanal yönetimi

- **Sürüm:** `expo.version` SemVer'dir ve beta boyunca `0.y.z`'dir (bugün `app.json`'da `1.0.0`; ilk beta build'inde düzeltilir). Android `versionCode` EAS tarafından otomatik artırılır. Etiket `mobile-v<semver>` ([../standards/git.md](../standards/git.md) BRK-05).
- **OTA:** JS düzeltmeleri `eas update --channel production`; native değişiklik yeni build ve Play'e yükleme.
- **Geri alma:** `eas update:rollback` veya önceki Play sürümüne dönüş.
- **Sürüm notu:** her build için Türkçe "Bu sürümde neler var / test etmenizi istediklerimiz" (Play "What to test").

## 6. Beta öncesi kontrol listesi

- [ ] Play Console geliştirici hesabı ve uygulama kaydı (`com.personalhub.app`)
- [ ] Gizlilik politikası URL'i, gerçek veri işleme uygulamasıyla tutarlı Data Safety formu, içerik derecelendirmesi
- [ ] Android bulut yedeklemesi ve cihazlar arası veri aktarımı kuralları kişisel uygulama verisini dışlıyor
- [ ] Beta API ortamı (HTTPS), davet kodları, yapılandırma ucu
- [ ] Sentry projesi ve `SENTRY_AUTH_TOKEN` EAS ortam değişkeni
- [ ] Google Group, davet e-postası ve ekran görüntülü kurulum rehberi
- [ ] Geri bildirim formu ve anket bağlantıları
- [ ] Kritik akışlarda elle duman testi geçti; internal halkada crash-free ≥ %99.5
