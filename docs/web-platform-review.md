# PersonalHub Web ve Backend Değerlendirmesi

**İnceleme tarihi:** 13 Ekim 2026  
**Kapsam:** Web uygulaması, API, veri katmanı, ortak paketler, CI ve ürün kapsamı. Mobil uygulama bu incelemenin dışındadır.  
**Yöntem:** Kaynak kodu ve depo dokümantasyonunun statik incelemesi. Devam çalışmasında API Release build ve web production bundle build alındı; test, canlı veritabanı veya tarayıcı doğrulaması yapılmadı. Çalışma ağacında önceki özelliklerden gelen değişiklikler bulunduğundan mevcut değişiklikler korunmuştur.

## Yönetici özeti

PersonalHub, geniş ürün kapsamına rağmen temeli iyi kurulmuş bir kişisel çalışma platformu: modüller ayrılmış, API'de kullanıcı kimliği, FluentValidation, ProblemDetails, health check ve transaction altyapısı var; web tarafında ortak UI paketleri ve modül içi hedefler bulunuyor. Bir sonraki aşamada yeni modül eklemekten çok **veri sahipliği, kalıcılık, sorgu ölçeği ve teslimat doğruluğu** konularını kapatmak daha fazla değer üretir.

İlk sıradaki somut riskler:

1. Tech yol haritasındaki konu/kaynak ilerlemesi kullanıcıya özel değil; repository metotları `userId` almasına rağmen ortak içerik satırlarını değiştiriyor.
2. Günlük zaman akışı ve modül tercihleri tarayıcı `localStorage` alanında; başka tarayıcı/cihazda görünmüyor, temizleme veya profil değişimi sonrası kaybolabiliyor.
3. Dashboard ve sınav analitiği tüm kullanıcı seanslarını veritabanından alıp bellekte hesaplıyor; kayıt büyüdükçe yanıt ve bellek maliyeti artar.
4. Web CI `lint` ve `test` çağırıyor, fakat web paketinde bu scriptler yok. Bu yüzden adımlar web için gerçek lint/test kapsamını garanti etmiyor.
5. Çok sayıda kapsamlı React sayfası tek dosyada; özellik değişiklikleri ve regresyon riski büyüyor.

## Mevcut güçlü yönler

- API'de ASP.NET Identity bearer doğrulaması ve varsayılan kimlik doğrulama politikası etkin. Misafir oturumu sadece Development/Testing ortamında açılıyor. Kimlik uçlarında hız sınırı ve giriş kilidi var. Kaynak: [Program.cs](../apps/api/PersonalHub.Api/Program.cs).
- CORS izinli origin yapılandırmasına bağlı; ProblemDetails/exception handler, readiness ve liveness kontrolleri eklenmiş.
- FluentValidation, kullanıcı kimliğinin sunucu tarafında çözülmesi ve kişisel kayıtların repository'de kullanıcıya göre filtrelenmesi yönünde doğru bir temel var.
- Kitap okuma, spor ve benzeri çoklu yazım akışlarında transaction altyapısı kullanılmış; bu, modüller arası kısmi kayıt riskini azaltıyor.
- Ortak UI/token paketleri, tema/okunabilirlik ayarları, modül tercihleri, toast bildirimleri ve modül bağlamındaki hedefler tekrar kullanılabilirlik için iyi başlangıç.
- Geçmiş mühendislik yol haritası riskleri ve sprint kapanış koşullarını kaydediyor. Güncel durum için [product-and-engineering-roadmap.md](product-and-engineering-roadmap.md) referans alınabilir; daha eski denetim belgeleriyle tek kaynak olacak şekilde birleştirilmesi gerekir.

## Öncelikli bulgular

