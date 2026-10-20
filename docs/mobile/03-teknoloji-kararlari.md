# 03 — Teknoloji Kararları (Mobil)

> Karar kaydı: [ADR 0003](../adr/0003-mobile-stack-and-closed-beta.md). Gerekçelerin kaynakları: [02-arastirma.md](02-arastirma.md) §5.
> İlke: **mevcut yığınla uyumlu kal, yalnızca ölçülebilir fayda varsa değiştir.** Yeni bağımlılık eklemek bir PR kararıdır (bkz. [07-gelistirme-sureci.md](07-gelistirme-sureci.md) §6).

## Karar tablosu

| Alan | Karar | Durum | Gerekçe / not |
|---|---|---|---|
| Çatı | **Expo (managed) + React Native, New Architecture** | Korunur | Monorepo TS/React bilgi birikimi, EAS ile build/OTA. Flutter/Kotlin'e geçiş paylaşılan TS paketlerini ve web ile ortak sözleşmeleri boşa çıkarır. |
| SDK | SDK 57 → **SDK 58 (RN 0.88)** yükseltmesi Sprint 1'in ilk işi | Planlı | Yeni Expo Go yalnızca SDK 58'i destekliyor; R8 varsayılan; `expo-widgets`. Yükseltme `npx expo install --fix` + `npx expo-doctor` ile yapılır. |
| Çalışma ortamı | **Development build (`expo-dev-client`)**; Expo Go yalnızca hızlı deneme | Planlı (S1) | Bildirim, SecureStore, Sentry, widget gibi native modüller Expo Go'ya bağımlı kalmamalı. |
| Navigasyon | **Expo Router** (typed routes) | Korunur | Dosya tabanlı, derin bağlantı (`personalhub://`) ve widget/bildirimden ekran açma kolay. |
| Sunucu durumu | **TanStack Query v5** (+ `persistQueryClient`, AsyncStorage persister) | Planlı (S1) | Web ile aynı kütüphane; `useEffect`+`fetch` tekrarlarını kaldırır; retry, iptal, stale-while-revalidate. |
| Yerel veri / offline | **expo-sqlite + Drizzle ORM** (`useLiveQuery`), **outbox** tablosu ile senkron | Planlı (S3); günlük plan için ara çözüm uygulandı | Plan/görev/alışkanlık verisi cihazda doğruluk kaynağı; outbox kayıtları istemci kimliğiyle (UUID) API'ye gönderilir, tekrar gönderim güvenlidir. Çakışma: gün kaydında sürüm (`version`) + üç yollu birleştirme (aşağıda). WatermelonDB (bakım yavaş), Legend State v3 (beta), PowerSync (harici servis) elendi. Bu veri TanStack Query ile değil outbox'lı yerel depoyla yönetilir; TanStack Query sunucu durumu (özet, istatistik, liste) içindir. |
| İstemci UI durumu | React context (tercihler) + gerektiğinde **Zustand** | Kısmen mevcut | Web ile aynı; global state minimumda tutulur. |
| Formlar / doğrulama | **zod** şemaları `packages/shared`'da + `react-hook-form` | Planlı (S2) | DRY: aynı şema web ve API sözleşmesiyle hizalı. |
| API istemcisi | `packages/api-client`'ı **platform bağımsız çekirdek + adaptör** yapısına ayır (`baseUrl`, `tokenStore`, `onAuthExpired`) | Planlı (S1) | Mobil `src/api/client.ts` içindeki uç nokta tekrarını kaldırır. |
| Kimlik doğrulama | ASP.NET Identity + **JWT erişim token'ı (15 dk) + her kullanımda dönen refresh token** (`/api/v1/auth/login`, `/register`, `/google`, `/refresh`, `/logout`); refresh token **expo-secure-store**'da, erişim token'ı yalnız bellekte; 401'de tek seferlik (single-flight) refresh, başarısızsa çıkış; Google ile giriş ücretsiz `@react-native-google-signin/google-signin` | Mevcut — ayrıntı `docs/security/auth.md` | API zaten Identity bearer kullanıyor; misafir başlığı yalnız Development. Beta için davetli hesaplar (kayıt kapalı veya davet kodu). |
| Bildirimler | **expo-notifications** (yerel); kanallar: `reminders`, `habits`, `digest`; exact alarm yalnızca kullanıcı saat verdiğinde (`SCHEDULE_EXACT_ALARM` izni), aksi halde best-effort | Planlı (S4) | Android 13+ izni bağlam içinde; `USE_EXACT_ALARM` Play politikası nedeniyle kullanılmaz. Remote push beta kapsamı dışında. |
| Widget | **expo-widgets** (SDK 58) — "Sıradaki blok", "Bugünkü alışkanlıklar" | Esnek (S6, stretch) | Rakiplerin Android'deki en büyük boşluğu. |
| Tasarım sistemi | `StyleSheet` + **`@personalhub/ui-tokens/native`** (açık/koyu), `@expo/vector-icons`; ağır UI kiti yok | Token'lar eklendi (S0) | Bileşen kütüphanesi bağımlılığı yerine kendi primitive'lerimiz; Material 3 ilkeleri (bkz. 06). Uzun listeler için **FlashList**. Gerekirse `@expo/ui` (Jetpack Compose) bileşenleri. |
| Animasyon / jest | react-native-reanimated 4 + gesture-handler (mevcut) | Korunur | Kaydırma eylemleri, bottom sheet; "hareketi azalt" ayarına saygı. |
| Tarih/saat | `Intl` + **date-fns** (`tr` locale), saat dilimi kullanıcı tercihinden | Planlı (S2) | Elle "SS:DD" metin girişi kaldırılır; native tarih/saat seçici. |
| Hata izleme | **Sentry** (`@sentry/react-native`, Expo config plugin, EAS secret `SENTRY_AUTH_TOKEN`) + Sentry User Feedback | Planlı (S1) | Source map + native crash; beta geri bildirimi için ekran görüntülü form. Alternatif: EAS Observe (değerlendirme S6). |
| Ürün analitiği | Kendi API'mize **asgari, anonim olay seti** (ör. `plan_created`, `day_closed`, `focus_completed`) — açık rıza ile | Planlı (S5) | KVKK: kişisel içerik (görev metni) asla gönderilmez; 3. taraf analitik SDK'sı yok. |
| Test | **Jest (`jest-expo`) + React Native Testing Library** (bileşen/hook), **Vitest** (`packages/shared` saf mantık), **Maestro** (Android E2E akışları) | Jest+RNTL kuruldu (S0), Maestro S2 | Kritik akışlar: giriş, hızlı ekle, blok tamamla, gün kapanışı. |
| Lint / format | **ESLint 9 flat config (`eslint-config-expo`)** + Prettier (kökte tek yapılandırma) | Kuruldu (S0) | `pre-commit` hook'u lint-staged ile ikisini staged dosyalara uygular (bkz. 07 §3). |
| CI | GitHub Actions `mobile.yml`: `pnpm format:check`, turbo ile `lint`, `type-check`, `test` (API ayrı `api.yml`'de); **EAS Build** manuel/etiketli iş akışı | Kuruldu (S0) | `.github/workflows/mobile-eas.yml` (workflow_dispatch). |
| CD | **EAS Build** profilleri: `development` (dev client APK), `preview` (internal APK, kanal `preview`), `production` (AAB, kanal `production`); **EAS Update** ile OTA; **EAS Submit** → Play kapalı test | `eas.json` eklendi (S0); `eas init` S1 | Native değişiklik → yeni build; JS değişikliği → OTA. `runtimeVersion` politikası: `fingerprint`. |
| Ortam yapılandırması | `EXPO_PUBLIC_API_BASE_URL` build profiline göre (`eas.json` `env`); sırlar EAS environment variables'da | S1 | Repoya sır girmez; `.env` yalnız yerel. |

## Çevrimdışı-öncelikli veri modeli (S3 taslağı)

```
SQLite (cihaz)                            .NET API
┌───────────────┐   okuma: useLiveQuery   ┌──────────────────────────┐
│ tasks, blocks │◀──────── UI             │ /api/v1/plans, /tasks …  │
│ habits, logs  │                          │ (updatedAt, deletedAt,   │
│ outbox        │── POST/PUT (Idempotency-Key) ─▶  clientId alanları)  │
│ sync_state    │◀── GET ?since=cursor ───│                          │
└───────────────┘                          └──────────────────────────┘
```

- Her yazma: yerel tabloya + `outbox`'a aynı transaction'da. UI anında güncellenir.
- Senkron tetikleyiciler: uygulama öne gelince, ağ geri gelince, 15 dk'da bir (öndeyken), elle "yenile".
- Çakışma: kayıt bazında `updatedAt` last-write-wins; silme `deletedAt` (soft delete). Tek kullanıcı/çok cihaz senaryosu için yeterli; gerekirse alan bazlı birleştirme.
- **Backend gereksinimi (S3):** ilgili varlıklara `UpdatedAt`/`DeletedAt`, `?since=` delta uç noktaları, `Idempotency-Key` desteği.

### Günlük plan: uygulanan ara çözüm

SQLite'a geçişe kadar günlük plan ve tekrarlayan planlar bu modeli AsyncStorage üzerinde uygular
(`apps/mobile/src/features/plan/planStore.ts`, `planSync.ts`):

- **Depo:** gün başına bir kayıt + tekrar kuralları; arayüz yalnız yerel depodan okur. Tekrar kuralları günlere yazılmaz, gün okunurken örneklenir.
- **Outbox:** her yazma kalıcı kuyruğa girer (`day`, `createRule`, `updateRule`, `deleteRule`); aynı günün gönderimleri birleştirilir. Kimlikler cihazda UUID olarak üretilir (`createRule.id`, bölmede `newPlanId`), sunucu aynı kimlikle tekrar gönderimi yeni kayıt saymaz. Ağ/oturum hatasında kuyruk bekler; 4xx kalıcı redde kayıt atlanır.
- **Tetikleyiciler:** her değişiklik, uygulama açılışı, oturum açılışı ve uygulama öne gelişi. Gün ilk açıldığında sunucudaki hali çekilir (o gün için bekleyen gönderim yoksa).
- **Çakışma:** `DailyTimelineDays.Version` her kayıtta artar; istemci son bildiği sürümü `expectedVersion` ile gönderir (kayıt yoksa 0). Sunucu 409 dönerse istemci güncel hali çeker ve son eşitlenen hal (taban) ile **plan bazında üç yollu birleştirir** (`mergeDayPlans`): yalnız bir tarafın değiştirdiği plan o taraftan, iki taraf da değiştirdiyse bu cihazdan; eklenenler iki taraftan korunur, öbür tarafın değiştirmediği silmeler uygulanır.
- **Çıkış:** plan verisi, kuyruk ve tabanlar cihazdan silinir; sonraki hesap görmez ve ona gönderilmez.

## Güvenlik ve gizlilik asgari şartları

- Token'lar yalnızca SecureStore'da; AsyncStorage/SQLite'a yazılmaz. Loglarda token/kişisel içerik yok.
- Üretim/beta API yalnız HTTPS; `usesCleartextTraffic` yalnız development profili.
- Hesap silme ve veri dışa aktarma (API'de `ExportController` mevcut) beta öncesi mobilden erişilebilir.
- Gizlilik politikası + KVKK aydınlatma metni beta daveti öncesi hazır (Play kapalı test için de gerekli).
