# ADR 0003 — Mobil teknoloji yığını ve kapalı beta dağıtımı

- **Durum:** Kabul edildi (2026-10-16); kısmen değiştirildi: [ADR 0006](0006-decision-consolidation.md) (2026-10-20)
- **Kapsam:** `apps/mobile`, `packages/ui-tokens`, `packages/api-client`, CI/CD

## Bağlam

Mobil istemci (Expo SDK 57) web modüllerinin kısmi bir kopyası; oturum, çevrimdışı çalışma, bildirim, test ve dağıtım altyapısı yok (o günkü durum analizi git geçmişinde: `docs/mobile/01-durum-analizi.md`). Hedef: Android'de günlük planlama → hedef → çalışma akışını sunan, **Play Store'da herkese açık yayın yerine sınırlı sayıda kullanıcının sınırlı süre test edeceği** kapalı beta sürümü.

## Karar

1. Expo + React Native (New Architecture) korunur; Sprint 1'de SDK 58'e yükseltilir ve development build'e geçilir.
2. Sunucu durumu TanStack Query; cihazdaki doğruluk kaynağı expo-sqlite + Drizzle; senkron outbox + idempotency + last-write-wins.
3. Kimlik doğrulama ASP.NET Identity bearer/refresh; token'lar expo-secure-store'da. `packages/api-client` platform bağımsız çekirdeğe ayrılır.
4. Tasarım token'ları `@personalhub/ui-tokens/native` altında (açık/koyu, AA kontrast testli).
5. Kalite: ESLint 9 (`eslint-config-expo`), Jest + RNTL, Vitest (shared), Maestro (E2E), Sentry.
6. Dağıtım: EAS Build/Update/Submit. **Birincil kanal Google Play kapalı test (closed testing) + Google Group**; hızlı iterasyon için EAS internal (preview) APK; Play hesabı yoksa Firebase App Distribution. Ayrıntı: [../guides/mobile-release.md](../guides/mobile-release.md).
7. Beta süresi uygulama içinde de sınırlandırılır: API'den okunan `betaEndsAt` / `minSupportedVersion` ile bilgilendirme ve kilit ekranı.

Güncel yığın: [../standards/mobile.md](../standards/mobile.md) §1. Uygulanmayan maddeler (Zustand, react-hook-form, date-fns, Maestro) ADR 0006 ile düştü; SQLite + Drizzle kararı #78'de.

## Sonuçlar

- (+) Web ile aynı dil/araçlar, paylaşılan tipler ve doğrulama; OTA ile hızlı beta düzeltmeleri.
- (+) Offline-first veri modeli Android kullanıcılarının rakiplerde en çok şikayet ettiği eksikliği kapatır.
- (−) Senkron mantığı bizim sorumluluğumuzda; backend'e delta/idempotency eklenmesi gerekir.
- (−) Development build zorunluluğu, Expo Go'ya göre ilk kurulum maliyeti getirir.

## Değerlendirilen alternatifler

- **Flutter / native Kotlin (Compose):** En iyi Android hissi, ancak TS paylaşımı ve ekip bilgisi kaybı; reddedildi.
- **PowerSync / WatermelonDB / Legend State:** bkz. 03 dokümanı; bugünkü ölçekte gereksiz bağımlılık veya olgunluk riski.
- **Yalnız EAS internal APK ile dağıtım:** En kolay ama link sızarsa erişim kontrolü yok, güncelleme/geri bildirim zayıf; yalnızca yardımcı kanal.