| Öncelik | Bulgu | Etki | Önerilen yön |
|---|---|---|---|
| P0 | Tech topic/kaynak ilerlemesi ortak katalogdan ayrılmalı | Önceki modelde konu ve kaynak durumu ortak katalog sütunlarındaydı; güncelleme uçları yönetici rolüyle sınırlı olsa da değerler tüm kullanıcıların görünümünde ortaktı. Bu incelemenin devamında kişisel durum tabloları ve kullanıcı bazlı API akışı eklendi; migration henüz veritabanına uygulanmadı. | Migration uygulandıktan sonra kullanıcı bazlı okuma/yazma devreye girer. Legacy ortak durum sütunları korunur ama uygulama artık bunları kişisel ilerleme olarak kullanmaz. |
| P1 | Günlük zaman akışı API kalıcılığına geçiriliyor | Eski uygulama sürümünde kayıtlar tarayıcıya bağlıydı; API migration uygulanana kadar yeni kalıcılık etkinleşmez | `DailyTimelineDays` / `DailyTimelineActivities` ile kullanıcı-tarih bazlı API kaynağı eklendi. Eski localStorage günleri açıldıkça sunucuda kayıt yoksa içe aktarılır; sunucu kaydı varsa önceliklidir. Migration uygulanmalı, ardından çoklu kullanıcı/cihaz davranışı doğrulanmalı. |
| P1 | Dashboard ve sınav analitiğinde geçmiş sorguları | Sınırsız entity yükü bellek ve ağ maliyetini büyütüyordu | Sınav analitiği seçilen en fazla 12 aylık dönemi SQL'de filtreliyor. Dashboard ömür boyu toplamları SQL'de grupluyor; son 7 günlük grafik verisi ve son 10 etkinlik ayrı, sınırlı sorgularla geliyor. `UserId + ModuleType + CreatedAt` ve `UserId + CreatedAt` indeksleri eklendi. Tam doğruluklu seri hesabı hâlâ geçmişteki yalnızca `CreatedAt` değerlerini alıyor; canlı sorgu planı ve büyük geçmişte seri maliyeti ayrıca ölçülmeli. |
| P1 | Kimlik tokenları `sessionStorage` içinde | Aynı origin'deki XSS, erişim ve refresh tokenlarını okuyabilir | Kısa vadede CSP, çıktı güvenliği, bağımlılık güncelleme ve XSS önleme kontrollerini güçlendir. Dağıtım modeline göre BFF/HttpOnly Secure cookie seçeneğini değerlendir; cookie tercihinde CSRF savunmasını da tasarla. |
| P1 | Gün/tarih standardı tüm domain nesnelerinde tek biçimde değil | UTC anı, yerel takvim günü ve kullanıcı tarafından seçilen geçmiş gün farklı modüllerde kayabilir | Sözleşmede ayrımı netleştir: olay anı için UTC `DateTimeOffset`, takvim günü için `DateOnly`, saat dilimi dönüşümü için merkezi servis. Domain entity içindeki `DateTime.UtcNow` varsayılanlarını `TimeProvider` ile tek noktadan besle. |
| P1 | Web CI lint/test adımları uygulama kapsamını garanti etmiyor | Kontrollerin yeşil olması web kodunun lint/test edildiği anlamına gelmeyebilir | Yerel web type-check React 18/19 tür çözümlemesi ayrıştırıldıktan sonra başarılı. Web paketi için gerçek lint ve test scriptleri hâlâ tanımlanmalı; henüz altyapı yoksa CI'da bu adımları “yapıldı” gibi göstermeden kapsamı raporla. Type-check ve production build ayrı, açık adımlar olsun. Production bundle ayrıca 500 kB uyarısı veriyor; route bazlı code-splitting ölçülmeli. |
| P1 | Büyük modül sayfaları tek bileşende yoğunlaşıyor | Değişiklikler zor izlenir, hata yüzeyi büyür, ortak davranışlar kopyalanabilir | Dosya boyutunu tek başına hedef yapma; veri erişimi, form/command, sunum ve saf hesaplamaları gerçek sorumluluk sınırlarına göre kademeli ayır. |
| P2 | Tüm modüller tek başlangıç bundle'ında statik yükleniyor | İlk açılış maliyeti modül sayısıyla artıyor | Route bazlı `React.lazy`/dynamic import ve bundle analizini uygula; ortak vendor parçalarını ölçerek böl. |
| P2 | Modül tercihleri cihaz/tarayıcı bazlı | Kullanıcı modül ayarlarını başka web oturumunda bulamaz | Bunun cihaz tercihi mi hesap tercihi mi olduğuna karar ver. Hesap tercihi ise API profiline taşı; cihaz tercihi kalacaksa ayarda kapsamını açıkça adlandır. |
| P2 | Testler ağırlıklı olarak API domain/altyapısında | Kaynakta altı API test dosyası var; web paketinde test scripti/test altyapısı görünmüyor. Web etkileşimleri, API uç noktaları, SQL eşlemeleri ve modüller arası kullanıcı izolasyonu yeterince güvence altında değil | Test tercihi ve mevcut bakım kapasitesi gözetilerek kritik güven sınırları için az sayıda yüksek değerli regresyon testi belirle; SQL Server entegrasyon senaryolarını CI hizmetiyle kapsa. |

