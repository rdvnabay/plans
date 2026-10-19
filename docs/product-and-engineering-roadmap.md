# PersonalHub: Ürün ve Mühendislik Yol Haritası

**Gözden geçirme tarihi:** 11 Ekim 2026  
**Kapsam:** `apps/api`, `apps/mobile`, ortak paketler ve mevcut mimari dokümantasyonu.  
> **Not (2026-10-19):** Web istemcisi (`apps/web`) kaldırıldı; ürün mobil önceliklidir ([ADR 0004](adr/0004-remove-web-client-mobile-first.md)). Aşağıdaki web'e ait ilerleme notları tarihsel kayıttır.  
**Amaç:** Mevcut durumu somut bulgularla kaydetmek ve güvenli, ölçülebilir, küçük teslimatlarla ilerleyen bir ürün planı tanımlamak.

> Bu doküman kaynak incelemesi ve 11 Ekim 2026 tarihli SQL Server şema metadata incelemesine dayanır. Migration işlemleri kontrollü yedekleme ve doğrulama ile yürütülür.

## Uygulama durumu

Sprint 0 ve Sprint 1 üzerinde uygulama dilimleri yapıldı; kabul ölçütleri tamamlanmadığı için ikisi de kapanmış sayılmaz. Sprint 2'nin ilk tarih standardı dilimi başlatıldı:

- Gerçek DB bağlantısını ölçen `/health/ready` ve DB'den bağımsız `/health/live` eklendi.
- CORS, yapılandırılabilir origin allowlist'e daraltıldı; development için Vite portları tanımlandı.
- Uygulama başlangıcındaki otomatik şema oluşturma kaldırıldı; müfredat seed'i yalnızca Development'ta, şema hazırlandıktan sonra çalışıyor.
- Tracked appsettings'ten makineye özgü bağlantı dizesi çıkarıldı; User Secrets/environment yönergesi eklendi.
- Compose SQL Server servisine hizalandı; SQL ve Redis parolalarında güvenli olmayan varsayılanlar kaldırıldı.
- CI'ya .NET 10 restore/build adımı eklendi.
- Mevcut DB için baseline tamamlandı. `PersonalHubDb` için `COPY_ONLY`/`CHECKSUM` yedeği alındı ve `RESTORE VERIFYONLY` başarılı oldu. Guard'lı [baseline SQL betiği](../apps/api/PersonalHub.Infrastructure/Data/Migrations/BaselineExistingPersonalHubDb.sql) çalıştırıldı; `20261011180619_InitialSchema` kaydı `ProductVersion=10.0.12` ile doğrulandı. Uygulama tablosu sayısı 17 kaldı; mevcut şema tabloları değiştirilmedi.
- Sprint 1 başlangıcı: ASP.NET Core Identity EF store ve yerleşik bearer token uç noktaları eklendi; tüm MVC API controller'ları için kimlik doğrulama fallback policy'si etkin. Kimlik uçları 10 dakikada IP başına 20 istekle sınırlandı; başarısız giriş kilidi yapılandırıldı. Web giriş/kayıt ekranı token yenileme ve çıkış akışını kullanıyor. Development/Testing ortamlarında ortak `demo_user` verisine erişen misafir oturumu bulunur; hesap parolası en az altı karakterdir ve karakter bileşimi şartı yoktur.
- Kişisel uç noktalar `userId` query parametresi kabul etmiyor; user ID doğrulanmış bearer token claim'inden alınıyor. Dil kartı ve İslami not silme ile Tech proje silme repository sorguları owner ile sınırlandı. Global müfredat ve Tech roadmap içerik değişiklikleri Administrator rolüne kısıtlandı.
- Identity için `20261011183610_AddIdentityUsers` migration'ı üretildi ve mevcut DB'ye kontrollü uygulandı. Öncesinde ve sonrasında checksum'lı yedek alındı; son yedek `RESTORE VERIFYONLY` ile doğrulandı. Migration yeni kullanıcı/rol tabloları ekledi; mevcut uygulama kayıtları değiştirilmedi.
- Sprint 1 kapanış engelleri: Tech roadmap konu/kaynak ilerlemesi hâlâ paylaşılan içerik kayıtlarında tutuluyor; kullanıcıya özel modele taşınmalı. Admin bootstrap script'i var fakat güvenli ilk yönetici atama akışı ve iki kullanıcı izolasyonunun regresyon kapsamı henüz tamamlanmadı. `demo_user` verisinin yeni hesaba devri isteğe bağlı ve henüz yapılmadı. Production HTTPS, kalıcı Data Protection anahtarları, e-posta doğrulama/hesap kurtarma ve token ayarları deployment seviyesinde tamamlanmalı. Bu nedenle Sprint 1 tamamlandı olarak raporlanmıyor.
- Sprint 2 ilk dilimi tamamlandı: UTC saklanan anlık zamanlar için `Europe/Istanbul` takvim hesaplayıcısı ve `TimeProvider` kullanımı eklendi. Dashboard, sınav analitiği, hedef dönem ilerlemesi, spor özet/analitik/takvim grupları yerel takvim gününü kullanıyor; İslami tekrar aralığı yerel tarihle, kelime kartlarının due/SM-2 anları UTC ile hesaplanıyor. Spor kayıtlarında varsayılan zaman da `TimeProvider` üzerinden alınıyor.
- Sprint 2 ilerleme: çoklu yazım sınırı `ITransactionRunner` ile eklendi. Kitap okuma oturumu kitap ilerlemesi, Activity ve varsa notu; spor kaydı seans, Activity ve varsa kişisel rekoru; İslami çalışma seans ve varsa notu tek EF transaction'ında yazar.
- Sprint 2 işlem taraması: Huawei toplu içe aktarması da istek genelinde tek transaction'a alındı; listedeki bir aktivite başarısız olursa aynı DbContext'te yazılmış önceki aktiviteler de commit edilmez. Exam, Language ve Tech yönetim yazımları her çağrıda tek repository işlemi; bu akışlarda birden fazla aggregate/Activity yazımı bulunmadı.
- Sprint 2 saat dilimi tercihi dilimi tamamlandı: Identity kullanıcısında IANA `TimeZoneId` alanı, kendi tercihini okuyup güncelleyen API uçları, FluentValidation doğrulaması ve Ayarlar ekranında seçim eklendi. Raporlar saat dilimini kullanıcı ID'sinden çözüyor. `20261011191919_AddUserTimeZonePreference` migration'ı mevcut `PersonalHubDb` veritabanına uygulandı. Öncesi/sonrası `COPY_ONLY`/`CHECKSUM` yedekleri alındı ve `RESTORE VERIFYONLY` başarılı oldu. Doğrulamada 1 mevcut kullanıcı satırının `Europe/Istanbul` varsayılanını aldığı, kolonun `nvarchar(100) NOT NULL` olduğu ve migration geçmişinde 3 kayıt bulunduğu görüldü.
- Sprint 2 açık işleri: Exam, Islam, Language, Tech çok metotlu servislerini use-case bazlı handler/validator sınıflarına taşımak sürüyor. Çoklu yazım audit'inde bilinen akışlar transaction altında; Huawei batch import da bütünsel hale getirildi. Sınav aktivite takvimi hesaplaması hesapta kayıtlı IANA saat dilimine bağlandı. Misafir ortak demo kullanıcısı olduğu için saat dilimi tercih alanı salt okunur kalıyor.

API çözümü Release build'i zaman standardı dilimi sonrasında başarılı oldu (0 uyarı, 0 hata). Identity ve saat dilimi migration'ları kontrollü olarak uygulandı ve yedekler doğrulandı.

