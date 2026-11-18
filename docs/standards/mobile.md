# Mobil standardı

_`apps/mobile` (İvme) · Expo + React Native · Ortak TypeScript kuralları [typescript.md](typescript.md), arayüz kuralları [ui-ux.md](ui-ux.md), API istemcisi [api-http.md](api-http.md) §10, güvenlik [security.md](security.md)_

## 1. Yığın

İlke: mevcut yığınla uyumlu kal; yalnız ölçülebilir fayda varsa değiştir. Yeni bağımlılık bir PR kararıdır ([dependencies.md](dependencies.md)).

| Alan | Karar | Durum |
|---|---|---|
| Çatı | Expo (managed) + React Native, New Architecture | SDK 57; SDK 58 ve development build yayın aşamasında |
| Navigasyon | Expo Router (typed routes), derin bağlantı `personalhub://` | Mevcut |
| Sunucu durumu | TanStack Query v5; kalıcı önbellek AsyncStorage'ta (izin listesindeki sorgu kökleri, en çok 7 gün, çıkışta silinir); `onlineManager` NetInfo `isConnected`'a bağlı, çevrimdışıyken ekranların üstünde bant | Mevcut (`src/api/queryClient.ts`, `src/api/onlineStatus.ts`) |
| Cihazdaki veri | Gün planı ve tekrar kuralları AsyncStorage + outbox (`features/plan/planStore.ts`, `planSync.ts`) | Mevcut; SQLite + Drizzle yalnız ölçülen ihtiyaçla (#78) |
| İstemci durumu | React context (tercihler); global durum asgari, ek store kütüphanesi yok | Mevcut |
| Doğrulama | Sunucu son sözdür; istemcide yalnız UX için `packages/shared` kuralları | Mevcut |
| Tarih ve saat | `Intl` + `packages/shared` hesapları; ek tarih kütüphanesi yok | Mevcut |
| Kimlik | JWT (15 dk) + dönen refresh token; refresh SecureStore'da; Google ile giriş ([../guides/auth.md](../guides/auth.md)) | Mevcut |
| Bildirim | `expo-notifications` yerel; kanallar `reminders` ve `habits` (`digest` özet bildirimiyle eklenecek); exact alarm yalnız kullanıcı saat verdiğinde | Mevcut |
| Tasarım sistemi | `themedStyles` + `@personalhub/ui-tokens/native` (Plus Jakarta Sans, 11 sabit tipografi rolü, çift modlu paletler), `@expo/vector-icons`; UI kiti yok | Mevcut |
| Animasyon | Reanimated 4 + Gesture Handler; "hareketi azalt" ayarına saygı | Mevcut |
| Hata izleme | Sentry (`@sentry/react-native`) | Yayın aşamasında |
| Ürün analitiği | Kendi API'mize anonim asgari olay seti, açık rıza; üçüncü taraf SDK yok | Yayın aşamasında |
| Build ve dağıtım | EAS Build/Update/Submit, `runtimeVersion: fingerprint` ([../guides/mobile-release.md](../guides/mobile-release.md)) | Kısmen: `eas.json` var; projectId, runtimeVersion ve OTA yayın aşamasında |
| Lint ve biçim | ESLint 9 flat (`eslint-config-expo`) + Prettier | Mevcut |
| Test | Jest (`jest-expo`) + RNTL; `packages/shared`'da Vitest. Mevcut testler korunur, yeni test yazılmaz | Mevcut |
| Çoklu dil | Yok; metinler Türkçe ve bileşende. İkinci dil gelirse ADR ile | Karar |
| Feature flag | Yok; ihtiyaç doğarsa tek modülle | Karar |

## 2. Klasör yapısı

```text
apps/mobile/
  app/                    yalnız Expo Router rotaları; her dosya bir features/* ekranını dışa aktarır
    (tabs)/               Akış (index) · Ajanda (agenda) · Mağaza (store) · Alanlar (test)
    <alan>.tsx, profile   geri düğmeli yığın sayfaları
  src/
    features/<alan>/      ekran, özel bileşenler ve hook'lar, api.ts (Query anahtarları ve mutasyonlar)
    components/ui/        ortak UI primitive'leri (ScreenHeader, Card, Button, Chip, Sheet, QueryState …)
    api/                  HTTP istemcisi: client.ts, fetchApi.ts, config.ts, errors.ts, errorMessages.ts (kod → metin, dil anahtarlı)
    i18n/                 AppLocale, etkin dil ve `Accept-Language` eşlemesi
    auth/                 oturum, token saklama, yenileme
    state/                küçük global durumlar (tema ve tercihler, withTheme)
    hooks/                özellikten bağımsız hook'lar
    theme.ts              tema ve themedStyles
```

## 3. Kurallar

| ID | Önem | Kural |
|---|---|---|
| MOB-01 | Y | `app/` dosyaları incedir: bir `features/*` ekranını dışa aktarır, veri ve iş mantığı içermez. Yeni rota ekranı `withTheme(...)` ile dışa aktarılır. |
| MOB-02 | Y | Yeni alan ekranı `src/features/<alan>/` (ekran + `api.ts`) altındadır. Alan ekranı deseni: geri + başlık → 2–3 özet sayaç → bölüm seçici (Kaydet/Çalış/Oku · Geçmiş · İstatistik) → klavyesiz form (adımlayıcı, hazır değer çipleri) → sonuç mesajı. |
| MOB-03 | Y | Özellikler birbirinin iç dosyasını import etmez; ortak ihtiyaç `components/`, `hooks/` veya `packages/shared`'a taşınır. |
| MOB-04 | K | Veri çekme TanStack Query ile; `useEffect` içinde `fetch` + `setState` yok. Kayıttan sonra ilgili sorgular (alanın verisi, Bugün özeti) invalidate edilir. |
| MOB-05 | Y | Stiller `themedStyles(() => ({ … }))` ile yazılır; bileşenlerde `StyleSheet.create`, `nativeColors`, ham hex, `rgb`/`rgba`/`hsl` ve renk dizesine hex-alfa ekleme (`${color}18`) yasaktır (`apps/mobile/eslint.config.js` ile kilitlidir). Renkler modül seviyesinde sabitlenmez; yumuşak zeminler (`*Soft`, `onPrimaryOverlay`) ve kart üzeri vurgu metni (`accentText`) tüm `nativeThemes` temalarından okunur. Ham `fontSize`, `fontWeight`, `fontFamily` ve `lineHeight` yazılmaz; yalnız `mobileTheme.type.<rol>` (Plus Jakarta Sans, ≥12sp) kullanılır. Yeni renk token'ı tüm temalara (`nativeThemes`) eklenir. Satır içi stil yalnız dinamik değer için. |
| MOB-06 | Y | Platformdan bağımsız iş mantığı (ayrıştırıcı, skor, tarih ve kapasite hesabı) `packages/shared`'dadır; ekranda hesap yapılmaz. |
| MOB-07 | Y | Bileşen yaklaşık 200 satırı geçmez; dosya başına tek ana bileşen. |
| MOB-08 | Y | Kullanıcıya eyleme dönük Türkçe hata mesajı, teknik ayrıntı Sentry'ye; boş `catch {}` yalnız gerekçe yorumuyla. API hatasının metni `code` + `params` ile `src/api/errorMessages.ts` kataloğundan üretilir; sunucu `detail`/`title` yalnız yedektir ve katalog dil anahtarlıdır (`src/i18n/locale.ts`, API-20). |
| MOB-09 | K | Token yalnız SecureStore'da; log, analitik ve Sentry'ye kişisel içerik (plan ve kayıt metni, not, e-posta) gönderilmez ([security.md](security.md)). |
| MOB-10 | O | 50+ öğeli liste FlashList, pahalı hesap `useMemo`, görsel `expo-image` ile (paket gerektiğinde eklenir). |
| MOB-11 | Y | Bağımlılık `apps/mobile` içinde `npx expo install <paket>` ile eklenir; gerekçe PR'da. Expo SDK yükseltmesi ayrı PR'dır (`npx expo install --fix`, `npx expo-doctor` temiz). |
| MOB-12 | O | Native değişiklik (yeni native paket, `app.config.ts` plugin veya izin) yeni build ister; yalnız JS ve asset değişikliği OTA ile gider. |
| MOB-13 | Y | `.env` commit edilmez; ortam değerleri `eas.json` profilleri ve EAS ortam değişkenleriyle verilir. Geliştirmede API adresi Metro host'undan türetilir (`apps/mobile/README.md`). |
| MOB-14 | O | Lint uyarısız kalır (`--max-warnings=0`); kural kapatmak için satır içi `eslint-disable` yalnız gerekçe yorumuyla. |
| MOB-15 | O | Bildirim kanal kimlikleri (`reminders`, `habits`) yayından sonra değiştirilmez; yeni kanal eklenebilir, var olan yeniden adlandırılmaz. |

## 4. Kalite kapısı

- **Yerel, commit öncesi** (repo kökünden): `pnpm --filter @personalhub/mobile type-check` (staged dosyalarda ESLint `--fix` + Prettier `pre-commit` hook'unda otomatik çalışır; tam lint `pnpm --filter @personalhub/mobile lint`); paket değiştiyse `pnpm --filter <paket> type-check`. Yeni worktree'de `pnpm install` yerine `node scripts/init-worktree.mjs` (`pretype-check`/`prelint` ile otomatik) kullanılır.
- **Testler yerelde veya otomatik iş akışlarında çalıştırılmaz.** Değiştirilmiş mobil kod için `type-check` ve staged `lint` yerel kalite kapısında çalıştırılır.
- **İnceleme:** staged diff `mobile-reviewer` ajanına incelettirilir; K ve Y bulgular commit'ten önce düzeltilir.
- **UI değişikliğinde** PR'a açık ve koyu tema ile %200 yazı ölçeği ekran görüntüsü eklenir ([ui-ux.md](ui-ux.md) §13).

## 5. Komutlar

| Amaç | Komut (repo kökünden) |
|---|---|
| Kurulum | `pnpm install --frozen-lockfile` (yalnız kökten) |
| Geliştirme sunucusu | `pnpm --filter @personalhub/mobile start` |
| Lint / tip kontrolü | `pnpm --filter @personalhub/mobile lint` · `type-check` |
| Expo sağlık kontrolü | `pnpm --filter @personalhub/mobile expo-doctor` (`doctor` pnpm'in yerleşik komutudur, script'i çalıştırmaz) |
| Development build | `pnpm --filter @personalhub/mobile build:dev` |
| Preview build / OTA | `pnpm --filter @personalhub/mobile build:preview` · `update:preview` |