### P0 bulgusunun dayanağı

[SqlTechRepository.cs](../apps/api/PersonalHub.Infrastructure/Repositories/SqlTechRepository.cs) içinde `UpdateTopicStatusAsync(userId, topicId, status)` `userId` parametresini kullanmadan ortak `TechPhases/TechTopics` grafiğini yüklüyor ve `phase.UpdateTopicStatus` çağırıyordu. API uçları yalnızca yönetici rolüne açıktı; yönetici tarafından değiştirilen durum yine de ortak katalogda saklanıp bütün kullanıcıların yanıtına yansıyordu. Bu, kişisel ilerleme ile yönetilebilir katalog içeriğinin ayrılmadığını gösteriyordu.

**13 Ekim devam çalışması:** Konu durumu ve kaynak tamamlanma bilgisi `TechTopicProgress` / `TechResourceProgress` tablolarına taşındı. Yol haritası sorgusu ortak katalog ile kullanıcının durumunu yanıtta birleştiriyor; durum güncelleme ve kaynak işaretleme uçları doğrulanmış kullanıcı kimliğini kullanıyor. Migration eski global sütunları `LegacySharedStatus` ve `LegacySharedIsCompleted` olarak yeniden adlandırıp yeni tabloları oluşturuyor. Eski uygulamanın tek geliştirme kullanıcısı `demo_user` olduğu için migration mevcut ortak durumları bu kullanıcıya kopyalıyor; yeni hesaplar bu ilerlemeyi devralmıyor. Migration uygulanmadan yeni akış veritabanında çalışmaz.

## Ürün ve deneyim değerlendirmesi

