# Mağaza (Program ve Rutin Kataloğu)

## Sorun ve kullanıcı amacı

Kullanıcılar kendi hedeflerine uygun yeni alışkanlık ve çalışma programlarını sıfırdan kurmak yerine alanlara ve zorluk seviyelerine göre keşfetmek, ayrıntılarını incelemek ve tek dokunuşla kendi günlük/tekrarlayan planlarına eklemek ister. Tasarım, utandırıcı dil veya satın alma/upsell içermeyen sakin bir program kataloğu sunar ([vision.md](vision.md)).

## Akış

- **Giriş:** Alt gezinme çubuğundaki 5. sekme olan **Mağaza** (`app/(tabs)/store.tsx`; toplam 5 sekme sınırına uyar, [ui-ux.md](../standards/ui-ux.md) §2). Üst sağda Profil (`/profile`) düğmesi yer alır.
- **Keşif ve filtreleme:** Kullanıcı arama çubuğundan başlık/anahtar kelime ile (`matchesQuery`) arayabilir, 6 yaşam alanından (`Spor`, `Eğitim`, `Sağlık`, `Kitap`, `Finans`, `Kişisel gelişim`) birini seçebilir ve seviye çipleriyle (`Tümü`, `Başlangıç`, `Orta seviye`, `İleri`) listeyi daraltabilir.
- **Programa ekleme / çıkarma:** Karttaki **"+ Planıma ekle"** düğmesi veya program detay panelindeki (**"Planıma ekle"**) eylem, `planStore` üzerinden `recurringActions.create` ile bugünden başlayan ve program süresince tekrarlayan bir plan kuralı oluşturur. Eklenen programlar **Akış** ve **Plan** ekranlarında "Gün içinde" bölümünde hemen görünür. Çıkarma ve mini rutin ekleme işlemleri `UndoToast` üzerinden **"Geri al"** ile geri alınabilir.
- **Detay ve rehber panelleri:** Program kartına dokununca bottom `Sheet` açılır (süre, sıklık, seviye özeti, içerik maddeleri, ekle/çıkar düğmesi). Alt bölümdeki **"Nasıl çalışır?"** düğmesi de ayrı bir bilgilendirme `Sheet`'i açar.

## Ekranlar ve durumlar

- **Yükleniyor:** Katalog cihazda hazır olduğundan ekran anında açılır; tekrarlayan plan kuralları cihaz deposundan okunurken ekleme durumları yüklenince güncellenir (300 ms altında boş iskelet gösterilmez).
- **Boş (arama/filtre):** Eşleşen program olmadığında `EmptyState` (*"Uygun program bulunamadı"*, *"Aramana uygun bir program bulunamadı. Farklı bir kelime veya kategori deneyebilirsin."* ve tek CTA **"Filtreleri temizle"**).
- **Hata:** Plan ekleme/çıkarma başarısız olursa `UndoToast` ile eyleme dönük Türkçe mesaj gösterilir (*"Plan güncellenemedi. Yeniden deneyebilirsin."*).
- **Çevrimdışı:** `Screen` bileşenindeki `OfflineBanner` görünür; katalog taraması ve `planStore` outbox kuyruğu çevrimdışı çalışmaya devam eder, bağlantı gelince sunucuya eşitlenir.

## Metinler

- Üst başlık: *"KENDİN İÇİN YENİ BİR ADIM"* / **Mağaza** / *"Yaşamını geliştir."*
- Hero: *"HAFTANIN KOLEKSİYONU"* — *"Küçük adımlar, kalıcı değişimler."* / **"Programları keşfet"**
- Bölümler: *"Yaşam alanları"*, *"Senin için seçtiklerimiz"*, *"Küçük adımlarla başla"*, *"KENDİ RİTMİNİ BUL"*
- Eylemler: **"+ Planıma ekle"**, **"✓ Planına eklendi"**, **"Planından çıkar"**, **"Filtreleri temizle"**, **"Nasıl çalışır?"**

## Erişilebilirlik

- Tüm etkileşimli öğeler en az `48×48dp` dokunma alanına, `accessibilityRole` / `accessibilityLabel` / `accessibilityState` özelliklerine sahiptir.
- En küçük metin `12sp` (`caption`), rakamlar `tabular-nums`, kapsayıcılar %200 yazı ölçeğinde kesilme olmaması için `minHeight` ile kurulur.
- Plan ekleme/çıkarma ve filtre temizleme eylemleri `AccessibilityInfo.announceForAccessibility` ile ekran okuyucuya duyurulur; `useReduceMotion` desteklenir.

## Veri ve API etkisi

- Katalog verisi istemcide tutulur (`apps/mobile/src/features/store/storeCatalog.ts`); yeni API ucu, şema veya bağımlılık gerektirmez.
- Plan ekleme/çıkarma mevcut `planStore` (`recurringActions` ve `planActions`) üzerinden çalışır ve `DailyTimeline` / `RecurringPlans` altyapısıyla eşitlenir.

## Kabul kriterleri

- **Given** kullanıcı Mağaza sekmesini açtığında, **When** yaşam alanı veya seviye seçer ya da arama yaparsa, **Then** program listesi anında filtrelenir ve sonuç yoksa tek eylemli boş durum gösterilir.
- **Given** bir program kartına veya **"+ Planıma ekle"** düğmesine basıldığında, **When** program plana eklenirse, **Then** düğme **"✓ Planına eklendi"** durumuna geçer, **Akış** sekmesinde bugünün planında görünür ve **Geri al** ile kaldırılabilir.
- **Given** açık/koyu tema veya %200 yazı ölçeği seçiliyse, **When** ekran ve detay paneli açılırsa, **Then** metinler kesilmez ve tüm renkler aktif tema tokenlarından okunur.
