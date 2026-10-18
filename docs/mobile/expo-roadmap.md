# PersonalHub Expo Mobil İstemcisi

> **Not (2026-10-16):** Bu modül-port planının yerini [05-sprint-plani.md](05-sprint-plani.md) aldı. Doküman tarihsel kayıt olarak tutuluyor; güncel kararlar için [README.md](README.md).

## Amaç ve karar

PersonalHub web uygulaması React DOM, Vite ve Tailwind ile çalışıyor. `apps/mobile` içinde Expo SDK 51 bağımlılıkları bulunan, henüz ekranı ve route'u olmayan bir başlangıç dizini var. Mevcut web ekranları React Native'de doğrudan çalıştırılmayacak. Web uygulaması korunacak; Android/iOS için ayrı bir React Native arayüzü oluşturulacak. API ve tarayıcıdan bağımsız iş kuralları paylaşılacak.

API .NET uygulaması olarak kalır. Mobil istemci, yapılandırılabilir bir API adresi üzerinden ona bağlanır. Android telefondaki `localhost` telefonun kendisini gösterdiğinden geliştirme sırasında bilgisayarın LAN IP adresi veya tünel kullanılmalıdır. Üretimde HTTPS zorunlu tutulmalıdır.

## Mevcut durum ve engeller

- `apps/mobile/package.json` Expo SDK 51 / React Native 0.74 kullanıyor ve uygulama kaynakları boş.
- Monorepo'daki `packages/api-client` ortak API uçlarını içeriyor; fakat `sessionStorage`, `window` ve `localhost:5000` varsayımlarına bağlı. React Native istemcisine doğrudan bağlanamaz.
- `packages/shared` tipler ve doğrulama kuralları bakımından paylaşılabilir; `packages/ui-tokens` içindeki aralık değerleri CSS metni olduğundan native stiller için dönüşüm gerekir.
- API geliştirme adresi `localhost:5206`; telefondan erişim, Kestrel adres bağlama, CORS ve güvenlik duvarı ayarlarıyla ayrıca yapılandırılmalıdır.
- SDK 51 güncel Expo Go ile geliştirme için uygun bir başlangıç değildir. SDK yükseltmesi ve bağımlılık lockfile güncellemesi ilk teknik iştir.
- Expo SDK yükseltmesi tamamlandı; lockfile pnpm 9 ile güncellendi ve bağımlılıklar workspace'e bağlandı.

## Mimari ilkeler

1. **Web ve mobil UI ayrı kalır.** `apps/web` mevcut deneyimi sürdürür; `apps/mobile` React Native/Expo bileşenleri kullanır.
2. **API sözleşmeleri ortak tutulur.** DTO'lar ve platform bağımsız doğrulama/hesaplamalar `packages/shared` ve uygun API katmanlarında yaşar.
3. **Platform bağımlılıkları adaptör arkasında kalır.** API istemcisi base URL, token saklama, misafir oturumu ve auth-expired bildirimlerini `window`/`sessionStorage` varsayımlarından ayıran enjekte edilebilir arayüzlerle çalışır. Native token saklama SecureStore adaptörü, web ise mevcut tarayıcı adaptörü kullanır.
4. **Mobil navigasyon görev odaklı olur.** En sık kullanılan ana alanlar alt sekmelerde; ikincil modüller bir “Diğer”/menü ekranında yer alır. Mevcut web'in üç sütunlu düzeni native'e kopyalanmaz.
5. **Çevrimdışı senkronizasyon ayrı bir ürün kararıdır.** Expo Router'ın offline açılabilmesi API verilerinin offline senkronize olduğu anlamına gelmez. Çakışma ve kuyruk politikası tanımlanmadan yazma işlemleri kuyruğa alınmaz.
6. **Her sprint çalışır ve gözden geçirilebilir bir çıktı üretir.** Bir modül tamamlanmadan sonraki modül grubuna geçilmez.

## Sprint planı

### Sprint 0 — Keşif ve temel kararlar (tamamlandı)

- Mevcut monorepo, `apps/mobile`, paylaşılan paketler ve API konfigürasyonu incelendi.
- Ayrı native istemci + ortak API yaklaşımı belirlendi.
- SDK 51'in geliştirmeye başlanmadan yükseltilmesi gerektiği tespit edildi.
- Paket yöneticisinin dış kullanıcı profili kilidine erişim hatası kaydedildi.

**Çıkış ölçütü:** hedef mimari ve bağımlılık güncelleme engeli görünür.

### Sprint 1 — Expo temeli ve API bağlantısı (devam ediyor)

- Expo SDK'yı güncel kararlı SDK'ya yükselt; uyumlu Expo Router, React Native ve React sürümlerini Expo CLI ile eşleştir; `pnpm-lock.yaml` tutarlılığını sağla.
- TypeScript, Expo Router giriş/layout, uygulama adı, Android application id, ikon/splash ve ortam konfigürasyonunu tamamla.
- API istemcisini platform bağımsızlaştır: `baseUrl`, güvenli token storage, misafir oturumu ve auth event adaptörleri.
- Android telefondan LAN IP ile API'ye erişim için Development yapılandırması ve CORS kurallarını düzenle; üretim adresini repoya sabitleme.
- Tema tokenlarının native karşılığını ekle; açılış, bağlantı hatası ve oturum durumları için erişilebilir temel ekranlar hazırla.