Sprint 3 ilerleme: .NET 10 çözümüne xUnit test projesi eklendi. Spor seansı domain invariant'ları, kullanıcı saat diliminde yerel gün sınırı, spor repository ve update/delete command sahiplik filtreleri, Huawei toplu içe aktarmasının tek transaction sınırı için regresyon testleri tanımlandı. Korelasyon için `X-Trace-Id` yanıt başlığı ve yol/query/body içermeyen yapılandırılmış istek süre/status logu eklendi. CI akışına test çalıştırma adımı eklendi. Yerel Release derlemesi 0 uyarı/0 hatayla, 16 test başarılı tamamlandı. SQL Server entegrasyon testleri, tüm modüllerde sahiplik/validation regresyonları, logların üretim sink'inde PII kontrolü ve analytics sayfalama/indeks çalışması Sprint 3 kapsamında açık kalıyor; dolayısıyla Sprint 3 tamamlanmış değil.

Kullanıcı tercihi doğrultusunda sonraki geliştirme dilimlerinde yeni test işi eklenmeyecek ve test çalıştırılmayacak; mevcut test projesi/CI adımı kaldırılmayacak. Sprint 3'ün kalan performans ve üretim log konfigürasyonu işleri test dışı inceleme ile backlog'da kalır.

Sprint 4 ilerleme: yıllık sınav aktivitesinde seans düzenleme/silme akışına, seçilen geçmiş güne yeni çalışma başlatma akışı eklendi. Kullanıcı gün hücresini seçip “Bu güne çalışma kaydet” der; müfredattan ders/konu seçip kaydı tamamlar. Seçilen tarih, hesabın IANA saat diliminde öğlen anına çevrilip UTC saklanır; günlük ders matrisi ve yıllık görünüm aynı saat dilimi anahtarını kullanır. Günlük tarih hesabın zaman dilimine göre varsayılanlanır. Yıllık görünümde klavye odağı, mobil/kullanılabilir tarih alanı, daha büyük düzenleme/silme hedefleri ve silme onayı eklendi. Günlük matriste süreli ve süresiz oturum ayrımı görünür; yükleniyor, hata ve boş durumları ayrı gösterilir. Kullanıcı profilinde sınav türü, hedef net ve sınav tarihi saklanıp Sınav Hazırlık panelinde net ilerlemesi ve kalan gün gösteriliyor; misafir oturumunda ayar aynı cihazda yerel saklanır. Sunucu hedef ayarı yüklenemediğinde arayüz kullanıcıyı bilgilendirir. `20261011210000_AddExamPreparationPreferences` migration'ı oluşturuldu ancak mevcut `PersonalHubDb`'ye uygulanmadı; yedek doğrulaması sırasında yerel SQLCMD/ODBC TLS bağlantısı kurulamadığından migration bekliyor. Bu nedenle Sprint 4 henüz tamamlanmış sayılmaz; migration ve veritabanı sonrası akış doğrulaması beklemededir. Kullanıcı tercihi gereği yeni test yazılmadı ve test çalıştırılmadı; web tür kontrolü ve izole çıktı klasöründeki frontend/API derlemeleri başarılıdır.

İslami Gelişim ve spor özelliği dilimi: Spor branşlarına **İp Atlama** eklendi. İslami Gelişim'e kullanıcı/gün bazlı namaz kaydı eklendi; Sabah, Öğle, İkindi, Akşam ve Yatsı bölümleri sıralı şekilde; önce/sonra sünnet, farz ve Yatsı sonrası vitir ayrı işaretleniyor (toplam 13 takip bölümü). Günlük detay, haftalık/aylık takvim ve yıllık 12 aylık takvim aynı tarih kayıtlarını kullanıyor. `20261012160000_AddPrayerTrackingDays` migration'ı oluşturuldu; mevcut `PersonalHubDb`'ye uygulanmadı, çünkü migration öncesi yedek doğrulaması gerekiyor. Yeni namaz takibi kodu web ve API derlemelerinden geçti; veritabanı migration'ı uygulanana kadar canlı kayıt uçları kullanılamaz.

