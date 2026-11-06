---
name: ef-migration
description: apps/api'de EF Core şema değişikliği yapar — migration üretimi ve incelemesi, mevcut veritabanına güvenli uygulama ve EF entity'si taşınınca snapshot doğrulaması. Entity alanı, tablo veya indeks değişirken, "migration", "şema", "kolon ekle" isteklerinde ve bir EF entity'sinin namespace'i değişirken kullan.
---

# EF Core migration

Kurallar: `docs/standards/backend.md` DATA-05 ve DATA-07; snapshot doğrulaması `docs/standards/backend-modules.md` §9. Şema, migration ve snapshot değişikliği **açık onay** ister: ne değiştiğini ve veriye etkisini kullanıcıya yaz, onaysız commit etme.

Komutlar `apps/api` içinden ve `--configuration Release` ile çalışır (çalışan Debug API'nin kilitlediği dosyalara çarpmamak için):

```powershell
dotnet tool restore
dotnet ef migrations has-pending-model-changes --project <Module>.Infrastructure --startup-project PersonalHub.Api --context <Module>DbContext --configuration Release
dotnet ef migrations add <PascalCaseAd> --project <Module>.Infrastructure --startup-project PersonalHub.Api --context <Module>DbContext --configuration Release
dotnet ef migrations script <öncekiMigration> <yeniMigration> --idempotent --project <Module>.Infrastructure --startup-project PersonalHub.Api --context <Module>DbContext --configuration Release
```

1. **Model.** Değişiklik entity'nin `IEntityTypeConfiguration<T>` sınıfında (`<Module>.Infrastructure/Persistence/Configurations/`); string uzunluğu ve precision açık, indeks gerçek sorguya göre. Eski, henüz taşınmamış modülde mevcut context/proje parametreleri kullanılır.
2. **Üret ve incele.** `Up`/`Down` gövdesini ve üretilen SQL'i oku: veri kaybı (kolon silme, tip daraltma, varsayılansız NOT NULL), kilit süresi, varsayılan değerler. Kırıcı değişiklik expand → migrate → contract ile yapılır; eski mobil sürümler çalışmaya devam eder.
3. **Commit.** Migration ve snapshot, onları gerektiren `feat`/`fix` ile aynı commit'tedir; yalnız indeks ekleniyorsa `perf` (git.md gri alanlar).
4. **Uygulama.** Mevcut bir veritabanına uygulamadan önce doğrulanmış yedek alınır: `COPY_ONLY` + `CHECKSUM`, ardından `RESTORE VERIFYONLY`. Development'ta API açılışta uygular; diğer ortamlarda açık dağıtım adımıdır.
5. **EF entity'si veya context taşındıysa.** Yalnız ilgili modülün snapshot'ı ve gerekiyorsa yeni migration'ları güncellenir; mevcut migration ve `.Designer.cs` dosyalarına dokunulmaz. Context ayrımının gerçek şema farkı üretip üretmediği deneme migration'ı yöntemiyle doğrulanır. Deneme migration'ı asla commit edilmez.
6. **Yeniden adlandırma ve içerik değişikliği yok.** Migration dosyaları yeniden adlandırılmaz; `Up`/`Down` gövdesi, snapshot ve migration ID geriye dönük değiştirilmez (tek seferlik onaylı istisna: #648'de modül DbContext geçişi tamamlandıktan sonra tüm modüller temiz `InitialCreate` baseline'ına sıfırlandı). Proje klasörü taşınıyorsa migration dosyaları aynı ad, gövde ve migration ID ile projeyle birlikte taşınır. Assembly/namespace yeniden adlandırma ayrı onay ister; onaylanırsa yalnız dosyalardaki `namespace` satırı yeni assembly adına göre güncellenir.