| Alan | Değerlendirme | İyileştirme yönü |
|---|---|---|
| Genel bakış ve günlük akış | Günlük davranışları bir arada görme fikri güçlü. Akışın mevcut saklama biçimi cihazla sınırlı. | Günün planlananı/gerçekleşeni ayrımını açık tut; kitap, spor ve çalışma gibi bağlı etkinlikleri birincil kaydın sahibi modülden üret; senkron durumunu göster. Dashboard'a her modülün tüm detayını taşımak yerine kısa özet ve ilgili modüle geçiş sun. |
| Sınav hazırlık | Ders/konu ve soru istatistiği ürünün ayırt edici kullanım alanı. Aynı verinin oturum, deneme ve konu çözümü olarak karışması kafa karıştırabilir. | Veri girişini az sayıda anlaşılır akışta tut; giriş türünü (konu çalışması, konu testi, ders denemesi, genel deneme) açıkça sakla. Analitik metriklerinin paydasını/hesap kuralını kullanıcıya açıklanabilir yap. Günlük/konu raporlarına tarih filtresi ve kaynak türü ekle. |
| Kitap rafı | Günlük sayfa ilerlemesi, okuma döngüsü ve tarihçe değerli; kitap mevcut sayfası ile geçmiş kayıtlarının tutarlılığı kritik. | İlerleme için tek otorite tanımla (günlük kayıtlar mı, kitap durumu mu) ve diğerini ondan türet. Tek günde birden çok güncelleme davranışını belirle; tekrar okumada döngü numarasıyla geçmişi koru. Dışa aktarmada tarihçe ve silme davranışını açıklığa kavuştur. |
| Spor takibi | Takvim, aktivite türleri ve yıllık yoğunluk görünümü günlük kullanım için anlamlı. | Özet KPI'larını (sıklık, süre, mesafe/kalori) seçilen tarih aralığı ve branşa göre tutarlı hesapla. Saat/mesafe/kalori için birim ve eksik veri gösterimini standartlaştır. Sağlık verisi sayılabilecek alanlar için gizlilik ve dışa aktarma kararını netleştir. |
| Dil öğrenme | Flashcard ve aralıklı tekrar mekanizması iyi bir çekirdek. | Tekrar kuyruğu, due tarihleri ve öğrenme istatistiğinin saat dilimi yerine hangi zaman standardıyla çalıştığını açık tut. Kullanıcıya “bugün”, “tekrar zamanı” ve başarı oranının anlamını göster. API kaynaklı kelime/çeviri verilerinde sağlayıcı/izin koşullarını ve hata fallback'ini yönet. |
| İslami gelişim | Namaz, Kuran sayfa/cüz ve ilim takibi anlamlı, kişisel ve hassas veriler içeriyor. | Takvim gününe dayalı verileri `DateOnly` ile tutarlı yönet. Namaz ve Kuran kayıtlarında değişiklik/silme geçmişi, veri dışa aktarma ve hesap silme davranışı belirgin olsun. Dini yönlendirme veya otomatik hüküm üreten özelliklerden kaçın; kullanıcı kaydı ve kişisel plan aracı olarak çerçevele. |
| Bütçe | Kişisel/aile kapsamı ve kategori bazlı rapor işlevsel olabilir. | Para birimini zorunlu ve açık yap; aile üyelerine ait kayıtların görünürlük/sahiplik modelini tanımla. Bütçe dönemi, transfer, tekrarlı gider ve düzeltme/iptal davranışlarını tanımlamadan finansal rapor iddiasını büyütme. |
| Hedefler | Modül içinde hedef tanımı, bağlama yakın olduğu için uygun. | Başlangıç/bitiş, ölçüm birimi ve gerçekleşme kaynağını hedef tipine göre belirle; ölçüm verisi yoksa hedefi otomatik “ilerleme var” göstermemeli. Hedef geçmişi ile aktif hedefi ayrı ama aynı bağlamda tut. |
| Ayarlar/modüller | Modül etkinleştirme ve tema/okunabilirlik ayarları kişiselleştirmeyi destekliyor. | Ayarların cihaz mı hesap mı olduğunu ayar ekranında belirt. Modül kapatmanın kayıt silmediğini ve tekrar açınca ne olacağını anlat. Erişilebilir kontrast, klavye odağı ve modal kapatma standartlarını tüm modüllerde aynı uygula. |

## “Şimdilik eklememek daha iyi” dediğim özellikler

Mevcut kapsam zaten geniş. Aşağıdaki özellikleri sahiplik, veri saklama ve temel kullanım ölçümleri tamamlanmadan eklemek bakım yükünü ve kişisel veri riskini artırır:

- LLM tabanlı haftalık koç/öneri sistemi: çalışma, sağlık, bütçe ve inançla ilgili veriler bir araya gelebilir. Önce açık rıza, veri minimizasyonu, sağlayıcıya aktarım ve silme modeli gerekir.
- Gamification, genel puan ve streak koruması: modüllerin farklı davranışlarını tek puana indirger; ölçüm tanımı olmadan motivasyon yerine baskı yaratabilir.
- Sosyal paylaşım/liderlik tablosu ve otomatik sağlık servisi entegrasyonları: yetki, senkron, veri doğruluğu, API sürümü ve gizlilik bakım maliyeti yüksek.
- Gerçek çevrimdışı düzenleme ve çift yönlü senkronizasyon: conflict resolution ve idempotency olmadan kullanıcı kaydı kaybetme riski taşır. Önce salt okunur/offline cache ya da tekil kuyruk gibi dar bir kullanım doğrulanmalı.
- Her modüle yeni grafik ve kart eklemek: önce mevcut ekranlardan hangilerinin gerçekten kullanıldığını ölç; aynı metriğin dashboard ve modülde tekrarını azalt.

Bu öneri özelliklerin kalıcı olarak reddedilmesi değil; temel güvenilirlik tamamlanana kadar backlog'da bekletilmesidir.

## Önerilen çalışma sırası

### Aşama 1 — Güven ve veri sahipliği

- Tech ortak müfredatını kullanıcı ilerlemesinden ayır.
- Tüm kişisel endpoint ve repository'lerde sahiplik filtresi kontrolü yap; misafir `demo_user` politikasını ve yeni hesaplara veri taşımayı ürün kararı olarak belgele.
- Hesap silme, veri dışa aktarma, yedekleme/geri yükleme ve saklama politikasını tanımla.
- Token, CSP, HTTPS, secret yönetimi, DataProtection ve deployment CORS ayarlarını prod kontrol listesine bağla.

### Aşama 2 — Kalıcılık ve sözleşme tutarlılığı

- Günlük zaman akışı API'si ve kademeli localStorage içe aktarımı eklendi; migration uygulama ve canlı veritabanı doğrulaması bekliyor.
- Sınav analitiği seçilen dönem için SQL'de sınırlandı. Dashboard toplamları modül bazında SQL'de toplanıyor; son 7 günlük grafik ve son 10 etkinlik sınırlı sorgulanıyor. Kesintisiz seri hesabı için geçmişin yalnızca `CreatedAt` alanı okunuyor.
- Cihaz tercihi ile kullanıcı tercihini ayır; modül etkinleştirmeyi bu kararla uyumlu sakla.
- Tarih/saat türleri, `TimeProvider`, saat dilimi ve geçmiş tarih girişini API sözleşmelerinde standardize et.
- Kitap ilerlemesi, sınav neti ve modül Activity bağlantılarında tek doğruluk kaynağını yazılı hale getir.

### Aşama 3 — Ölçek ve bakım

- Dashboard/analitik için tarih aralıklı SQL sorgusu, sayfalama ve ölçülmüş indeksler.
- Route bazlı frontend code-splitting; büyük bileşenleri değişiklik geldikçe sorumluluklarına ayırma.
- Web CI'da gerçek lint, type-check, build ve belirlenmiş test kapsamını görünür kılma.
- API endpoint'leri için tutarlı problem response, cancellation token, pagination/sort/filter limitleri ve idempotent tekrar davranışını gözden geçirme.

### Aşama 4 — Ürün sadeleştirme ve ölçüm

- Modül kullanımını, görev tamamlama oranını, form terkini, hata oranını ve ekran yüklenme süresini PII toplamadan ölç.
- Düşük kullanımlı/çakışan dashboard kartlarını kaldır veya sadeleştir.
- Her yeni özelliği kullanım hipotezi, bakım maliyeti ve veri hassasiyetiyle değerlendir; değer göstermeyen seçenekleri kapatılabilir tut.

## Ortak geliştirme standartları

