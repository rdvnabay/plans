# Haftalık gözden geçirme

## Sorun ve kullanıcı amacı

Kullanıcı haftayı sakin biçimde değerlendirebilsin, gelecek haftanın planlarını görebilsin ve hedef ilerlemesini kontrol edebilsin. Akış 10 dakikadan kısa, atlanabilir ve cezasızdır.

## Akış

- Giriş: Bugün ekranında yalnız Pazar günü gösterilen “Haftalık gözden geçirme” kartı. Kart bildirim izninden bağımsızdır.
- Tam ekran akış üç adımdır: “Geçen hafta” → “Gelecek hafta” → “Hedefler”. Adım göstergesi ve Geri/Devam eylemleri bulunur.
- Her adımda “Şimdi değil” akıştan çıkar ve bu hafta kart/bildirim tekrar gösterilmez. Son adım “Gözden geçirmeyi bitir” ile tamamlanır.
- Haftalık dönem yerel takvim haftasıdır: Pazartesi 00:00–Pazar 23:59. Review kimliği haftanın Pazartesi tarihidir.

## Ekranlar ve durumlar

- Geçen hafta: tamamlanan planlar ve etkinlik süreleri; boşsa “Geçen hafta için kayıt yok.”
- Gelecek hafta: plan kayıtları günlere göre; boşsa “Gelecek hafta için plan yok.”
- Hedefler: haftalık/aylık hedef ilerlemesi; hedef yoksa “Henüz hedefin yok.” ve hedef oluşturma ekranına yönlendirme.
- Sunucu verisi yüklenirken iskelet; hata halinde “Özet yüklenemedi. Yeniden dene.” Yerel plan verisi çevrimdışı gösterilir ve çevrimdışı bant görünür.

## Metinler ve bildirim

- Kart: “Haftalık gözden geçirme” / “Geçen haftana bak, yeni haftanı planla.” / “Başla”.
- Hatırlatma varsayılanı yerel saatle Pazar 20:00’dır. Kullanıcı Profil > Bildirimler’den açıp saatini özelleştirebilir; varsayılan kapalıdır ve sistem izni ilk açılışta istenmez.
- Bildirim: “Haftalık gözden geçirme” / “Geçen haftana bakıp yeni haftanı planlamak ister misin?”

## Erişilebilirlik

- Kart ve eylemler düğme rolü, anlamlı Türkçe etiket ve en az 48dp dokunma alanı taşır.
- Adım değişiminde yeni başlık erişilebilirlik odağına alınır; ilerleme “3 adımdan 1.” biçiminde duyurulur.
- İçerik dikey kayar; metin ölçekleme açık kalır ve %200’de kesilmez.

## Uç durumlar

- Haftalar yerel takvim tarihleriyle hesaplanır; saat dilimi/DST değişimi anlık saat üzerinden değil tarih anahtarı üzerinden yapılır.
- 04:00 mantıksal gün kuralı günlük plan ekranı için geçerlidir; haftalık dönem Pazartesi–Pazar takvim günüdür.
- Review tamamlanma/atlama durumu cihazda haftanın Pazartesi anahtarıyla saklanır. Atlamak bu hafta tekrar sunumu durdurur; sonraki hafta yeni anahtarla yeniden görünür.
- Planlar cihazda yerel önbellekten okunur; hedef/etkinlik sunucu isteği başarısızsa yeniden deneme sunulur.

## Veri ve API etkisi

- Haftalık planlar mevcut `planStore` üzerinden okunur; etkinlik özeti mevcut günlük kayıt sorgularından oluşturulur.
- Hedefler için var olan `GET /api/v1/goals` ve API client DTO’ları kullanılır; sözleşme değişikliği yoktur.
- Review durumu ve hatırlatma tercihi cihazda AsyncStorage’ta tutulur; yeni bağımlılık veya DB şeması gerekmez.

## Kabul kriterleri

- Pazar günü Bugün ekranında kart görünür; diğer günlerde görünmez.
- Akış üç adımda geçen haftayı, gelecek haftayı ve hedefleri gösterir; yükleniyor/boş/hata/çevrimdışı durumları anlaşılırdır.
- Kullanıcı akışı tamamlayabilir veya atlayabilir; atlama aynı haftada kart/hatırlatmayı bastırır, sonraki hafta yeniden sunar.
- Bildirim tercihi kullanıcı kontrolündedir; varsayılan saat 20:00 yerel saat, ayarlardan değiştirilebilir.
- Haftalar Pazartesi–Pazar olarak hesaplanır.

## Açık sorular

- Yok. Kapsam #87 kabul kriterleriyle sınırlıdır; Inbox ve “bir dahaki sefere” listesi eklenmez.

## Boyut ve bölünme

- Boyut: M, yalnız mobile. Mevcut Goals API ve DTO’ları yeterlidir; API veya shared issue gerekmez.