Kitap Rafı iyileştirmesi: Okuma geçmişinden ay bazlı takvim ve seçilen güne ait seans listesi eklendi; takvimden kitap seçip seçilen güne okuma kaydı eklenebilir. Okuma seansı isteği artık isteğe bağlı `SessionDate` alır; verilmediğinde mevcut anlık kayıt davranışı korunur. Web/API derlemeleri başarılıdır; otomatik test çalıştırılmadı.

## Yönetici özeti

PersonalHub; sınav hazırlığı, kitap, spor, dil, İslami gelişim, yazılım öğrenimi ve hedefleri birleştiren zengin bir modüler monolith başlangıcına sahip. .NET API katmanlarının ayrılması, SQL Server adaptörleri, React web istemcisi, ortak paketler ve FluentValidation/Problem Details kullanımı olumlu bir temel oluşturuyor. CQRS tarzında bazı modüller istek başına handler sınıflarına taşınmış; MediatR veya AutoMapper eklemek için mevcut ölçekte zorunlu bir gerekçe görünmüyor.

En yüksek öncelik ürün çeşidi eklemek değil, kullanıcı verisini güvenceye almak ve veri yaşam döngüsünü üretime uygun hale getirmektir. Sprint 0 kapsamında wild-card CORS kaldırıldı, DB readiness kontrolü eklendi ve üretimde açılışta `EnsureCreated`/seed durduruldu. Hâlâ açık olan en büyük engeller `demo_user`/caller-controlled `userId`, kimlik doğrulama ve sahiplik denetimi ile kontrollü migration baseline'dır. Bunlar çok kullanıcılı/üretim yayını öncesinde kapatılmalıdır.

## Bugünkü durum ve bulgular

### Güçlü temel

- API, Application, Domain ve Infrastructure projeleri ayrılmış; bağımlılık yönü için [backend-architecture.md](backend-architecture.md) kuralları mevcut.
- SQL Server repository adaptörleri DI ile seçiliyor. In-memory spor ve çalışma oturumu adaptörleri yalnızca testlerde kullanılan sahte bağımlılıklardır; diğer modüller için uygulama içi veri deposu/fallback yoktur.
- FluentValidation ve Problem Details API başlangıcında yapılandırılmış. Doğrulama kuralları validator sınıflarına taşınabilir; DTO'lara DataAnnotations eklemek gerekmiyor.
- Web uygulaması modül tabanlı sayfalar ve paylaşılan paketler içeriyor. Tema tercihleri yerel saklamayla korunuyor.
- Bazı iş akışları (Books, Goals, Sports, Dashboard/Export) ayrı command/query handler'larına taşınmış. Elle eşleme ve doğrudan DI, mevcut kod boyutunda izlenebilir ve ücretsiz çözümler.
- DDD geçişinin ilk dikey dilimi Bütçe modülünde tamamlandı: bütçe kaydı kendi kurallarını koruyor, repository portu modül içinde, create/update ayrı handler'larda. Diğer modüller aynı sınırları izleyerek kullanım senaryosu bazında taşınacak.
- Dil Öğrenme modülünde kelime kartı işlemleri modül içi request/handler/repository yapısına taşındı; SM-2 tekrar davranışı `VocabularyCard` aggregate'inde tutuluyor. API yolları ve kart veri şeması korunuyor.
- İslami Gelişim modülünde konu yönetimi `IslamCategory` aggregate köküne bağlandı; not, çalışma ve özet use case'leri ayrı handler'lara taşındı. Konu güncelleme/silme işlemleri artık route'taki kategoriyle konu ilişkisini doğruluyor.

### Kritik: güvenlik ve yayın hazırlığı

