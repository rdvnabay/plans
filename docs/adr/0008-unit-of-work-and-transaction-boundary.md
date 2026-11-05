# ADR 0008: Unit of work ve transaction sınırı

- Durum: Kabul edildi; aggregate/işlem sınırı bakımından kısmen değiştirildi: 0013
- Tarih: 2026-10-21

## Bağlam

Standart "transaction sınırı use case'tir; hedef use case başına tek `SaveChanges`" diyordu (DATA-03). Ancak bunu sağlayacak bir port yoktu ve kod üç farklı kaydetme deseni kullanıyordu:

- **Her yazım metodu kendini kaydediyor:** Book, Exam, Goal, Sport, StudySession ve Tech repository'leri. `SqlTechRepository`'de 8, `SqlSportRepository`'de 5 `SaveChanges` var.
- **Port `SaveChangesAsync` açıyor:** Budget, Health, Islam, Language ve RecurringPlans.
- **Port `SaveAsync(entity, isNew)` sunuyor:** DailyTimeline ve PrayerTracking.

Bunun sonuçları:

- **Gereksiz çoklu kayıt:** `ITransactionRunner` kullanan 7 handler'ın 6'sı tek bir transaction içinde 2–4 ayrı `SaveChanges` yapıyordu (ör. `RecordSportSession`, `RecordReadingSession`).
- **Gizli bağımlılık:** RecurringPlans handler'ları kendi kuralını, başka modülün `days.SaveAsync` çağrısının paylaşılan DbContext'i flush etmesine güvenerek kaydediyordu.
- **İzlenen entity'de `Update(entity)`:** Book ve Sport repository'leri bunu çağırıyordu.
- **Eşleşmeyen unique ihlali:** eşzamanlı ilk kayıtta SQL Server unique ihlali (2601/2627) eşlenmiyor ve 500 dönüyordu (#66).
- **Atomik olmayan çok ifadeli yazım:** `RefreshTokenService.RotateAsync`'te `ExecuteUpdate` ile yapılan claim ve ardından gelen `SaveChanges` aynı transaction'da değildi.

Transaction'sız yarım yazım yapan handler yoktu; asıl sorun desenin tutarsız olması ve atomikliğin örtük kalmasıydı.

## Karar

1. **Unit of work use case'tir.** Command handler'ın tek kayıt noktası `IUnitOfWork.SaveChangesAsync`'tir (port `Application/Abstractions`'ta, implementasyonu `Infrastructure/Data/EfUnitOfWork`). Handler bu çağrıyı en sonda ve bir kez yapar. EF tek `SaveChanges`'i tek transaction'da yazdığından, birden çok aggregate'e dokunan iş için ek transaction gerekmez.
2. **Repository kaydetmez.** Port yalnız sorgu, `Add` ve `Remove` sunar. `SaveChanges`, `Update(entity)` ve kaydetme üyesi yoktur. Komut, değiştireceği entity'yi izlenen (tracked) halde yükler ve domain metoduyla değiştirir; `AsNoTracking` ile okunan kayıt değiştirilmez. Kayıttan sonra yapılan okuma `SaveChangesAsync`'ten sonra gelir.
3. **`ITransactionRunner` yalnız çok ifadeli yazımda kullanılır**, yani aynı use case'te `ExecuteUpdateAsync`/`ExecuteDeleteAsync` ile `SaveChanges` birlikteyse. Transaction içinde dış I/O (HTTP, e-posta) yapılmaz.
4. **Veritabanı hataları Infrastructure sınırında tipli hataya çevrilir.**
   - SQL Server unique ihlali, bir SaveChanges interceptor'ında `ConflictException`'a dönüşür (409).
   - HTTP eşlemesi yalnız `GlobalExceptionHandler`'dadır; handler ve repository `DbUpdateException` yakalamaz.
   - Ortak `EfUnitOfWork` üzerinden yapılan yazımlardaki `DbUpdateConcurrencyException`, `EfUnitOfWork` içinde `ConflictException`'a çevrilir (409). Böylece HTTP katmanı EF Core tipini bilmez.
   - Identity store kendi concurrency davranışını yönetir ve ortak `EfUnitOfWork` yolunu kullanmaz; bu değişiklikten etkilenmez.
