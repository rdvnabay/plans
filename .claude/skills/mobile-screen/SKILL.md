---
name: mobile-screen
description: apps/mobile'a yeni ekran, alan ekranı veya özellik ekler ya da bir ekran akışını değiştirir — feature klasörü, rota, themedStyles, TanStack Query, durum ekranları, erişilebilirlik ve Türkçe metin. "ekran ekle", "yeni sayfa", "alan ekranı", "arayüzü değiştir" isteklerinde kullan.
---

# Mobil ekran

Standartlar `docs/standards/mobile.md`, `typescript.md` ve `ui-ux.md`'dir (`apps/mobile` dosyalarına dokununca `.claude/rules` ile yüklenir).

0. **Tasarım.** M veya L boyutlu yeni akışta önce `ux-designer` ajanıyla tasarım notu hazırlanır ve kullanıcı onaylar; not `docs/product/` altına konur.
1. **Klasör.** `src/features/<alan>/`: ekran bileşeni, alt bileşenler, hook'lar, `api.ts`. Başka özelliğin iç dosyası import edilmez; ortak ihtiyaç `src/components/ui/`, `src/hooks/` veya `packages/shared`'a gider (MOB-03).
2. **Rota.** `app/<alan>.tsx` (yığın sayfası) veya `app/(tabs)/…`; dosya yalnız ekranı `withTheme(...)` ile dışa aktarır (MOB-01). Sekme sayısı 5'i geçmez.
3. **Veri.** `features/<alan>/api.ts` içinde query key fabrikası, `useQuery` ve `useMutation`; HTTP yalnız `src/api/client.ts` üzerinden. Kayıttan sonra alanın verisi, Bugün özeti ve Günlük invalidate edilir (MOB-04).
4. **Stil.** `themedStyles(() => ({ … }))` ve yalnız `@personalhub/ui-tokens/native` token'ları; ham hex/px yok (MOB-05). Ortak primitive'ler: `Card`, `Button`, `Chip`, `Sheet`, `QueryState`, `EmptyState`, `ScreenHeader` …
5. **Durumlar.** Yükleniyor (iskelet), boş (durum + tek eylem), hata (`QueryState` + "Yeniden dene"), çevrimdışı bandı (ui-ux §11).
6. **Erişilebilirlik.** `accessibilityRole`, ikon-only düğmede `accessibilityLabel`, `accessibilityState`; dokunma alanı ≥ 48dp; metin ≥ 12sp; %200 yazı ölçeğinde kırpılma yok; dinamik değişim duyurulur (ui-ux §5–7).
7. **Metin.** Türkçe, kısa, ikinci tekil şahıs; hata = ne oldu + ne yapabilirsin; utandırıcı dil yok; arayüzde "blok" değil "plan" (ui-ux §2, §8).
8. **Alan ekranı deseni.** Geri + başlık → 2–3 özet sayaç → bölüm seçici (Kaydet/Çalış/Oku · Geçmiş · İstatistik) → klavyesiz form → sonuç mesajı (MOB-02).
9. **Saf hesap** `packages/shared`'a gider; ayrı commit, scope `shared`.
10. **Kapı ve inceleme.** `commit` skill'i: lint, type-check, `mobile-reviewer`. PR'a açık ve koyu tema ile %200 yazı ölçeği ekran görüntüsü eklenir; görüntüyü kullanıcı sağlar ya da emülatörde alınır.
