# ADR 0014: Host modül bootstrap sözleşmesi ve açık registry

- Durum: Kabul edildi
- Tarih: 2026-11-06

## Bağlam

PersonalHub API Host'u modüllerin servis kayıtlarını ve endpoint eşlemelerini ayrı ayrı yönetiyordu. Modül kayıtları `Host/Api/DependencyInjection.cs` ve `Program.cs` arasında dağılmıştı; Auth ve Users gibi modüllerin kayıt biçimleri diğer modüllerden farklıydı. Yeni modül eklerken servis kaydı veya endpoint eşlemesinin unutulması mümkündü.

Projede bulunan `IEndpoint`, Minimal API endpointlerinin modül içi keşfini; `IModuleModelConfiguration` ise modül EF Core model konfigürasyonlarının ortak DbContext'e eklenmesini sağlar. Bunların hiçbiri Host'un modülleri tek tip başlatma sorumluluğunu karşılamaz.

## Karar

1. Host/API katmanında `Host/Api/Modularity/IModule` sözleşmesi tanımlanır. Sözleşme modül adı, servis kayıt girişi ve endpoint eşleme girişinden oluşur.
2. `IModule` ve implementasyonları `PersonalHub.Api` assembly'si içinde `internal` tutulur. Bu sözleşme `BuildingBlocks`, Domain, Application veya SharedKernel'e taşınmaz.
3. Etkin modüller `ModuleRegistry` içinde açıkça listelenir. Modül assembly scanning veya otomatik keşif yapılmaz. Boş ve yinelenen modül adları uygulama servisleri kaydedilmeden önce reddedilir.
4. Host aynı modül listesini önce `AddModules`, uygulama oluşturulduktan sonra `MapModules` için kullanır. Modül örnekleri kayıt ve eşleme boyunca aynıdır.
5. Her adapter yalnız ilgili modülün mevcut public composition metotlarını çağırır. API, Application ve Infrastructure kayıtlarının içeriği modüllerde kalır; Host modül içi handler, repository veya DbContext kayıtlarını bilmez.
6. `Program.cs` host seviyesindeki servisleri ve HTTP pipeline sırasını yönetmeye devam eder. Middleware, CORS, Data Protection, Authentication/Authorization pipeline, rate limiter middleware, health checks ve OpenAPI/Scalar modül bootstrap sözleşmesine dahil edilmez.
7. `IEndpoint` ve `IModuleModelConfiguration` mevcut sorumluluklarıyla korunur.
8. Bu sözleşme modüller arası command/query facade'i, güvenlik sınırı veya veri izolasyonu mekanizması değildir. Modüller arası iletişim Contracts ve integration event kurallarına tabi olmaya devam eder.

## Alternatifler

- **Yalnız `Add<Module>Module` / `Map<Module>Endpoints` extension metotları:** Açık listeye göre daha az tip üretir ancak Host tarafında her modül için ayrı çağrıların kalmasına ve kayıt/eşleme bütünlüğünün convention'a bağlı olmasına neden olur. Bu projedeki modül sayısı ve tutarsız kayıt örnekleri nedeniyle seçilmedi.
- **Assembly scanning ile otomatik modül keşfi:** Hangi modüllerin etkin olduğunu gizler ve modül eklenmesinin Host kontrolü dışında gerçekleşmesine yol açabilir. Açık ve debug edilebilir kayıt tercih edildi.
- **Modül facade'i (`IOrdersModule` benzeri):** Modüller arası iletişim içindir; bootstrap sorumluluğundan farklıdır. Bu ADR'nin kapsamına alınmadı.

## Sonuçlar

### Olumlu

- Yeni modül servis kaydı ve endpoint eşlemesi tek bir registry üzerinden yönetilir.
- Host'un modül iç uygulama ayrıntılarına bağımlılığı artmaz.
- Kayıt ve eşleme standardı, modül adlarının benzersizliğiyle birlikte merkezi olarak doğrulanır.
- Yeni modül ekleme kontrol listesi sadeleşir.

### Olumsuz

- Her modül için küçük bir Host adapter sınıfı ve registry kaydı gerekir.
- Yeni modül eklemek hâlâ açık registry'ye manuel kayıt gerektirir; bu kasıtlı bir kontrol noktasıdır.
- `IModule` tek başına güvenlik, veri veya assembly izolasyonu sağlamaz; ilgili kurallar ayrıca uygulanır.

### Kapsam dışı

- Modüllerin DbContext, schema ve migration sahipliğinin değiştirilmesi.
- Modüller arası public API/facade veya integration event tasarımı.
- Endpoint authorization, rate-limit veya global middleware politikalarının değiştirilmesi.
- API route, HTTP metodu, request/response veya status code değişikliği.
