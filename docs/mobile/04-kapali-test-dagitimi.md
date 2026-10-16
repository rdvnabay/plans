# 04 — Kapalı Test (Beta) Dağıtımı

> Amaç: Uygulamayı herkese açık yayınlamadan **belirli kişilere, belirli bir süre** test ettirmek ve yapılandırılmış geri bildirim toplamak. Kaynaklar: [02-arastirma.md §4](02-arastirma.md).

## 1. Seçeneklerin karşılaştırması

| Kriter | Play **Internal** testing | Play **Closed** testing | Firebase App Distribution | EAS internal (APK linki) |
|---|---|---|---|---|
| Kapasite | ≤100 tester | Pratikte sınırsız (liste / Google Group) | 500 tester/proje | Sınırsız (link) |
| Kurulum (tester için) | Play Store'dan, opt-in linki | Play Store'dan, opt-in linki | App Tester uygulaması / e-posta | APK indir, "bilinmeyen kaynak" izni |
| Erişim kontrolü | E-posta listesi | E-posta listesi / Google Group | Davet + kaldırma | **Yok** — linki bilen indirir |
| Otomatik güncelleme | Evet (Play) | Evet (Play) | Bildirim, elle kurulum | Hayır (EAS Update ile JS OTA mümkün) |
| İnceleme süresi | Yok/çok kısa | Play incelemesi (saatler–günler) | Yok | Yok |
| Geri bildirim | Sınırlı | Play özel geri bildirim | **Uygulama içi ekran görüntülü geri bildirim** | Yok (Sentry/form gerekir) |
| Play Store'a ileride çıkış | Saymaz | **Kişisel hesaplarda zorunlu ön koşul:** ≥12 tester, 14 gün kesintisiz | Saymaz | Saymaz |
| Maliyet | Play hesabı (tek sefer 25 $) | Aynı | Ücretsiz | EAS ücretsiz katman (build kuyruğu) |

## 2. Öneri

**Birincil kanal: Google Play Closed testing (tek Google Group ile).**

- Play'in güvenli kurulum/güncelleme akışı; tester'lar sıradan bir uygulama gibi kurar.
- Erişim, Google Group üyeliğiyle açılır/kapanır → **süre sınırlaması**: beta bitiminde gruptan çıkarma veya testi durdurma.
- İleride production'a çıkma kararı verilirse, 12 tester/14 gün ön koşulu bu süreçte zaten sağlanır.

**Yardımcı kanallar:**

- **Internal testing** (≤100): geliştirici + 2–3 güvenilir kişi; closed teste gitmeden önce "duman testi" halkası.
- **EAS internal (preview) APK**: Play incelemesini beklemeden geliştirici cihazlarında hızlı doğrulama; linkler beta kullanıcılarıyla paylaşılmaz.
- **Firebase App Distribution**: Play geliştirici hesabı açılamazsa birincil kanalın yerine geçer.

### Halkalar (rings)

```
dev (development build) ─▶ internal (Play internal / EAS preview) ─▶ closed beta (Play closed, Google Group)
          her PR                     her sprint sonu RC                          beta penceresi
```

## 3. Süre ve erişim sınırlama

1. **Kanal düzeyi:** Closed test'e yalnızca `rota-beta@googlegroups.com` (örnek) grubu eklenir; beta sonunda grup kapatılır veya test durdurulur.
2. **Uygulama düzeyi (çift güvence):** API `GET /api/v1/app-config` → `{ betaEndsAt, minSupportedVersion, feedbackUrl }`.
   - `betaEndsAt` yaklaşınca 3 gün önceden bilgilendirme kartı; sonrasında salt-okunur mod + veri dışa aktarma ekranı (veri kaybı yok).
   - `minSupportedVersion` altındaki build'ler "Güncelle" ekranı gösterir.
3. **Hesap düzeyi:** Beta hesapları davet koduyla oluşturulur; kayıt (register) uç noktası beta sunucusunda kapalı veya davet kodu zorunlu.
4. **Veri:** Beta sonunda kullanıcıya dışa aktarma ve hesap silme seçeneği; beta sunucusu verisi ilan edilen tarihte silinir (gizlilik metninde yazılı).

## 4. Geri bildirim toplama

| Yöntem | Ne için | Ne zaman |
|---|---|---|
| Uygulama içi "Geri bildirim gönder" (Profil + cihaz sallama opsiyonel) → Sentry User Feedback (ekran görüntüsü + son hata bağlamı) | Hata, kafa karışıklığı | Her an |
| Otomatik hata/crash raporu (Sentry) | Çökmeler, ANR, API hataları | Sürekli |
| Anonim kullanım olayları (açık rıza ile) | Aktivasyon/elde tutma metrikleri | Sürekli |
| Haftalık 3 soruluk anket (uygulama içi kart, Google Forms linki) | Değer algısı, en çok/az sevilen | Beta haftası 1 ve 2 sonu |
| Kapanış anketi + 3–5 kısa görüşme (20 dk) | Derin içgörü | Beta sonu |

**Başarı metrikleri (beta):** D1/D7 elde tutma, "günü planla" ritüelini haftada ≥4 gün yapan kullanıcı oranı, crash-free oturum ≥ %99.5, SUS ≥ 70, kritik (P0/P1) hata sayısı.

## 5. Sürüm ve kanal yönetimi

- **Versiyonlama:** `expo.version` = SemVer (`0.y.z` beta boyunca); Android `versionCode` EAS tarafından otomatik artırılır (`autoIncrement`).
- **EAS kanalları:** `preview` (internal), `production` (Play closed test build'leri). JS düzeltmeleri `eas update --channel production` ile; native değişiklik → yeni build + Play'e yükleme.
- **Geri alma:** `eas update:rollback` veya önceki Play sürümüne dönme.
- **Sürüm notları:** Her build için Türkçe "Bu sürümde neler var / test etmenizi istediklerimiz" metni (Play "What to test" alanı).

## 6. Beta öncesi kontrol listesi

- [ ] Play Console geliştirici hesabı (kişisel/kurumsal kararı) ve uygulama kaydı (`com.personalhub.app`)
- [ ] Gizlilik politikası URL'i, Data Safety formu, içerik derecelendirmesi
- [ ] Beta API ortamı (HTTPS), davet kodları, `app-config` uç noktası
- [ ] Sentry projesi, `SENTRY_AUTH_TOKEN` EAS ortam değişkeni
- [ ] Google Group + davet e-postası + kurulum rehberi (ekran görüntülü)
- [ ] Geri bildirim formu ve anket linkleri
- [ ] Maestro duman testi yeşil, crash-free ≥ %99.5 (internal halkada)