**Bu çalışma turundaki ilerleme:** SDK 57 ve React Native 0.86 manifest/lockfile'a alındı; Expo Router tab kabuğu, mobil tema, çevre değişkeni ve Android LAN kurulum talimatları eklendi. Kurulum tamamlandı. Genel Bakış ekranı misafir başlığıyla gerçek `/api/v1/dashboard/summary` endpoint'inden çalışma süresi, seri ve son aktiviteleri yüklüyor; yüklenme, hata ve boş durumları var. Expo config ve mobil TypeScript kontrolü başarılı. Mobil API için salt okunur başlangıç istemcisi eklendi; tam auth/token adaptörü ve fiziksel Android smoke testi henüz yapılmadı.

**Çıkış ölçütü:** Android cihazda Expo geliştirme istemcisi açılır; API sağlık kontrolü yapılandırılmış adrese gider; misafir veya kimlik doğrulama akışı hata durumlarını anlaşılır gösterir. Lockfile ve yapılandırma temiz kurulumda tutarlı olur. Kod/kurulum kapısı tamamlandı; fiziksel cihaz smoke testi ve token tabanlı auth adaptörü açık.

### Sprint 2 — Mobil kabuk ve ilk değer: Genel Bakış + Sınav Hazırlık

- Dokunmaya uygun alt sekmeler ve ikincil modül menüsü.
- Genel bakışta sade özet, hata/yükleniyor/boş durumları. (Temel API özeti bu sprint sırasında önden eklendi.)
- Ders/konu seçimi, konu çalışması kaydı, süre girişi/sayaç ve konu istatistikleri.
- Geri gezinme, klavye, safe-area ve küçük ekran davranışları.

**Bu çalışma turundaki ilerleme:** Sprint 1'in kod/kurulum işleri tamamlandı; fiziksel Android smoke testi ve kullanıcı hesabı token adaptörü kapanış kapısı olarak duruyor. Sprint 2 kapsamında API'den gerçek Genel Bakış özeti, TYT/AYT/LGS/KPSS müfredat seçimi, ders/konu görünümü, konu istatistiği ve çalışma kaydı formu eklendi. Mobil API katmanı mevcut misafir oturumunu `X-PersonalHub-Guest` başlığıyla kullanıyor. Sınav ekranının gerçek Android cihaz/API akışı henüz doğrulanmadı.

**Çıkış ölçütü:** telefonda baştan sona sınav oturumu kaydedilir ve istatistikler API'den güncellenir. Kod akışı mevcut; fiziksel Android/API doğrulaması bekliyor.

### Sprint 3 — Kitap Rafı ve Spor Takibi

- Kitap listesi, okuma seansı ve okuma tarihçesi.
- Spor seansı, branş seçimi, takvim ve yıllık aktivite özeti.
- Kamera/galeri erişimi gibi izinler yalnızca ilgili özellik gereksinimi kesinleşince eklenir.

**Bu çalışma turundaki ilerleme:** Kitap listesi ve özet verileri API'ye bağlandı; durum filtreleri, seçilen kitap için son okuma seansları ve mevcut sayfadan devam eden okuma seansı kaydı eklendi. Kitap oluşturma/düzenleme/silme ve takvim görünümü bu ilk mobil dilimde yok.

**Çıkış ölçütü:** her iki modülde temel kayıt, görüntüleme ve düzenleme mobilde tamamlanır.

### Sprint 4 — Dil Öğrenme, İslami Gelişim ve Bütçe

- Flashcard tekrar akışı ve kelime kayıtları.
- Namaz çizelgesi ve ilim/çalışma kayıtları için mobil etkileşimler.
- Bütçe kayıt formu ve özet ekranı.
- Hassas veri/mahremiyet metinleri ve erişilebilir form etiketleri.

**Çıkış ölçütü:** bu modüllerin temel CRUD akışları mobil istemciden kullanılabilir.

### Sprint 5 — Kalan modüller, ayarlar ve kalite

- Günlük Akış, hedefler, Tech/AI ve modül tercihleri.
- Tema, yazı ölçeği ve kullanıcı tercihleri.
- Erişilebilirlik, performans, çevrimdışı hata deneyimi, API timeout/retry politikası.

**Çıkış ölçütü:** kapsam içindeki web modüllerinin mobil karşılıkları ve hata/boş/yüklenme durumları tutarlı.

### Sprint 6 — Çevrimdışı davranış ve Android dağıtım hazırlığı

- Önce salt okunur cache; sonra veri türü bazında açıkça tanımlanmış çevrimdışı yazma kuyruğu ve çakışma çözümü.
- Bildirim/hatırlatıcılar yalnızca izin ve kullanıcı tercihiyle.
- EAS veya yerel Android build akışı, internal APK dağıtımı, imza/gizli değişken yönetimi ve sürümleme.
- Fiziksel cihaz matrisinde smoke test ve erişilebilirlik kontrolü.

**Çıkış ölçütü:** kurulum, API adresi ve imzalı test paketi talimatları belgelenmiş; çevrimdışı davranış veri kaybına yol açmayacak şekilde belirlenmiş.

## Süreç ve kalite kapıları

- Her sprint başında kapsam, API bağımlılıkları ve kullanıcı akışları netleştirilir.
- Sprint sonunda ilgili modüllerde type-check/build ve fiziksel Android kontrolü yapılır; otomatik testler kapsamla orantılı eklenir.
- Kimlik bilgileri, tokenlar ve API sırları kaynak koda veya `.env` dosyasına commit edilmez; `.env.example` yalnızca anahtar adlarını içerir.
- Backend'de mevcut misafir oturumunun demo verisiyle ilişkisi mobilde korunmalı; yeni hesap/multi-user davranışı ayrı migration gerektiriyorsa veri geçişi geriye uyumlu tasarlanır.
- SDK 57 ve pnpm lockfile uyumu sağlandı. Fiziksel Android doğrulaması Sprint 1 kapanış kapısı olarak kalıyor.
