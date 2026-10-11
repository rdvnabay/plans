# PersonalHub: Ürün ve Mühendislik Yol Haritası

**Gözden geçirme tarihi:** 11 Ekim 2026  
**Kapsam:** `apps/api`, `apps/web`, `apps/mobile`, ortak paketler ve mevcut mimari dokümantasyonu.  
**Amaç:** Mevcut durumu somut bulgularla kaydetmek ve güvenli, ölçülebilir, küçük teslimatlarla ilerleyen bir ürün planı tanımlamak.

> Bu doküman kaynak incelemesi ve 11 Ekim 2026 tarihli salt okunur SQL Server şema metadata incelemesine dayanır. Uygulama verisi okunmadı; veritabanı şeması veya migration geçmişi değiştirilmedi.

## Uygulama durumu

Sprint 0 üzerinde ilk uygulama dilimi yapıldı; sprint henüz tamamlanmış değildir:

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
- Açık Sprint 1 işleri: mevcut `demo_user` kayıtları henüz yeni hesaba aktarılmadı. Hesap oluşturduktan sonra isteğe bağlı [TransferLegacyDemoData.sql](../apps/api/PersonalHub.Infrastructure/Data/Migrations/TransferLegacyDemoData.sql), yalnızca belirtilen e-postanın hesabına `demo_user` kayıtlarını taşır. Paylaşılan Tech ilerleme durumunu kullanıcı bazına ayırma, Administrator rolünü ilk kullanıcıya güvenli atama ve production token/Data Protection ayarları da tamamlanmalıdır. Admin rolü, kayıt sonrası [GrantPersonalHubAdministrator.sql](../apps/api/PersonalHub.Infrastructure/Data/Migrations/GrantPersonalHubAdministrator.sql) ile e-posta belirtilerek verilir.

API çözümü ve migration için Release build başarıyla tamamlandı (0 uyarı, 0 hata). `InitialSchema` migration'ı oluşturuldu ve hiçbir veritabanına uygulanmadı. Mevcut yerel DB yalnızca salt okunur metadata sorgularıyla incelendi; uygulama verisi okunmadı. Otomatik testler çalıştırılmadı.

## Yönetici özeti

PersonalHub; sınav hazırlığı, kitap, spor, dil, İslami gelişim, yazılım öğrenimi ve hedefleri birleştiren zengin bir modüler monolith başlangıcına sahip. .NET API katmanlarının ayrılması, SQL Server adaptörleri, React web istemcisi, ortak paketler ve FluentValidation/Problem Details kullanımı olumlu bir temel oluşturuyor. CQRS tarzında bazı modüller istek başına handler sınıflarına taşınmış; MediatR veya AutoMapper eklemek için mevcut ölçekte zorunlu bir gerekçe görünmüyor.

En yüksek öncelik ürün çeşidi eklemek değil, kullanıcı verisini güvenceye almak ve veri yaşam döngüsünü üretime uygun hale getirmektir. Sprint 0 kapsamında wild-card CORS kaldırıldı, DB readiness kontrolü eklendi ve üretimde açılışta `EnsureCreated`/seed durduruldu. Hâlâ açık olan en büyük engeller `demo_user`/caller-controlled `userId`, kimlik doğrulama ve sahiplik denetimi ile kontrollü migration baseline'dır. Bunlar çok kullanıcılı/üretim yayını öncesinde kapatılmalıdır.

## Bugünkü durum ve bulgular

### Güçlü temel

- API, Application, Domain ve Infrastructure projeleri ayrılmış; bağımlılık yönü için [backend-architecture.md](backend-architecture.md) kuralları mevcut.
- SQL Server repository adaptörleri DI ile seçiliyor. Arayüzler ve in-memory adaptörler yerel geliştirme/alternatif adaptör için var.
- FluentValidation ve Problem Details API başlangıcında yapılandırılmış. Doğrulama kuralları validator sınıflarına taşınabilir; DTO'lara DataAnnotations eklemek gerekmiyor.
- Web uygulaması modül tabanlı sayfalar ve paylaşılan paketler içeriyor. Tema tercihleri yerel saklamayla korunuyor.
- Bazı iş akışları (Books, Goals, Sports, Dashboard/Export) ayrı command/query handler'larına taşınmış. Elle eşleme ve doğrudan DI, mevcut kod boyutunda izlenebilir ve ücretsiz çözümler.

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
- Eski in-memory repository'ler ve gerçek EF adaptörleri beraber bulunuyor. Bunların hangi profile göre kayıt edildiği, seed içerikleri ve production'da test/demo verisinin devre dışı olduğu açıkça belgelenmeli.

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