1. **Kimlik ve sahiplik sınırı yok:** Çok sayıda controller kullanıcı kimliğini query parametresinden alıyor veya `demo_user` varsayılanına düşüyor; bazı create akışları da sabit kimlik yazıyor. Kimlik doğrulaması olmadan bu değer kullanıcı izolasyonu sağlamaz. Her kullanıcıya ait get/list/update/delete sorgusu principal'dan gelen kimlikle sınırlandırılmalı.
2. **CORS (ilk aşama tamamlandı):** wildcard policy kaldırıldı. Production'da `Cors:AllowedOrigins` gerçek frontend origin'leriyle yapılandırılmalı.
3. **Şema yaşam döngüsü (tamamlandı):** startup'taki `EnsureCreated` kaldırıldı, `InitialSchema` üretildi ve Development müfredat seed'i bırakıldı. Mevcut şema salt okunur metadata karşılaştırmasıyla eşleştirildi, yedek doğrulandı ve EF migration geçmişine baseline kaydı kontrollü biçimde eklendi.
4. **Health endpoint (tamamlandı):** `/health/live` süreç durumunu, `/health/ready` ise SQL Server erişimini ölçüyor.
5. **Gizli bilgi ve web güvenlik ayarları:** Kaynak incelemesi secrets/config değerlerini doğrulamaz. Yayın öncesi connection string/anahtarların repo dışında tutulması, log redaksiyonu, HTTPS ve güvenlik header'ları, rate limiting ve auth token/cookie ayarları environment bazında gözden geçirilmeli.

### Mimari ve veri tutarlılığı

- Kalan `ExamService`, `IslamService`, `LanguageService`, `TechService` sınıfları çok sayıda use case topluyor. Yeni işlerde istek başına handler kuralı uygulanmalı; bu modüller davranış değişikliği gerektikçe kademeli taşınmalı.
- Modüller shared `StudySession`/Activity kaydına yazabiliyor. Ana kayıt ve aktivite kaydı için atomiklik/başarısızlık davranışı use-case düzeyinde belirlenmeli; kısmi yazıma karşı transaction veya açık outbox gerekçesi değerlendirilmelidir.
- ID ile bulunan bazı kayıtların kullanıcı sahipliği repository predicate'inde her yerde garanti edilmiyor. Bu kontrol sadece controller'a bırakılmamalı; veri erişim sınırında da uygulanmalı.
- `DateTime.UtcNow` ve yerel takvim sınırları için ortak politika yok. UTC instant saklama, kullanıcı zaman dilimi tercihi ve gün başlangıç/bitiş hesaplarını ayrı ele alma kararı alınmalı. Sınav çalışma günü gibi tarih-only değerleri instant olarak saklanmamalı.
- Validator yaklaşımı ile eski dokümanlar çelişiyor; bu yol haritası ve mimari kural dokümanı, FluentValidation'ın ücretsiz kullanımı ve DTO'larda attribute olmaması yönünde tekleştirilmeli.
- In-memory test doubles yalnızca Spor ve Çalışma Oturumları modüllerinde bulunuyor; uygulama DI kayıtlarına eklenmiyor. Test yardımcılarını çalışma zamanı kalıcılığından ayrı tutun ve seed verili in-memory repository'leri production fallback'i olarak eklemeyin.

### Performans ve işletilebilirlik

- Bazı analitikler repository'den kullanıcı verisinin geniş listesini alıp uygulama belleğinde gruplayabiliyor. Büyüyen veri hacminde filtre, tarih aralığı, aggregate ve projection SQL tarafında yapılmalı.
- Liste/analytics uçlarında ölçeklenebilir sayfalama ve azami tarih aralığı/sonuç sınırı politikası standart hale getirilmeli. `AsNoTracking`, gerekli kolonlara projection ve kullanıcı+tarih gibi erişim kalıplarına göre indeksler gözden geçirilmeli.
- CancellationToken bazı zincirlerde var, bazılarında eksik. HTTP isteğinden EF/external I/O'ya kadar taşınmalı.
- Uygulama telemetrisi için yapılandırılmış log, request/trace id, hata oranı, gecikme ve DB bağlantı metriği belirlenmeli. Hassas sağlık, dini, kitap ve çalışma verileri loglara yazılmamalı.
- Kaynakta .NET test projesi görünmüyor; otomatik doğrulama ve gerçek SQL'e yakın entegrasyon ortamı oluşturulmalı. Geliştirme değişikliklerinde test/build kapsamı DoD'ye girmeli.

