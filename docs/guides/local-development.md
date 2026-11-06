# Yerel geliştirme

Hızlı başlangıç (Docker Compose ile API ve veritabanı) kök [README](../../README.md)'dedir; bu rehber ayrıntıları anlatır. Bağlantı dizesi ve kimlik bilgileri izlenen ayar dosyalarına yazılmaz. Mobil uygulamanın kurulumu: [apps/mobile/README.md](../../apps/mobile/README.md).

## API bağlantı dizesi

SQL Server konteynerini başlatıp ortam şablonunu kopyala:

```powershell
Copy-Item .env.example .env
docker compose up -d sqlserver
```

`apps/api` içinden .NET User Secrets ile geliştiriciye özel bağlantı dizesini ver; parola izlenmeyen `.env`'dedir:

```powershell
cd apps/api
dotnet user-secrets set --project src/Host/Api/PersonalHub.Api.csproj "ConnectionStrings:DefaultConnection" "Server=localhost,1433;Database=PersonalHubDb;User Id=sa;Password=<MSSQL_SA_PASSWORD>;Encrypt=True;TrustServerCertificate=True;"
```

Windows kimlik doğrulamalı yerel bir SQL Server için bağlantı dizesi: `Server=localhost;Database=PersonalHubDb;Trusted_Connection=True;TrustServerCertificate=True;`.

Dağıtımda `ConnectionStrings__DefaultConnection` ortam değişkeni veya platformun secret store'u kullanılır. Zorunlu bağlantı dizesi yoksa API açılmaz.

## Tarayıcı origin'leri (CORS)

Ürünün tek istemcisi native mobil uygulamadır ve CORS kullanmaz; hiçbir ortamda varsayılan olarak izinli tarayıcı origin'i yoktur. API'yi tarayıcıdan çağırmak gerekirse (ör. Expo web, `http://localhost:8081`) origin izlenmeyen yerel bir ayarla `Cors:AllowedOrigins`'e ya da `Cors__AllowedOrigins__0` ortam değişkenine eklenir.

## Sağlık uçları

- `GET /health/live`: API süreci çalışıyor.
- `GET /health/ready`: SQL Server bağlantısını denetler; veritabanına ulaşılamazsa unhealthy döner.

## Kimlik doğrulama ve yerel veri

- Mobil uygulamada kayıt olup giriş yapılır; uçlar `/api/v1/auth` altındadır ve token'lar SecureStore'da tutulur ([auth.md](auth.md)).
- Yalnız Development'ta giriş ekranında **Misafir olarak devam et** vardır. Misafir istekleri ortak `demo_user` kimliğini kullanır; misafirler aynı demo verisini paylaşır ve değiştirebilir. Yalnız yerel kullanım içindir.
- Yeni hesap parolası en az 12 karakterdir ve büyük harf, küçük harf, rakam ve sembol içerir. 5 hatalı denemeden sonra hesap 15 dk kilitlenir.
- Hesap saat dilimi IANA kimliğidir (varsayılan `Europe/Istanbul`) ve ayarlardan değiştirilir.
- `demo_user` verisi yeni hesaba kendiliğinden geçmez.
- Ortak müfredat ve Tech yol haritası değişiklikleri `Administrator` rolü ister. Rol, `Auth:AdministratorEmails` listesindeki doğrulanmış e-postaya girişte verilir ([auth.md](auth.md)).

## Veritabanı migration'ları

EF komut satırı aracı `apps/api/dotnet-tools.json`'da yerel araç olarak sabittir (EF Core paketleriyle aynı sürüm). `dotnet` araç manifestini ve `global.json`'ı bulunduğu dizinden aradığı için komutlar `apps/api` içinden çalıştırılır. `--configuration Release`, çalışan Debug API'nin kilitlediği dosyalara çarpmamak içindir.

Her modül kendi DbContext'ine, şemasına (`auth`, `users`, `books`, `budget`, `daily_timeline`, `exams`, `goals`, `health`, `islam`, `languages`, `recurring_plans`, `sports`, `study_sessions`, `tech`) ve o şemadaki `__EFMigrationsHistory` tablosuna sahiptir. Migration'lar `<Module>.Infrastructure/Persistence/Migrations` altındadır; komutlarda modülün projesi ve `--context <Module>DbContext` verilir:

```powershell
cd apps/api
dotnet tool restore
dotnet ef migrations list --project src/Modules/Books/Books.Infrastructure --startup-project src/Host/Api --context BooksDbContext --configuration Release
```

- Development'ta API açılışta, SQL Server erişilebilirse bütün modüllerin bekleyen migration'larını uygular, veritabanı yoksa oluşturur ve ardından müfredatı seed eder. Mevcut bir veritabanında bekleyen migration varsa API'yi başlatmadan önce doğrulanmış yedek alınır (`COPY_ONLY` + `CHECKSUM`, ardından `RESTORE VERIFYONLY`).
- Boş bir veritabanını API'yi açmadan kurmak için her modül için `dotnet ef database update --project src/Modules/<Module>/<Module>.Infrastructure --startup-project src/Host/Api --context <Module>DbContext --configuration Release` çalıştırılır.
- Design-time context'ler `PersonalHub.Api` başlangıç projesinden çözülür; bağlantı dizesi User Secrets'tan veya ortam değişkeninden gelir.
- Modül başına migration geçmişi #648'de her context için tek bir `InitialCreate` ile sıfırlandı. Bu tarihten önce oluşturulmuş yerel bir veritabanı yeni geçmişle uyumlu değildir; silinip yeniden kurulur (`DROP DATABASE`, ardından API açılışı).
- Üretimde şema değişikliği incelenmiş ve açık bir dağıtım adımıdır; üretimde açılışta migration uygulanmaz. Migration kuralları: [../standards/backend.md](../standards/backend.md) DATA-07; EF entity namespace'i değişince snapshot doğrulaması: [../standards/backend-modules.md](../standards/backend-modules.md) §9.

## API istek korumaları

- Misafir kimlik doğrulaması yalnız `ASPNETCORE_ENVIRONMENT=Development` iken kayıtlıdır.
- İstek gövdesi en çok 10 MiB, istek zaman aşımı 30 sn'dir (504). Uzun süren bir uç, varsayılan yükseltilmeden önce kendi politikasını alır.
- Üretimde HTTPS yönlendirme ve HSTS açıktır; TLS dağıtım kenarında sonlanır. Tarayıcıya hizmet veren bir dağıtım açık bir `Cors:AllowedOrigins` listesi verir.
- TLS sonlandıran bir ters vekil arkasında vekil `ReverseProxy:KnownProxies` (IP) veya `ReverseProxy:KnownNetworks` (CIDR, ör. `10.0.0.0/8`) ile listelenir, ör. `ReverseProxy__KnownNetworks__0`. Yalnız listelenen vekiller `X-Forwarded-For` ve `X-Forwarded-Proto` gönderebilir; ikisi de boşsa yalnız loopback'e güvenilir. Liste verilmezse HSTS ve HTTPS yönlendirmesi düz HTTP görür, IP başına auth sınırları bütün istemcileri vekilin kovasına koyar.
- Hata yanıtları `traceId`'li ProblemDetails'tır; iç hata mesajı ve stack trace istemciye dönmez.
