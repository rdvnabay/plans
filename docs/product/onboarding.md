# İlk açılış onboarding akışı

## Sorun ve kullanıcı amacı

İlk kez gelen kullanıcı, İvme’nin hangi alanlarda yardımcı olacağını seçip ilk gününü kolayca kurabilsin. Akış üç adımdan uzun sürmesin; her adım atlanabilsin ve kullanıcı daha sonra tüm alanları kullanmaya devam edebilsin.

## Akış

1. **Odak alanı:** “Neye odaklanmak istiyorsun?” Kullanıcı mevcut modül kataloğundan Sınav hazırlığı, Kitaplar, Dil öğrenme, Spor, İslami gelişim veya Bütçe seçer. Seçim yalnızca ilk ipuçlarını ve hedef adımının varsayılan alanını belirler; diğer modülleri gizlemez veya kapatmaz.
2. **Gün aralığı:** “Günün genelde ne zaman başlıyor?” Uyanış ve yatış saatleri mevcut `TimeStepper` bileşeniyle ayarlanır. Başlangıç değerleri 07:00 ve 23:00’dır. Kaydetme, uygulamanın mantıksal bugünü için mevcut plan aralığını günceller. “Atla” seçili günün değerlerini korur; gelecek günlerin varsayılanını değiştirmez.
3. **İlk hedef (isteğe bağlı):** “Haftada ne kadar zaman ayırmak istersin?” Seçilen alan önceden işaretlenir; kullanıcı düzenleyebilir. Başlık otomatik önerilir ve düzenlenebilir. Haftalık süre 60 dakika ile başlar, adım kontrolüyle değişir. Kullanıcı **Hedefi oluştur**’u seçerse mevcut `POST /api/v1/goals` uç noktası kullanılır. Yeni bir API veya veri tabanı değişikliği gerekmez.

Her adımda görünür bir **Atla** eylemi vardır. Geri dönmek, o oturumdaki taslak seçimleri korur. Tamamlanınca veya atlanınca Bugün açılır. Onboarding’de bildirim izni istenmez.

## İlk kullanım ipuçları

Odak alanı ve hedef kaydı, ilgili ilk kullanım ekranlarında kısa ve kapatılabilir ipuçları gösterir. Plan sekmesinde gün aralığı ve etkinlik ekleme; Alanlar ekranında ise seçilen alana başlama önerisi gösterilir. İpucu kapatılınca yeniden gösterilmez. Onboarding seçimi başka alanlara erişimi engellemez.

## Durumlar ve hata davranışı

- **Yükleniyor:** Oturum ve onboarding durumu belirlenirken yönlendirme yapılmaz; giriş ya da Bugün ekranı kısa süreliğine yanlışlıkla gösterilmez.
- **Boş:** Seçim gerektirmeyen adımlar geçerli varsayılanlarla açılır. Kullanıcı seçim yapmadan **Atla** ile ilerleyebilir.
- **Hata:** Hedef kaydı başarısız olursa başlık ve süre korunur; “Hedefini kaydedemedik. Bağlantını kontrol edip yeniden dene ya da şimdilik atla.” metni, yeniden deneme ve atlama sunulur.
- **Çevrimdışı:** Odak ve gün aralığı cihazda çalışır; gün aralığı mevcut plan eşitleme kuyruğunu kullanır. Hedef sunucuya kaydedilmeden başarı gösterilmez; kullanıcı tekrar deneyebilir veya atlayabilir.

## Metinler

- Odak başlığı: “Neye odaklanmak istiyorsun?”
- Gün aralığı başlığı: “Günün genelde ne zaman başlıyor?”
- Hedef başlığı: “Haftada ne kadar zaman ayırmak istersin?”
- İleri eylemi: “Devam et”
- Hedef eylemi: “Hedefi oluştur”
- Atlama eylemi: “Atla”
- Son adım: “Planın hazır. Bugün’e geçebilirsin.”

## Erişilebilirlik ve yerleşim