### Ürün ve deneyim fırsatları

Öncelik sırasıyla:

1. **Güvenli kişisel hesap ve ilk kullanım:** kayıt/giriş, örnek veri ile boş durum, hedef/sınav tarihi kurulumu, veri dışa aktarma ve hesap silme.
2. **Çalışma takibi:** ders-konu bazlı günlük çözülen soru, doğru/yanlış/boş, süreli-süresiz çalışma ayrımı ve aynı gün içindeki ilerleme. Ders/konu filtreli yıllık aktivite; bu metrikler farklı modüllerde tek tanımla tutarlı olmalı.
3. **Takvim ve hedefler:** spor ve çalışma aktivitelerini takvimde ekleme/düzenleme/silme; hedefe ilerleme, sınava kalan gün ve haftalık değerlendirme.
4. **Kullanılabilirlik:** klavye erişimi, kontrast ve font ölçeklendirme kontrolü, dar ekran uyumu, anlaşılır boş/yükleniyor/hata durumları, arama ve hızlı işlem.
5. **İsteğe bağlı ileri özellikler:** PWA/offline, dışa aktarma/yedekleme, bildirimler, giyilebilir cihaz/GPX entegrasyonu, alıntı kartları, kelime telaffuzu, gamification ve AI koç özeti. Bunlar kimlik, veri kalitesi, gizlilik ve izin mekanizmasından sonra ele alınmalı.

AI özeti, hassas yaşam/sağlık/dini/öğrenme verisini işleyebilir. Açık opt-in, veri kapsamı ve saklama açıklaması, sağlayıcıya veri aktarımı onayı, kullanıcı başına kapatma/silme ve yanlış çıkarımları kesin gerçek gibi sunmama koşulları olmadan planlanmamalıdır.

## Sprint yol haritası

Planlama varsayımı: 1 sprint = 2 hafta. Ekip kapasitesine göre kapsam küçültülebilir; güvenlik bağımlılıkları nedeniyle sıra değiştirilmemeli. Her sprint başında iş kırılımı ve tahmin yapılır; aşağıdaki kabul ölçütleri tamamlanmadan sprint “bitti” sayılmaz.

