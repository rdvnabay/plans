# 07 — Mobil Geliştirme Süreci ve Kural Seti

> Genel mühendislik standartları: [docs/architecture/standards.md](../architecture/standards.md), [ADR 0001](../adr/0001-frontend-standards-adoption.md). Bu doküman mobil için ek ve öncelikli kuralları tanımlar.

## 1. Komutlar

| Amaç | Komut (repo kökünden) |
|---|---|
| Geliştirme sunucusu | `pnpm --filter @personalhub/mobile start` |
| Lint | `pnpm --filter @personalhub/mobile lint` |
| Tip kontrolü | `pnpm --filter @personalhub/mobile type-check` |
| Test | `pnpm --filter @personalhub/mobile test` |
| Paylaşılan mantık testleri | `pnpm --filter @personalhub/shared test` |
| Tüm kalite kapıları | `pnpm lint && pnpm type-check && pnpm test` |
| Expo sağlık kontrolü | `pnpm --filter @personalhub/mobile doctor` |
| Dev build (S1 sonrası) | `pnpm --filter @personalhub/mobile build:dev` |

Bağımlılık eklerken **`npx expo install <paket>`** (apps/mobile içinde) kullanılır; SDK ile uyumlu sürümü seçer.

## 2. Klasör yapısı (hedef)

```
apps/mobile/
├─ app/                      # Yalnızca route dosyaları (Expo Router). İnce: veri/iş mantığı yok.
│  ├─ (auth)/                # giriş, davet kodu (S1)
│  ├─ (tabs)/                # today, plan, study, goals, more (S2)
│  └─ _layout.tsx
├─ src/
│  ├─ features/<özellik>/    # today, inbox, planner, habits, goals, focus, review, auth …
│  │  ├─ components/         # Özelliğe özel bileşenler
│  │  ├─ hooks/              # useTodayPlan, useQuickAdd …
│  │  ├─ api.ts              # Query/mutation tanımları (query key fabrikası)
│  │  └─ __tests__/
│  ├─ components/            # Paylaşılan UI primitive'leri (Screen, Panel, Action …)
│  ├─ data/                  # SQLite şeması, migration, outbox/sync (S3)
│  ├─ lib/                   # api istemcisi adaptörü, notifications, haptics, analytics, sentry
│  ├─ state/                 # Küçük global durumlar (tercihler)
│  ├─ theme/                 # ui-tokens/native → tema sağlayıcı, useTheme (S1)
│  └─ __tests__/
├─ eas.json · eslint.config.js · jest.setup.ts · lint-staged.config.js · CLAUDE.md
```