5. **Transaction ayarları.**
   - İzolasyon SQL Server varsayılanı READ COMMITTED kalır.
   - Okuyup karar veren işlerdeki yarış kilitle değil, unique index veya concurrency token ile kapatılır.
   - `CancellationToken` commit'e kadar geçer: iptal edilen istekte her şey geri alınır ve yanıt veriyle tutarlı kalır.
   - `EnableRetryOnFailure` kapalıdır. Açılırsa `EfTransactionRunner` `Database.CreateExecutionStrategy()` ile sarılır; açma kararı dağıtım ortamı belli olunca verilir.
6. **Bilinçli istisnalar.** Identity `UserManager` kendi store'u üzerinden kaydeder. `RefreshTokenService` (`Api/Identity`) DbContext'i doğrudan kullanır ve çok ifadeli yazımda `ITransactionRunner`'a başvurur.
7. **Geçiş modül modüldür ve davranışı değiştirmez.** Bir modülün port'u expand → çağıranları taşı → contract sırasıyla değişir. Taşınmamış modüldeki eski desen, diff onu yeniden eklemedikçe bulgu değildir; yeni repository üyesi ise kaydetmez.

## Alternatifler

- **İstek boyu transaction (middleware veya action filter):** reddedildi. Okumaları ve yanıt serileştirmesini de transaction içine alır, commit noktasını handler'dan gizler ve handler'ı HTTP dışında (arka plan işi) yeniden kullanılamaz hale getirir.
- **Handler decorator'ı (`ICommandHandler<T>` + transaction decorator):** reddedildi. Handler'lar somut tiplerdir ve "Mediator yok" kararı geçerlidir; decorator için yeni bir soyutlama ve Scrutor gerekir. Tek `SaveChanges` zaten atomik olduğundan getirisi yoktur.
- **`TransactionScope`:** reddedildi. Async akışta `TransactionScopeAsyncFlowOption` gerektirir, dağıtık transaction'a yükselme riski taşır; EF açık `DbContext` transaction'ını önerir.
- **Generic repository + repository'leri taşıyan `IUnitOfWork`:** reddedildi; DDD-06 (generic `IRepository<T>` yok, port modüle aittir).
- **Repository başına `SaveChangesAsync` (mevcut durum):** reddedildi. Birden çok aggregate'in atomikliği, kimin flush ettiğine dair örtük bilgiye dayanır.
- **Unique hatasını `EfUnitOfWork` içinde try/catch ile çevirmek:** reddedildi. Yalnız taşınmış modülleri kapsar; interceptor tüm `SaveChanges` yollarını tek yerde kapsar. Concurrency hatası ise yalnız ortak `EfUnitOfWork` kullanan use case'lerde burada çevrilir; Identity kendi store davranışını korur.

## Sonuçlar

- (+) Atomiklik açık: bir use case'in yazdığı her şey tek `SaveChanges` ile ya birlikte yazılır ya hiç yazılmaz. Transaction kodu handler'lardan kalkar.
- (+) Repository'ler küçülür ve iş kuralı handler/domain'e döner (DDD-01, DDD-06).
- (+) Unique yarışları 500 yerine 409 döner (#66).
- (+) Ortak Unit of Work kullanan concurrency çatışmaları Infrastructure sınırında 409 sözleşmesine çevrilir; Host ORM bağımlılığı taşımaz.
- (−) 14 repository ve yaklaşık 65 handler modül modül taşınır. Geçiş süresince iki desen birlikte yaşar.
- (−) Bir use case içinde, kaydedilmemiş `Add`'i SQL sorgusu görmez; okuma sırası dikkat ister.
- Açık işler:
  - **Altyapı ve Sports pilotu:** #179
  - **Modül aşamaları:** Books #180, Islam #181, Language #182, Tech #183, StudySessions ve Activity #184, Health #185, Budget #186, Goals #187, Exams #188, DailyTimeline #189, RecurringPlans #190
  - **Diğer:** Identity eşzamanlılık hatası #191, kapanış #192, unique → 409 #66
  - **İlgili:** concurrency token ve eksik unique index'ler #108
