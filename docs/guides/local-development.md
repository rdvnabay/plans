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
- Eski `demo_user` verisi yeni hesaba kendiliğinden geçmez. Devretmek için yedek al, [`TransferLegacyDemoData.sql`](../../apps/api/src/Host/Infrastructure/Data/Migrations/TransferLegacyDemoData.sql) betiğini incele, e-posta yer tutucusunu değiştir ve yalnız bu kayıtlar o hesaba aitse çalıştır.
- Ortak müfredat ve Tech yol haritası değişiklikleri `Administrator` rolü ister. Rol, `Auth:AdministratorEmails` listesindeki doğrulanmış e-postaya girişte verilir ([auth.md](auth.md)); elle vermek için yedek alıp [`GrantPersonalHubAdministrator.sql`](../../apps/api/src/Host/Infrastructure/Data/Migrations/GrantPersonalHubAdministrator.sql) betiğini inceleyip bir kez çalıştır.

## Veritabanı migration'ları

EF komut satırı aracı `apps/api/dotnet-tools.json`'da yerel araç olarak sabittir (EF Core paketleriyle aynı sürüm). `dotnet` araç manifestini ve `global.json`'ı bulunduğu dizinden aradığı için komutlar `apps/api` içinden çalıştırılır. `--configuration Release`, çalışan Debug API'nin kilitlediği dosyalara çarpmamak içindir.

```powershell
cd apps/api
dotnet tool restore
dotnet ef migrations list --project src/Host/Infrastructure/PersonalHub.Infrastructure.csproj --startup-project src/Host/Api/PersonalHub.Api.csproj --configuration Release
```

Bu komutlar tek `PersonalHubDbContext` kullanan henüz taşınmamış yapıyı gösterir. Modül DbContext'leri ayrıldıkça ilgili `<Module>.Infrastructure` projesi ve `--context <Module>DbContext` kullanılır; geçiş issue'su bu komutları ve design-time factory'yi günceller.

- Development'ta API açılışta, SQL Server erişilebilirse bekleyen migration'ları uygular ve ardından müfredatı seed eder. Mevcut bir veritabanında bekleyen migration varsa API'yi başlatmadan önce doğrulanmış yedek alınır (`COPY_ONLY` + `CHECKSUM`, ardından `RESTORE VERIFYONLY`).
- Boş bir veritabanı modelden kurulur:

  ```powershell
  dotnet ef database update --project src/Host/Infrastructure/PersonalHub.Infrastructure.csproj --startup-project src/Host/Api/PersonalHub.Api.csproj --configuration Release
  ```

- `PersonalHubDbContextFactory` Development ayarlarını, User Secrets'ı ve ortam değişkenlerini web host'u başlatmadan okur.
- [`BaselineExistingPersonalHubDb.sql`](../../apps/api/src/Host/Infrastructure/Data/Migrations/BaselineExistingPersonalHubDb.sql) migration geçmişi olmayan eski bir veritabanını bir kez benimsetmek içindir; migration geçmişi varsa kendini reddeder ve yeniden çalıştırılmaz.
- Üretimde şema değişikliği incelenmiş ve açık bir dağıtım adımıdır; üretimde açılışta migration uygulanmaz. Migration kuralları: [../standards/backend.md](../standards/backend.md) DATA-07; EF entity namespace'i değişince snapshot doğrulaması: [../standards/backend-modules.md](../standards/backend-modules.md) §9.

## API istek korumaları

- Misafir kimlik doğrulaması yalnız `ASPNETCORE_ENVIRONMENT=Development` iken kayıtlıdır.
- İstek gövdesi en çok 10 MiB, istek zaman aşımı 30 sn'dir (504). Uzun süren bir uç, varsayılan yükseltilmeden önce kendi politikasını alır.
- Üretimde HTTPS yönlendirme ve HSTS açıktır; TLS dağıtım kenarında sonlanır. Tarayıcıya hizmet veren bir dağıtım açık bir `Cors:AllowedOrigins` listesi verir.
- TLS sonlandıran bir ters vekil arkasında vekil `ReverseProxy:KnownProxies` (IP) veya `ReverseProxy:KnownNetworks` (CIDR, ör. `10.0.0.0/8`) ile listelenir, ör. `ReverseProxy__KnownNetworks__0`. Yalnız listelenen vekiller `X-Forwarded-For` ve `X-Forwarded-Proto` gönderebilir; ikisi de boşsa yalnız loopback'e güvenilir. Liste verilmezse HSTS ve HTTPS yönlendirmesi düz HTTP görür, IP başına auth sınırları bütün istemcileri vekilin kovasına koyar.
- Hata yanıtları `traceId`'li ProblemDetails'tır; iç hata mesajı ve stack trace istemciye dönmez.