Kurallar:
- `app/` dosyaları bir `features/*` ekran bileşenini dışa aktarmaktan fazlasını yapmaz (S2'den itibaren yeni ekranlar için zorunlu).
- Platformdan bağımsız iş mantığı (ayrıştırıcı, skor, tarih hesapları) **`packages/shared`** içinde, Vitest testli.
- Özellikler birbirinin iç dosyalarını import etmez; ortak ihtiyaç `components/`, `lib/` veya `packages/shared`'a taşınır.
- İsimlendirme: [standards.md §2](../architecture/standards.md). Dosya başına tek ana bileşen; bileşen ≤ ~200 satır.

## 3. Kodlama kuralları (mobil)

1. **TypeScript strict**, `any` yasak (ESLint hata). Dış veri (API, depolama) `unknown` olarak alınır ve zod ile doğrulanır.
2. **Veri çekme:** TanStack Query; ekranlarda `useEffect` + `fetch` + `setState` deseni yeni kodda yasak (`react-hooks/set-state-in-effect` hata). Tüm ekranlar TanStack Query kullanıyor (2026-10-16).
3. **Stil:** `StyleSheet.create`, yalnızca tema token'ları; ham hex/px sayıları yerine `nativeSpacing`, `nativeRadius`, `nativeTypography`. Satır içi stil yalnızca dinamik değerler için.
4. **Erişilebilirlik** her etkileşimli bileşende: `accessibilityRole`, ikon-only ise `accessibilityLabel`, ≥48dp (`hitSlop`). Bkz. [06](06-ui-ux-tasarim-kurallari.md).
5. **Metinler Türkçe**, kullanıcıya gösterilen tüm metinler S2'den itibaren `src/i18n/tr.ts` içinde (ileride çoklu dil için).
6. **Hata yönetimi:** Kullanıcıya eyleme dönük Türkçe mesaj; teknik ayrıntı Sentry'ye. Boş `catch {}` yalnızca yorumla gerekçelendirilirse.
7. **Gizlilik:** Token yalnız SecureStore. Log/analitik/Sentry olaylarında görev metni, not, e-posta yok.
8. **Performans:** 50+ öğeli listeler FlashList; pahalı hesaplamalar `useMemo`; görseller `expo-image`.
9. **Biçim:** Prettier, kökteki tek `.prettierrc.json` ile (çift tırnak, noktalı virgül, 120 sütun). `pre-commit` hook'u staged dosyalara ESLint `--fix` ve Prettier uygular (`apps/mobile/lint-staged.config.js`); CI `pnpm format:check` ile denetler. Markdown Prettier dışındadır. Tek satıra sıkıştırılmış bileşen yazılmaz.

## 4. Test stratejisi

| Katman | Araç | Ne test edilir | Hedef |
|---|---|---|---|
| Saf mantık | Vitest (`packages/shared`) | Ayrıştırıcı, skorlar, tarih/kapasite hesapları | Kritik fonksiyonlarda dal kapsamı ≥ %90 |
| Bileşen / hook | Jest (`jest-expo`) + RNTL v14 (`await render`, `await fireEvent`) | Etkileşim, erişilebilirlik rolleri, durum ekranları | Her yeni primitive + özellik bileşeni |
| Tasarım token'ları | Jest | Kontrast oranları (açık/koyu) | Her token değişikliği |
| Senkron | Jest (SQLite taklidi) | Outbox, idempotency, çakışma | S3 |
| E2E | Maestro (Android emülatör) | Giriş, hızlı ekle, blok tamamla, odak, gün kapanışı | Sprint sonu + beta öncesi |
| Manuel | Gerçek cihaz matrisi | Android 13/14/15/16, düşük-orta-üst segment, 200% font, TalkBack | Sprint demo |

Sorgu önceliği: `getByRole` > `getByLabelText` > `getByText` > `testID`.

## 5. Git akışı, commit ve PR

- **Dallar:** `main` her zaman yayınlanabilir. Çalışma dalları: `feat/mobile-<kısa-ad>`, `fix/mobile-<kısa-ad>`, `chore/…`, `docs/…`. Kısa ömürlü (≤3 gün), `main`'e squash merge.
- **Commit:** Conventional Commits (commitlint `config-conventional`): `feat(mobile): hızlı ekleme sayfası`, `fix(shared): seri hesabı`. Kapsamlar: `mobile`, `api`, `shared`, `ui-tokens`, `api-client`, `docs`, `ci`.
- **PR:** `.github/pull_request_template.md` doldurulur; UI değişikliğinde açık/koyu + 200% font ekran görüntüsü; CI yeşil; en az 1 inceleme (tek geliştiricide: kendi kendine inceleme + 24 saat bekleme yerine Claude Code `/code-review`).
- **PR boyutu:** ≤400 satır değişiklik hedef; büyük işler özellik bayrağı (`src/lib/flags.ts`) arkasında parça parça.
- **Sürümler:** Beta build'leri `mobile-v0.y.z` etiketiyle; sürüm notu `apps/mobile/CHANGELOG.md`.

## 6. Bağımlılık politikası

Yeni paket eklemeden önce PR açıklamasında: neden gerekli, alternatifler, bakım durumu (son sürüm < 6 ay), New Architecture uyumu, Expo Go/dev build etkisi, boyut. `expo install` ile eklenir; `expo-doctor` temiz olmalı. Expo SDK yükseltmeleri ayrı PR'dır.

## 7. CI/CD

- `.github/workflows/mobile.yml`: `apps/api`, `docs/` ve Markdown dışındaki her değişiklikte `pnpm format:check` ve turbo ile `lint`, `type-check`, `test` (mobil ve paketler; API hariç).
- `.github/workflows/api.yml`: yalnızca `apps/api`, API'nin CI betikleri/lisans listeleri veya kök `.editorconfig`, `.gitattributes`, `.nvmrc` değiştiğinde NuGet güvenlik/lisans, `dotnet format`, build ve test.
- `.github/workflows/commits.yml`: her PR'da commit mesajlarını commitlint ile denetler.
- `.github/workflows/mobile-eas.yml` (elle): `build` (EAS Build, `preview`/`production`) veya `update` (EAS Update OTA). Ön koşullar: `eas init` (S1), repo secret `EXPO_TOKEN`, EAS ortam değişkenleri (`EXPO_PUBLIC_API_BASE_URL`, `SENTRY_AUTH_TOKEN`).
- Native değişiklik (yeni native paket, `app.json` plugin/izin) → yeni build; yalnız JS/asset → OTA. `runtimeVersion` politikası `fingerprint` (S1).

## 8. Bilinen altyapı borçları (Sprint 0 sonrası)

- ~~Kök Prettier yapılandırması bozuk, `pre-commit` hook'u yok~~ — giderildi (2026-10-20): kökte tek `.prettierrc.json`, web döneminden kalan kök ESLint yapılandırması kaldırıldı, `pre-commit` lint-staged çalıştırıyor.
- ~~`packages/api-client/package.json` UTF-8 BOM ile başlıyor~~ — giderildi (2026-10-20); EF'nin ürettiği migration dosyaları dışında izlenen dosyalarda BOM yok.
- ~~Legacy ESLint uyarıları~~ — giderildi (2026-10-16); `lint` artık `--max-warnings=0`.
