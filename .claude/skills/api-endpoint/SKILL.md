---
name: api-endpoint
description: apps/api'ye yeni HTTP ucu veya use case ekler ya da mevcut ucu değiştirir — command/query ve handler, DTO ve validator, port ve repository, DI kaydı, ince controller, mobil tüketici. "endpoint ekle", "API ucu", "backend'e … ekle", "use case" isteklerinde kullan.
---

# API ucu ve use case

Standartlar `docs/standards/backend.md`, `backend-modules.md` ve `api-http.md`'dir (`apps/api` dosyalarına dokununca `.claude/rules` ile yüklenir).

0. **Sözleşme.** Route, metot, istek/yanıt şeması, durum kodları ve kimlik gereksinimini `api-http.md`'ye göre yaz. Mevcut bir sözleşmeyi değiştiriyorsa dur ve açık onay iste (`needs-approval`); geriye uyumlu ekleme serbesttir.
1. **Modül.** İş `Application/Modules/<Modül>/` içindedir; modül haritası ve izinli modüller arası bağımlılıklar `backend-modules.md` §7'dedir. Yeni modül gerekiyorsa önce iskelet PR'ı (MOD-06).
2. **Domain.** Davranış entity/aggregate metodundadır, invariant `Create` fabrikasında; zaman ve kimlik dışarıdan verilir (DDD-01, DDD-02, DDD-09). İş hatası modüle özel `DomainRuleViolationException` türevidir.
3. **Application.**
   - Durum değiştiren: `Commands/<FiilNesne>/<Ad>Command.cs` ve `<Ad>CommandHandler.cs` (tek `HandleAsync(…, CancellationToken)`).
   - Okuma: `Queries/<FiilNesne>/<Ad>Query.cs` ve `<Ad>QueryHandler.cs`; `AsNoTracking` + projeksiyon, filtre ve sayfalama SQL'de (DATA-02).
   - Request/response DTO ve request validator `Contracts/`'ta; port `Abstractions/`'ta; entity → DTO `Mapping/`'te.
   - Kullanıcı kimliği `ICurrentUser`'dan gelir; her sorgu ve değişiklik sahibe göre filtrelenir (SEC-02).
   - Birden çok kayıt yazan iş `ITransactionRunner` içinde, tek `SaveChanges` hedefiyle.
4. **Infrastructure.** Port implementasyonu `Repositories/<Modül>/Sql<Ad>Repository.cs`; EF konfigürasyonu `Data/Configurations/<Modül>/`. Şema değişiyorsa `ef-migration` skill'i.
5. **Api.**
   - Handler ve validator kaydı `Api/DependencyInjection.cs` (`AddPersonalHubApplication`).
   - Controller incedir: `[Route("api/v1/<kaynak>")]`, bind → handler → sonuç; yanıt `{ data }` zarfında; oluşturma 201 ve doğru `Location`, silme 204; `CancellationToken` aşağı geçer; try/catch yok.
6. **Mobil tüketici.** Sözleşme tipleri `packages/api-client`'ta (OpenAPI'den üretim gelene kadar elle, #114); `apps/mobile/src/api/client.ts` metodu; `features/<alan>/api.ts` içinde Query/mutasyon ve invalidation. Her uygulama ayrı commit, sıra api → shared → mobile (SCP-05); gerekiyorsa ayrı PR.
7. **Kapı ve inceleme.** `commit` skill'i: Release build, format, `backend-reviewer`.
