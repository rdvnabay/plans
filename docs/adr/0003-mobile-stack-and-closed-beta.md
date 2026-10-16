# ADR 0003 — Mobil teknoloji yığını ve kapalı beta dağıtımı

- **Durum:** Önerildi (2026-10-16)
- **Kapsam:** `apps/mobile`, `packages/ui-tokens`, `packages/api-client`, CI/CD

## Bağlam

Mobil istemci (Expo SDK 57) web modüllerinin kısmi bir kopyası; oturum, çevrimdışı çalışma, bildirim, test ve dağıtım altyapısı yok (bkz. [docs/mobile/01-durum-analizi.md](../mobile/01-durum-analizi.md)). Hedef: Android'de günlük planlama → hedef → çalışma akışını sunan, **Play Store'da herkese açık yayın yerine sınırlı sayıda kullanıcının sınırlı süre test edeceği** kapalı beta sürümü.

## Karar

1. Expo + React Native (New Architecture) korunur; Sprint 1'de SDK 58'e yükseltilir ve development build'e geçilir.
2. Sunucu durumu TanStack Query; cihazdaki doğruluk kaynağı expo-sqlite + Drizzle; senkron outbox + idempotency + last-write-wins.
3. Kimlik doğrulama ASP.NET Identity bearer/refresh; token'lar expo-secure-store'da. `packages/api-client` platform bağımsız çekirdeğe ayrılır.
4. Tasarım token'ları `@personalhub/ui-tokens/native` altında (açık/koyu, AA kontrast testli).
5. Kalite: ESLint 9 (`eslint-config-expo`), Jest + RNTL, Vitest (shared), Maestro (E2E), Sentry.
6. Dağıtım: EAS Build/Update/Submit. **Birincil kanal Google Play kapalı test (closed testing) + Google Group**; hızlı iterasyon için EAS internal (preview) APK; Play hesabı yoksa Firebase App Distribution. Ayrıntı: [docs/mobile/04-kapali-test-dagitimi.md](../mobile/04-kapali-test-dagitimi.md).
7. Beta süresi uygulama içinde de sınırlandırılır: API'den okunan `betaEndsAt` / `minSupportedVersion` ile bilgilendirme ve kilit ekranı.

Tüm ayrıntı ve gerekçeler: [docs/mobile/03-teknoloji-kararlari.md](../mobile/03-teknoloji-kararlari.md).

## Sonuçlar

- (+) Web ile aynı dil/araçlar, paylaşılan tipler ve doğrulama; OTA ile hızlı beta düzeltmeleri.
- (+) Offline-first veri modeli Android kullanıcılarının rakiplerde en çok şikayet ettiği eksikliği kapatır.
- (−) Senkron mantığı bizim sorumluluğumuzda; backend'e delta/idempotency eklenmesi gerekir.
- (−) Development build zorunluluğu, Expo Go'ya göre ilk kurulum maliyeti getirir.

## Değerlendirilen alternatifler

- **Flutter / native Kotlin (Compose):** En iyi Android hissi, ancak TS paylaşımı ve ekip bilgisi kaybı; reddedildi.
- **PowerSync / WatermelonDB / Legend State:** bkz. 03 dokümanı; bugünkü ölçekte gereksiz bağımlılık veya olgunluk riski.
- **Yalnız EAS internal APK ile dağıtım:** En kolay ama link sızarsa erişim kontrolü yok, güncelleme/geri bildirim zayıf; yalnızca yardımcı kanal.