- Her sayfada “Adım 1/3” biçiminde erişilebilir ilerleme duyurulur; başlık ve seçimler görsel sırada odaklanır.
- Seçim kartları düğme rolü, seçili durumu ve anlamlı etiket taşır. Saat adımlayıcılarının uyanış/yatış etiketleri vardır; etkileşim alanı en az 48dp’dir.
- Hedef süresi etiketli adımlayıcıyla değişir. API hatası ve kaydetme sonucu erişilebilirlik anonsuyla duyurulur.
- İçerik dikey kaydırılır; sabit yükseklik kullanılmaz ve %200 yazı ölçeğinde eylemler görünür kalır.
- Açık/koyu tema renkleri yalnız tema token’larından gelir.

## Uç durumlar ve veri

- Saat aralığı `logicalDayKey` ile belirlenen takvim gününe (gece yarısı 00:00 geçişli) yazılır; mevcut Bugün davranışıyla tutarlıdır.
- Hedef API gerektirdiği için çevrimdışı oluşturulmuş sayılmaz; sessizce sıraya alınmaz.
- Onboarding tamamlanma ve ipucu durumu cihazda tutulur; çıkış yapıldığında oturumlar arası mükerrer açılışı önlemek için korunur. Başarı durumu hedef API sonucundan sonra yazılır.
- Sunucu hatasında kullanıcının seçimleri kaybolmaz. Tekrar deneyemezse **Atla** ile Bugün’e ulaşabilir.
- Saat dilimi değişiminde cihazın yerel saati ve mevcut `logicalDayKey` kullanılır; tarih-saat sunucuya gönderilmez.

## Veri ve API etkisi

Mobil istemci, var olan `POST /api/v1/goals` uç noktasına `moduleKey`, `title`, `periodType: "weekly"` ve `targetMinutes` gönderir. Yalnızca mobil API istemcisine istek metodu eklenir. Kırıcı sözleşme, yeni sunucu ucu, migration veya yeni bağımlılık yoktur.

## Kabul kriterleri

- **Given** tamamlanmamış bir onboarding, **when** oturum hazır olursa, **then** kullanıcı Bugün’den önce en fazla üç adımı görür.
- **Given** herhangi bir adım, **when** kullanıcı **Atla**’ya basarsa, **then** o adımın verisi yazılmaz ve akış bir sonraki adıma geçer.
- **Given** odak seçimi, **when** seçim yapılırsa, **then** yalnız hedef alanı ve bağlamsal ipuçları için varsayılan olur; diğer alanlara erişim değişmez.
- **Given** gün aralığı adımı, **when** kullanıcı kaydederse, **then** yalnız mantıksal bugünün plan aralığı güncellenir.
- **Given** hedef adımı, **when** kullanıcı hedefi kaydederse, **then** mevcut Goals API’ye haftalık hedef gönderilir ve başarı olmadan adım tamamlandı sayılmaz.
- **Given** hedef isteği hata verir, **when** kullanıcı tekrar dener veya atlar, **then** form girdileri korunur ve Bugün’e ulaşabilir.
- **Given** onboarding tamamlanmış, **when** ilgili ekran ilk kez açılır, **then** ilgili ipucu bir kez gösterilir ve kapatılabilir.
- **Given** kullanıcı oturumu kapatır, **when** cihaz verileri temizlenir, **then** kişisel veriler silinirken onboarding tamamlanma durumu sonraki oturumlar için korunur.

## Açık sorular

Bu not için açık ürün kararı kalmadı. İlk hedefin **Haftalık** dönemi ve **60 dakika** başlangıç değeri düzenlenebilir varsayılandır.

## Boyut ve bölünme

**M** — mobil uygulama içindeki ilk açılış yönlendirmesi, üç adımlı akış, hedef POST metodu ve sınırlı ilk kullanım ipuçları. Sunucu, shared paket veya şema değişikliği gerekmez; ek iş çıkarsa ayrı issue açılır.
