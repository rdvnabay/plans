# apps/mobile — Ajan ve geliştirici kuralları

İvme: Android öncelikli kişisel gelişim, planlama, hedef ve çok alanlı takip uygulaması (Expo + React Native, Expo Router). Kullanıcıyla ve dokümanlarda **Türkçe** konuş/yaz.

## Önce oku

- Ürün ve ürün kuralları: `docs/product/vision.md`; sprint ve backlog GitHub Projects'te
- Yığın, klasör yapısı, kodlama kuralları: `docs/standards/mobile.md` ve `docs/standards/typescript.md`
- UI/UX kuralları: `docs/standards/ui-ux.md`
- Süreç: `docs/process.md`

## Kalite kapıları (değişiklikten sonra çalıştır)

```bash
pnpm --filter @personalhub/mobile lint
pnpm --filter @personalhub/mobile type-check
pnpm --filter @personalhub/shared type-check   # shared değiştiyse
```

Testler yerelde çalıştırılmaz; CI çalıştırır (`docs/process.md` §6).

## Kesin kurallar

- Bağımlılığı `npx expo install <paket>` ile ekle (apps/mobile içinde); yeni bağımlılık gerekçesini PR'a yaz.
- Stiller `themedStyles(() => ({ ... }))` ile yazılır (`StyleSheet.create` değil); renkler modül seviyesinde sabitlenmez (tema değişince güncellenmez). Yeni rota ekranı `withTheme(...)` ile dışa aktarılır. Yeni renk token'ı tüm temalara (`nativeThemes`) eklenir.
- Renk/boşluk/tipografi yalnızca `@personalhub/ui-tokens/native`; ham hex yazma. Yeni metin/yüzey çiftinin kontrastı AA olmalı (oran PR'da belirtilir).
- Etkileşimli öğe: `accessibilityRole`, ikon-only ise `accessibilityLabel`, ≥48dp dokunma alanı. 12sp altı metin yok.
- Yeni kodda `useEffect` içinde veri çekip `setState` yapma → TanStack Query.
- Platformdan bağımsız iş mantığı `packages/shared`'a; `app/` dosyaları ince kalır.
- Token'lar yalnızca SecureStore'da; log/analitik/Sentry'ye kişisel içerik (görev metni, not, e-posta) gönderme.
- Bildirim izni ilk açılışta istenmez; utandırıcı/korkutucu metin yok ("serin ölüyor!" gibi).
- RNTL v14: `await render(...)`, `await fireEvent.press(...)`; sorgu önceliği `getByRole`.
- Lint uyarısız kalmalı (`--max-warnings=0`); kural kapatmak için satır içi `eslint-disable` yalnızca gerekçeli yorumla.
- Yeni alan ekranı: `src/features/<alan>/` (ekran + `api.ts`), `app/<alan>.tsx` yalnızca dışa aktarır; desen için `apps/mobile/README.md` → "Alan ekranı deseni".
- Commit mesajları Conventional Commits (`feat(mobile): …`). Kullanıcı istemeden commit/push yapma.
- `.env` commit edilmez; ortam değerleri `eas.json` profilleri / EAS ortam değişkenleriyle verilir.