| Sprint | Odak | Teslimatlar | Kabul ölçütleri |
|---|---|---|---|
| **0 — Sağlam temel** | Yayına hazırlık, ölçülebilir başlangıç | Dev/test/prod config ayrımı; secret yönetimi; EF migration başlangıç planı ve mevcut şemanın güvenli baseline'ı; gerçek liveness/readiness health check; CORS allowlist; CI'da restore/build ve temel statik kontroller | Yeni ortam veritabanı kontrollü migration ile kurulur; uygulama DB yokken readiness başarısızdır; prod başlangıcında seed/şema otomatik değişmez; CORS bilinmeyen origin'i reddeder |
| **1 — Kimlik ve veri sahipliği** | Multi-user güvenlik engelleri | Kimlik sağlayıcısı kararı ve kayıt/giriş/çıkış; authenticated principal'dan kullanıcı kimliği; tüm modül sorgu/mutation'larında ownership; migration ile ilişkisel kısıt/indeksler; demo kullanıcı akışının yalnızca geliştirme profiline alınması | İki kullanıcı birbirinin kaydını listeleyemez, okuyamaz, değiştiremez veya silemez; istemciden gönderilen `userId` kimlik yerine kullanılamaz; auth olmadan korunan API 401 döner |
| **2 — Veri doğruluğu ve DDD sınırları** | Use-case tutarlılığı | Shared Activity yazımları için açık transaction davranışı; kalan modüllerde handler/validator'a kademeli geçiş (Exam, Islam, Language, Tech); UTC instant/date-only/timezone sözleşmesi; validation/problem details standardının tamamlanması | Çoklu yazım hata senaryosu atomik veya dokümante edilmiş telafiyle sonuçlanır; her yeni use-case tek handler ve ayrı validator kullanır; tarih aralığı kullanıcı yerel gününü doğru kapsar |
| **3 — Test, gözlemlenebilirlik ve performans** | Güvenli değişiklik yapabilme | Domain unit tests; API/repository integration tests (SQL Server test instance/container veya izole CI DB); ownership ve validation regresyonları; request tracing/structured logs; analytics projection/pagination/index tuning | Kritik hesap kuralları testlidir; iki kullanıcı izolasyonu otomatik doğrulanır; büyük veri senaryosunda liste sayfalıdır ve query planı/indeks gerekçesi kayıtlıdır; loglarda hassas veri yoktur |
| **4 — Öğrenme deneyimi** | Öğrencinin gelişimini anlaşılır kılma | Soru çözüm oturumu için süreli/süresiz mod; ders-konu bazlı günlük soru matrisi ve filtre; net/hedef/sınav tarihi özeti; takvimde çalışma oturumu CRUD; erişilebilir boş/yükleniyor/hata durumları | Günlük sayımlar ders, konu, tarih ve süre tipine göre tutarlı; düzenleme/silme toplamları yeniden hesaplar; klavye ile temel akış tamamlanır; mobil genişliklerde ana görevler kullanılabilir |
| **5 — Kişisel verimlilik ve yaşam modülleri** | Ürün tutarlılığı ve tekrar kullanımı | Spor yıllık aktivite ve takvim akışı; kitap hedefi/okuma hızı; kelime tekrar akışı ve seslendirme; kullanıcı ayarlarında tema/font/zaman dilimi; veri export/import politikası | Her modül ortak tasarım ve tarih kurallarına uyar; kullanıcının verisini dışa aktarması mümkün; kişisel ayarlar hesaplar arasında karışmaz |
| **6 — Offline ve entegrasyonlar** | PWA ve dış servisler | PWA install/offline shell; çevrimdışı kuyruk ve idempotent sync; GPX/FIT import veya tek seçili entegrasyon; yedekleme ve geri yükleme tatbikatı | Tekrarlanan sync kayıt çoğaltmaz; çakışma davranışı kullanıcıya açıklanır; restore testi yedekten işlevsel veri getirir; dış servis token'ları güvenli saklanıp iptal edilebilir |
| **7 — Akıllı özellikler, yalnızca kanıt varsa** | Kullanıcıya ek değer | Kullanıcı kontrollü haftalık özet; isteğe bağlı gamification; sınırlı command palette/search | AI/entegrasyon kapatılabilir ve veri silinebilir; kullanıcıya kaynak metrikler gösterilir; model çıkarımı uyarı/öneri olarak sunulur; bildirimler opt-in ve sessize alınabilir |

### Bağımlılık ve kapsam notları

- Sprint 0 ve Sprint 1, gerçek kullanıcılara açılmadan önce bitmelidir.
- Sprint 2'de tüm eski servisleri tek seferde yeniden yazmayın. İlk önce güvenlik/kritik doğruluk gerektiren veya yeni iş eklenen modüle dokunun.
- PWA/offline, çakışma çözümü ve sync idempotency tasarımı gerektirir; “service worker eklemek” tek başına tamamlanmış offline desteği değildir.
- Veri yedeği için yalnızca backup dosyasının oluşması yeterli değildir. Restore tatbikatı ve RPO/RTO hedefi tanımlanmalıdır.
- Sprint 7 kapsamı kullanıcı araştırması ve veri kalitesiyle doğrulanmadıkça ertelenmelidir.

## Güvenlik kontrol listesi

