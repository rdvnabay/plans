# ADR 0001: Frontend standartlarının kademeli uygulanması

- Durum: Yerini aldı — [ADR 0004](0004-remove-web-client-mobile-first.md) (2026-10-19: web istemcisi ve `@personalhub/ui` kaldırıldı)
- Tarih: 2026-10-15

## Bağlam

Frontend standartları; paket sınırlarını, dosya sorumluluklarını, TypeScript güvenliğini ve otomatik denetimi tanımlar. Mevcut uygulama pnpm/Turborepo monoreposudur; web tarafında tekil sorumlulukları olmayan büyük ekran bileşenleri, uygulama içinde çoğaltılmış temel UI parçaları ve paket içinden Vite ortam değişkeni okunması bulunuyordu. Tüm uygulamayı tek seferde taşımak yüksek regresyon riski doğurur.

## Karar

Strangler ve ratchet yaklaşımı uygulanacak: yeni ve dokunulan kod hedef mimariye taşınacak, büyük eski ekranlar aşamalı bölünecek.

Bu ilk geçişte:

- Paylaşılan temel kontroller `@personalhub/ui` paketinin kök public API'sine taşındı; web uygulaması bu paketi workspace bağımlılığı olarak kullanır.
- Ortak hedefler web `shared` alanına taşındı.
- `@personalhub/shared` altındaki klasör içi barrel dosyaları kaldırıldı; paket kök girişi korundu.
- Tekrarlanan modül renk sabitleri kaldırıldı; modül etiketlerinin kaynağı shared pakettir.
- API adresi `apps/web` içinde Zod ile doğrulanır ve istemciye parametreyle verilir; api-client `import.meta.env` okumaz.
- Ortak TypeScript ayarlarına `noImplicitOverride` ve `noFallthroughCasesInSwitch` eklendi.
- Paketlerin kök `exports` haritaları tanımlandı.

## Alternatifler

- Tüm ekranları ve paketleri tek PR'da yeniden yazmak: reddedildi; kapsam, doğrulama ve geri alma riski gereksiz derecede yüksek.
- Eski yapıyı olduğu gibi bırakıp yalnızca yeni kodda standartları uygulamak: reddedildi; açık, düşük riskli yinelenmelerin azaltılmasını geciktirir.

## Sonuçlar

Web UI bileşenlerinin sahipliği belirginleşti ve paket sınırları görünür hale geldi. Eski ekranların boyut sınırları, feature tabanlı klasörleşme, import/type lint kuralları, Query katmanları/key factory, route organizasyonu, Storybook, CI ve otomatik mimari sınır denetimleri henüz tüm uygulamada zorunlu değildir. Bunlar paket/feature bazında baseline oluşturup yeni kodda önce etkinleştirilerek ve mevcut dosyalar dokunuldukça bölünerek ele alınacaktır. Bu nedenle bu ADR tam uyum iddiası değil, uygulama planıdır.

## Sonraki aşamalar

1. TypeScript bayraklarını önce `ui` ve `api-client` paketlerinde artır; sonra web'e taşı.
2. ESLint flat config ve katman kurallarını ekle; başlangıç ihlal sayısını baseline'a al, yeni ihlalleri engelle.
3. API fonksiyonları ve TanStack Query tanımlarını feature `api` katmanında query key factory'lere taşı.
4. Büyük route bileşenlerini 300 satır sınırına doğru küçük feature bileşenleri/model/hook'lara böl.
5. Paket README/Storybook, test/CI, dependency-cruiser, bundle bütçesi ve Changesets'i sırayla ekle.
