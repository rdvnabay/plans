# Odak seansları (issue #86)

## Amaç

Bugün ekranındaki mevcut odak kartından kısa odak yöntemleri başlatmak. Sayaç cihaz saatinden hesaplanır; uygulama arka planda veya kapalıyken süre ilerler, izin varsa yerel bildirim aşama bitişini haber verir.

## Akış

1. Kullanıcı Bugün'deki odak kartından **Odak yöntemini seç** eylemini açar.
2. **25/5**, **50/10**, **Akışına göre** veya **Serbest** modunu seçer; seçim mevcut planla ilişkilendirilmiş seansı başlatır.
3. Odak kartı aşamayı, kalan süreyi ve **Duraklat**, **Devam et**, **Bitir** eylemlerini gösterir. Süre dolduğunda odak aşaması tamamlanır ve planlı mola başlar.
4. Mola sona erdiğinde odak kendiliğinden başlamaz. Kullanıcı **Odaklanmaya devam et** veya **Mod seç** ile karar verir.
5. Serbest mod ileri sayar. Kullanıcı seansı bitirince yalnız odak süresi kayda girer; dilerse yeni bir odak başlatabilir.

Sheet'i kapatmak seansı başlatmaz. Devam eden seans cihazda saklanır ve Bugün kartında gösterilir. Aktif seans varken yenisi sessizce üzerine yazılmaz.

## Süre ve bildirim davranışı

- Aşama başlangıç/bitiş zamanları saklanır; her saniye çalışan arka plan işine dayanılmaz. Uygulama açıldığında kalan süre gerçek saatten yeniden hesaplanır.
- 25/5 ve 50/10 modları sırasıyla 25/5 ve 50/10 dakika kullanır.
- **Akışına göre** modunda mola, odak süresinin beşte biri olur. Bu oran, 25/5 ve 50/10 eşleşmelerinden çıkarılmış ürün varsayımıdır ve orantılı mola kararıyla uyumludur.
- Serbest modda süre ileri sayar; odak bitirme kullanıcı eylemidir. Mola seçimi kullanıcıya bırakılır.
- Bildirim izni varsa odak ve mola bitişinde birer yerel bildirim zamanlanır. İzin yoksa seans bildirim olmadan çalışır ve uygulama içi sayaç doğru kalır. İlk açılışta izin penceresi gösterilmez.
- Mola hatırlatması zorlayıcı olmaz; mola sonunda otomatik yeni odak başlamaz.

## Metin ve erişilebilirlik

- Seçici: **Odak yöntemini seç**; açıklama: “İstediğin zaman duraklatabilir veya bitirebilirsin.”
- Odak bitişi: **Odak tamamlandı**; mola bitişi: **Mola tamamlandı** / “Hazır olduğunda odağa devam edebilirsin.”
- Sayaç `timer` rolüyle aşamayı ve kalan süreyi duyurur; her saniye ekran okuyucuya anons edilmez. Aşama geçişi bir kez duyurulur.
- Düğmeler en az 48dp olur; mod seçenekleri erişilebilir ad ve açıklamayla duyurulur. Kart %200 yazı ölçeğinde büyüyebilir; metin kırpılmaz.

## Uç durumlar ve veri

- Duraklatmada kalan süre sabit kalır; devamda yeni bitiş zamanı ve bildirim kurulur.
- Uygulama yeniden açıldığında süresi geçmiş aşama tamamlandı görünür; negatif süre gösterilmez ve yeni odak otomatik başlamaz.
- Bildirim izni veya exact alarm erişimi yoksa süre takibi sürer; bildirim best-effort'tür.
- Seans ve aşama bilgisi yalnız cihazda tutulur. API veya veritabanı sözleşmesi değişmez; kayıt mevcut plan tamamlama yolunu kullanır ve mola dakikalarını çalışma süresine katmaz.

## Kabul kriterleri

- 25/5 ve 50/10 seçilince odak ve mola süreleri doğru başlar.
- Akışına göre modunda mola odak süresinin beşte biridir.
- Serbest mod ileri sayar ve kullanıcı bitirene kadar sürer.
- Ekran kilitliyken/uygulama arka plandayken aşama süresi ilerler; dönüşte sayaç doğru kalan süreyi gösterir.
- İzin varsa aşama bitişi için tek yerel bildirim gelir; yoksa seans çalışmayı sürdürür.
- Duraklatma süresince sayaç ilerlemez; devam edince kalan süre ve bildirim güncellenir.
- Mola sonunda yeni odak otomatik başlamaz.
- Erken bitirmede kayda yalnız odak dakikaları eklenir.
- Mevcut plan sayacı, duraklat/devam et, bitir, +15 dk ve yarına taşı akışı korunur.

## Kapsam ve tahmin

L boyutunda, mobil ağırlıklı iş. Mevcut Bugün odak kartı, cihazdaki sayaç durumu ve yerel bildirim zamanlaması genişletilir. API, veritabanı, yeni bağımlılık, yeni ekran ve yeni bildirim izni akışı yoktur. Canlı kilit ekranı sayacı ve zamanlayıcı ayarları kapsam dışıdır.