- [ ] Tüm kişisel API rotalarında authentication ve authorization; kaynak sorgularında kullanıcı sahipliği.
- [ ] IDOR testi: başka kullanıcıya ait ID ile get/update/delete başarısız.
- [ ] CORS allowlist, HTTPS, güvenli auth token/cookie politikası, CSRF stratejisi (cookie auth seçilirse).
- [ ] Rate limit: login, parola sıfırlama, pahalı rapor/export uçları.
- [ ] Input validation FluentValidation ile; iş kuralları Domain/Application'da. DTO üzerinde validation attribute yok.
- [ ] Secrets repo dışında; hassas alanlar/PII loglardan arındırılmış.
- [ ] SQL migration ve seed deployment'dan kontrollü yürütülüyor; least-privilege DB kullanıcısı.
- [ ] Kullanıcı export/silme, saklama süresi ve yedekten geri yükleme/silme davranışı belgeli.
- [ ] Bağımlılık güncellemesi, lisans ve bilinen güvenlik açıkları CI'da takip ediliyor.

## Performans kontrol listesi

- [ ] Liste uçlarında sayfalama, sabit sıralama ve üst limit.
- [ ] EF sorgularında projection, read-only akışlarda `AsNoTracking`, SQL'e taşınmış filtre/aggregation.
- [ ] Yaygın sorgulara göre user/date/module indeksleri; migration ile yönetim.
- [ ] N+1 ve gereksiz `Include` kontrolü; response boyutu sınırı.
- [ ] CancellationToken uçtan uca; timeout ve DB connection pool ölçümü.
- [ ] Health check'ler hızlı, readiness gerçek dependency durumuna bağlı.
- [ ] Cache yalnızca ölçüm sonrası; kullanıcı kapsam anahtarı ve invalidation tanımlı.

## Sprint çalışma standardı

1. **Backlog:** Her iş kullanıcı problemi, kapsam dışı noktalar, bağımlılık ve kabul ölçütü taşır. Güvenlik/bozulma hataları feature işlerinden önce gelir.
2. **Küçük teslimat:** Bir PR/commit mümkün olduğunca tek use-case veya tek kullanıcı akışı kapsar. Büyük taşıma işi modül modül yapılır.
3. **Definition of Done:** Kabul ölçütleri karşılanmış; validator ve domain invariant doğru yerde; ownership kontrolü var; UI loading/empty/error hali ele alınmış; migration gerekiyorsa eklenmiş; test ve build CI'da geçiyor; doküman/API kontratı güncel; telemetry/PII kontrolü tamam.
4. **Review:** İsimlendirme ve modül bağımlılıkları `backend-architecture.md` ile karşılaştırılır. Yeni paket yalnızca açık ihtiyacı çözüyor, lisansı uygun, bakımı aktif ve .NET/React yerleşik çözümünden belirgin biçimde yararlıysa eklenir.
5. **Sprint sonu:** Tamamlanmayan işler tamamlandı gibi raporlanmaz; geriye kalan risk, ölçüm ve sonraki adım kayda alınır. Büyük feature bayrakla kademeli açılır.

## Paket/araç yaklaşımı

- **Kullan:** ASP.NET Core DI, Problem Details, FluentValidation, EF Core, `TimeProvider`, `ILogger`, mevcut doğrudan command/query handler DI, el ile açık DTO eşleme.
- **Şimdilik ekleme:** MediatR, AutoMapper, genel amaçlı repository/dispatcher katmanı. Mevcut proje boyutunda izlenebilirliği azaltıp yeni soyutlama maliyeti oluşturabilir.
- **Sadece ihtiyaç kanıtlanırsa:** Identity/OIDC sağlayıcısı, OpenTelemetry exporter, rate limiter veya UI toast/drag-drop kütüphanesi. Kimlik kütüphanesi/protokol kararı web ve mobile istemciler ile birlikte yapılmalı; sırf roadmap önerisi diye sağlayıcı seçilmemeli.

## Kod inceleme ekleri

Güncel mimari sınırları için [backend-architecture.md](backend-architecture.md), mevcut backend bulgularının ayrıntısı için [backend-audit.md](backend-audit.md) esas alınır. Bu doküman ürün ve sprint sıralamasını birleştirir; değişen kodla birlikte güncellenmelidir. İnceleme sırasında çalışma zamanı, derleme, test, tarayıcı davranışı veya deployment doğrulaması yapılmadı.