1. **Modül sınırı:** Modül kendi domain ve use-case davranışından sorumlu olsun; başka modülün tablosuna doğrudan yazmasın. Modüller arası gösterimler açık query/projection ya da tanımlı event/transaction sözleşmesiyle kurulsun.
2. **Kullanıcı sahipliği:** Controller'dan gelen `userId` yerine doğrulanmış `ICurrentUser` kullanılsın. Her kişisel query/mutation repository seviyesinde owner filtresi uygulasın; global katalog ayrı tutulup mutation'ı rol bazlı olsun.
3. **Zaman:** UTC anı ve yerel takvim günü farklı tiplerle temsil edilsin. `DateTime.UtcNow` doğrudan çağrılmasın; `TimeProvider` enjekte edilsin. Kullanıcı saat dilimi IANA kimliği olarak saklansın.
4. **API:** DTO'lar doğrulama attribute'u taşımasın; tüm input kuralları validator'da olsun. Liste endpoint'leri varsayılan sayfalı ve üst limitli olsun. Tarih aralığı, sıralama ve filtreler açık sözleşme olsun.
5. **Hata ve gözlemlenebilirlik:** Tek ProblemDetails formatı, trace/correlation ID, PII içermeyen yapılandırılmış log, ayrıştırılmış readiness/liveness ve kullanıcıya anlaşılır hata metni.
6. **Veri değişikliği:** Migration önce üretilip incelensin; büyük/geriye dönük uyumsuz değişiklikler expand-migrate-contract yaklaşımıyla dağıtılsın. Migration uygulanması uygulama başlangıcında production'a bırakılmasın.
7. **Frontend:** Tasarım tokenları ve ortak form/modal/tablo/boş-yükleniyor-hata bileşenleri tek kaynaktan kullanılsın. Modal klavye odağı, ESC, etiket, hata bağlantısı ve renk kontrastı standart kabul ölçütü olsun.
8. **Karmaşıklık kontrolü:** Abstraction yalnızca ikinci gerçek kullanım/kararlı sorumluluk olduğunda eklensin. Her yeni paket için bakım, lisans ve güvenlik güncelleme sahibi belirlensin.
9. **CI ve release:** Web type-check/build ve gerçek lint/test kapsamı ayrı raporlansın; API Release build ve test, migration kontrolü ve dependency/security taraması deployment kapısı olsun.
10. **Dokümantasyon:** Mimari kararlar için kısa ADR; ürün davranışları için modül sözleşmesi. Eski audit/roadmap belgeleri tek güncel indeks üzerinden tarih ve durumla bağlansın.

## Takip edilecek kalite sinyalleri

- Kullanıcı sahipliği bulgusu: sıfır çapraz kullanıcı erişimi/yazımı.
- Dashboard ve analytics: seçili tarih aralığıyla sınırlı sorgu; p95 yanıt süresi ve sorgu satır sayısı ölçümü.
- Veri tutarlılığı: modül kaydı ile dashboard projection farkı ve başarısız transaction sayısı.
- Web: CI'da lint/type-check/build/test adımlarının gerçek dosya kapsamı; production bundle başlangıç boyutu.
- UX: form terk oranı, hata sonrası yeniden deneme başarısı, boş durumdan ilk kayda dönüşüm.
- Güvenlik/mahremiyet: dışa aktarma ve hesap silme tamamlanma oranı; loglarda kişisel alan sızıntısı olmaması.

## Sonuç

En iyi yatırım yeni özellik eklemekten önce tarayıcıya bağlı kişisel verileri kalıcılaştırma kararını vermek, analitiği tarih aralığına göre sorgulamak ve web CI'nın gerçekten neyi doğruladığını netleştirmektir. Tech ilerlemesini kişiselleştirme kodu eklendi; veritabanı migration'ı henüz uygulanmalı. Bu işler tamamlandığında mevcut modül kapsamı daha güvenilir, taşınabilir ve sürdürülebilir hale gelir.
