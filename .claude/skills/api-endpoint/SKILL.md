---
name: api-endpoint
description: apps/api'ye yeni HTTP ucu veya use case ekler ya da mevcut ucu değiştirir — command/query ve handler, DTO ve validator, port ve repository, DI kaydı, ince controller, mobil tüketici. "endpoint ekle", "API ucu", "backend'e … ekle", "use case" isteklerinde kullan.
---

# API ucu ve use case

Standartlar `docs/standards/backend.md`, `backend-modules.md` ve `api-http.md`'dir (`apps/api` dosyalarına dokununca `.claude/rules` ile yüklenir).

0. **Sözleşme.** Route, metot, istek/yanıt şeması, durum kodları ve kimlik gereksinimini `api-http.md`'ye göre yaz. Mevcut bir sözleşmeyi değiştiriyorsa dur ve açık onay iste (`needs-approval`); geriye uyumlu ekleme serbesttir.
1. **Modül.** Her use case `apps/api/Modules/<Module>/<Module>.Application/` içinde dikey dilimdir; endpoint ve HTTP modelleri aynı modülün `.Api` projesindedir. Diğer modülün yalnız `.Contracts` projesine referans verilir. Modül haritası `backend-modules.md` §7'dedir.
2. **Domain.** Davranış entity/aggregate metodundadır, invariant `Create` fabrikasında; zaman ve kimlik dışarıdan verilir (DDD-01, DDD-02, DDD-09). Modül repository portu `<Module>.Domain/Abstractions/` içindedir. İş hatası modüle özel `DomainRuleViolationException` türevidir.
3. **Application.**
   - Durum değiştiren: `Commands/<FiilNesne>/<Ad>Command.cs` ve `<Ad>CommandHandler.cs` (tek `HandleAsync(…, CancellationToken)`).
   - Okuma: `Queries/<FiilNesne>/<Ad>Query.cs` ve `<Ad>QueryHandler.cs`; `AsNoTracking` + projeksiyon, filtre ve sayfalama SQL'de (DATA-02).
   - HTTP request/response `<Module>.Api/`'de; validator command/query ile aynı use case klasöründe; modüller arası sözleşmeler `<Module>.Contracts/`'ta; read portu gerekiyorsa Application `Abstractions/`'ında; entity → response dönüşümü modül Application mapping'inde. FluentValidation dispatcher behavior'ında bir kez çalışır.
   - Kullanıcı kimliği `ICurrentUser`'dan gelir; her sorgu ve değişiklik sahibe göre filtrelenir (SEC-02).
   - Command handler değiştireceği entity'yi izlenen halde yükler, domain metoduyla değiştirir, yenisini repository'nin `Add`'iyle ekler ve en sonda bir kez `IUnitOfWork.SaveChangesAsync` çağırır; birden çok aggregate için de tek çağrı yeter. `ITransactionRunner` yalnız `ExecuteUpdate`/`ExecuteDelete` ile `SaveChanges` birlikteyse (DATA-03, DATA-11, ADR 0008).
4. **Infrastructure.** Repository portu implementasyonu kendi `<Module>.Infrastructure/Persistence/Repositories/` içindedir; yalnız sorgu, `Add` ve `Remove` içerir, `SaveChanges` ve `Update(entity)` çağırmaz (DATA-11). EF konfigürasyonu `Persistence/Configurations/`; DbContext ve migration seti yalnız o modüle aittir. Şema değişiyorsa `ef-migration` skill'i.
5. **Api.**
   - Handler ve validator kaydı `<Module>.Application/DependencyInjection.cs` içindeki modül DI giriş noktasında; Host modül kayıt metodunu çağırır.
   - Endpoint incedir: `[Route("api/v1/<kaynak>")]`, bind → typed dispatcher → sonuç; yanıt `{ data }` zarfında; oluşturma 201 ve doğru `Location`, silme 204; `CancellationToken` aşağı geçer; try/catch yok.
6. **Mobil tüketici.** Sözleşme tipleri `packages/api-client`'ta (OpenAPI'den üretim gelene kadar elle, #114); `apps/mobile/src/api/client.ts` metodu; `features/<alan>/api.ts` içinde Query/mutasyon ve invalidation. Her uygulama ayrı commit, sıra api → shared → mobile (SCP-05); gerekiyorsa ayrı PR.
7. **Kapı ve inceleme.** `commit` skill'i: Release build, format, `backend-reviewer`.
