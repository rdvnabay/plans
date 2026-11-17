# Geçmiş gün kaydı ve boş vakit slotları (issue #1134)

## Sorun ve amaç

Kullanıcı geçmiş bir tarihi planlayamaz; geçmişteki bir günde `"Şimdi başlat"` veya `"Daha sonra"` gibi gelecek odaklı plan seçeneklerinin görünmesi ürün ilkesiyle (*Plan = niyet, Kayıt = gerçek*, bkz. [day-flow.md](day-flow.md)) çelişir. Buna karşın kullanıcı, geçmiş bir günde yaptığı ancak o anda girmeyi unuttuğu çalışmaları saatli boş vakit slotlarına geriye dönük **kayıt** olarak ekleyebilmelidir.

## Akış

1. **Giriş noktaları:**
   - **Boş vakit slotu:** En az bir saatli plan veya kayıt içeren geçmiş günlerde, gün başlangıcından (`wake`, varsayılan `07:00`) itibaren öğeler arasındaki ve gün sonuna (`23:00`) kadar olan ≥20 dakikalık boşluklarda sakin tonda `"Boş vakit · Kayıt eklemek için dokun"` kartı görünür. Dokunulduğunda slotun başlangıç saati ve önerilen süresi panele ön dolu taşınır.
   - **Boş gün / FAB:** Hiç kaydı olmayan geçmiş günlerde tüm günü kaplayan tek dev slot yerine boş durum kartındaki `"Kayıt Ekle"` aksiyonu ve sağ alttaki `"Kayıt ekle"` FAB'ı kullanılır.
2. **Popup adımları (`Kayıt ekle`):**
   - **1/3 Alan seçimi:** Genel · Dersler · Kitap · Sınav · Spor · Dil · İslami gelişim.
   - **2/3 Kayıt seçimi:** Alan içeriği seçilir (`Sınav` için ders sonrası konu seçimi; `Dil` için gerçek pratik becerileri; `Kitap` için okunan/planlı ve bitirilmiş kitaplar).
   - **3/3 Zaman ve detay:** `"Şimdi başlat"` ve `"Daha sonra"` chipleri **kaldırılır**; doğrudan `"Saat kaçta yaptın?"` altında saat seçici gösterilir. Ölçülebilir alanlarda isteğe bağlı soru sayısı (`Sınav`), sayfa aralığı (`Kitap`) veya mesafe (`Spor`) girilir.
   - **Gelecek günler (`dateKey > todayKey`):** `"Şimdi başlat"` gizlenir; doğrudan başlangıç saati seçilir.

## Durumlar ve metinler

- **Yükleniyor / Kaydediliyor:** Kayıt düğmesinde `loading` göstergesi; düğme kilitlenir.
- **Boş geçmiş gün:** `"Bu gün için kayıt bulunmuyor"` / `"Bu tarihte kaydedilmiş bir plan veya alan aktivitesi yok. Dilersen geçmiş kaydı ekleyebilirsin."` + `"Kayıt Ekle"`.
- **Hata / Çevrimdışı:** Sunucu kaydı başarısız olursa panel kapanmaz; `StatusMessage` ile eyleme dönük Türkçe hata mesajı gösterilir.
- **Bildirim:** Başarılı kayıtta panel kapanır ve altta kısa bildirim (`"… (14:00) kayda eklendi."`) gösterilir.
- **Geçmiş blok eylemleri:** Geçmiş günlerde blok kartlarında `"Oturum"` başlatma ve blok detayında `"Zamanı kaydır (Şimdi / +15 dk…)"` gizlenir.

## Erişilebilirlik

- Tüm dokunma hedefleri ≥ 48dp; boş vakit kartları `"Boş vakit, SS:DD - SS:DD · X dk, kayıt ekle"` etiketiyle duyurulur.
- Sayısal adım seçicilerde `tabular-nums` ve canlı okuma (`accessibilityLiveRegion="polite"`) kullanılır.

## Veri ve API etkisi

- Mevcut API sözleşmesi korunur (kırıcı değişiklik yok):
  - `Spor`, `Dil`, `Sınav` ve `Kitap` seçilen slot saatiyle (`instantOnLogicalDay(dateKey, startMinutes)`) ilgili modül kayıt uçlarına (`SportSession`, `StudySession`, `ReadingSession`) kaydedilir.
  - Sunucuda saatli seans karşılığı bulunmayan `Genel`, `Dersler` ve `İslami gelişim` ise `done: true` tamamlanmış akış bloğu olarak yazılır.

## Kabul kriterleri

- Geçmiş günde açılan ekleme popup'ında `"Şimdi başlat"` ve `"Daha sonra"` görünmez; başlık `"Kayıt ekle"`, CTA `"Kayda ekle"` olur.
- Gelecek günde `"Şimdi başlat"` gösterilmez.
- Kayıt/plan bulunan geçmiş günlerde boş vakit slotuna dokunulunca slotun saati ve süresi ön dolu gelir.
- Boş geçmiş günde dev boş slot yerine tek `"Kayıt Ekle"` aksiyonu görünür.
- Geçmiş `Spor`, `Dil`, `Sınav`, `Kitap` kayıtları seçilen saatle gerçek alan kayıtlarına yazılır ve akışta görünür.
