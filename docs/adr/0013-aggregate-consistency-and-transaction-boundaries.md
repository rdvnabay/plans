# ADR 0013: Aggregate consistency ve modüller arası transaction sınırı

- Durum: Önerildi
- Tarih: 2026-11-05
- İlgili: #497, #499, #441, #450–#460, #305

## Bağlam

ADR 0008, bir command handler'ın tek `IUnitOfWork.SaveChangesAsync` çağrısı yapmasını ve aynı transaction içinde birden fazla aggregate'e dokunabilmesini kabul eder. Backend standardındaki DDD-03 ise bir işlemde tek aggregate'in değişmesini söyler. Bu iki kural aggregate consistency boundary ile veritabanı transaction boundary kavramlarını birbirine karıştıracak biçimde okunabilir.

Ayrıca mevcut uygulamada birçok modül aynı Host `PersonalHubDbContext`'ini kullanır. Böylece tek `SaveChangesAsync` çağrısı, birden fazla modüle ait tabloları aynı fiziksel transaction'da değiştirebilir. Bu geçiş kolaylığı ADR 0009'un hedeflediği modül başına DbContext ve veri sahipliği modelinde devam etmeyecektir.

Kodda görülen somut akışlar:

- **Books / RecordReadingSession:** `Book` root'u güncellenir; `Books.Infrastructure` adaptörü aynı Host context'i üzerinden `StudySession` kaydı ekler veya günceller; isteğe bağlı `BookNote` eklenir.
- **Sports / RecordSportSession:** `SportSession` eklenir; `PersonalRecord` eklenebilir/güncellenebilir; `StudySessions` modülündeki `StudySession.ForSport` kaydı kaynak spor seansının yansıması olarak eklenir.
- **Islam / RecordIslamSession:** `StudySession` aktivite kaydı ve isteğe bağlı `IslamStudyNote` aynı use case'te yazılır.
- **DailyTimeline ↔ RecurringPlans:** ortak gün/tekrar yazımları için atomiklik ve sahiplik kararı #305 kapsamında ayrıca korunmalıdır.

Bu akışlarda her kayıt otomatik olarak aynı aggregate'e ait değildir. Kaynak kayıt, kullanıcıya ait bağımsız aggregate ve yeniden üretilebilir read model/projection ayrımı ayrıca yapılmalıdır.

## Karar

1. **Aggregate consistency boundary root'tur.** Bir aggregate'in invariant'ları root üzerinden korunur. Child entity'ler root'un koleksiyonundan/behavior'larından yönetilir; başka aggregate'lere yalnız kimlikleriyle referans verilir. Bir aggregate'in invariant'ı başka bir root'un bellekte yüklenmiş olmasına veya aynı `SaveChanges` çağrısına bağlı olamaz.

2. **Tek root varsayılandır.** Bir command normalde tek Aggregate Root üzerinde davranış değiştirir. Birden fazla bağımsız root'a dokunmak gerekiyorsa önce bunların aslında tek aggregate olup olmadığı veya bir kaydın projection/read model olup olmadığı değerlendirilir.

3. **Aynı modülde belgelenmiş çoklu-root istisnası mümkündür.** İki veya daha fazla bağımsız root'un tek use case'te değiştirilmesi gerçekten gerekiyorsa:
   - tüm root'lar aynı modülün veri sahipliğinde olmalıdır;
   - aynı scoped DbContext ve tek `IUnitOfWork.SaveChangesAsync` ile yazılmalıdır;
   - root'lar arasında gizli bir invariant oluşturulmamalı; her root kendi invariant'ını korumalıdır;
   - use case, atomiklik gerekçesi ve olası kısmi başarısızlık etkisiyle belgelenmelidir;
   - bu istisna yeni akışlar için varsayılan tasarım haline getirilmemelidir.

4. **Tek SaveChanges aggregate sınırı değildir.** EF Core aynı DbContext tarafından izlenen tüm değişiklikleri tek transaction'da atomik kaydeder. Bu, birden fazla root'u aynı aggregate yapmaz; yalnızca veritabanı commit'ini atomik yapar. Birden fazla root'un aynı transaction'da yer alması ancak 3. maddedeki istisna ile kabul edilir.

5. **Modüller arası veri sahipliği korunur.** Bir modül başka bir modülün aggregate'ini kendi repository'si, DbContext'i, EF navigation'ı veya doğrudan tablo erişimiyle değiştiremez. Senkron işlem gerekiyorsa sağlayıcı modülün `Contracts` sözleşmesi çağrılır; yazımı sağlayıcı kendi persistence/UoW sınırında yapar. Bu çağrı, tüketici modülün transaction'ıyla atomik kabul edilmez.

6. **Projection ve entegrasyon için Outbox kullanılır.** Bir modülün commit'inden sonra başka modülün read model/projection'ı güncellenecekse kaynak modül kendi aggregate değişikliğiyle aynı transaction'da Outbox mesajı yazar. Tüketici kendi DbContext'inde olayı idempotent işler. Outbox her modüller arası çağrıya eklenmez; yalnız asenkron entegrasyon veya projection ihtiyacı varsa kullanılır.

7. **Modüller arası güçlü atomiklik ihtiyacı veri sahipliği kararıdır.** Bir iş kuralı birden fazla modülün verisini aynı anda tutarlı değiştirmeyi gerektiriyorsa önce ilgili invariant'ın tek modüle ait olacak şekilde yeniden modellenmesi değerlendirilir. Bu mümkün değilse süreç/saga ve telafi davranışları ayrıca tasarlanır. `TransactionScope`, dağıtık transaction veya birden fazla DbContext'i tek UoW gibi gösteren bir abstraction eklenmez.

8. **Mevcut ortak context kullanımı geçiş istisnasıdır.** Books/Sports/Islam gibi mevcut StudySessions yazımları, tek fiziksel transaction sağlıyor diye hedef mimari kabul edilmez. #450–#458 Contracts geçişleri ve #460 persistence ayrıştırması sırasında her akışın source-of-truth sahibi, projection niteliği, idempotency ve tutarlılık beklentisi belirlenir. #305 çözülmeden DailyTimeline/RecurringPlans persistence sınırı ayrılmaz.

9. **Tek Unit of Work kuralı korunur.** Repository kaydetmez; command handler use case sonunda bir kez `IUnitOfWork.SaveChangesAsync` çağırır. `ITransactionRunner` yalnız aynı use case'te doğrudan bulk komutları ile SaveChanges birlikteyse ADR 0008'deki kapsamda kullanılır.

## Alternatifler

- **Her şeyi tek aggregate'e toplamak:** reddedildi. Bağımsız yaşam döngüsüne ve tutarlılık ihtiyacına sahip kayıtları yapay bir root altında toplar; büyük aggregate ve gereksiz yükleme üretir.
- **Tek SaveChanges'i tek aggregate saymak:** reddedildi. Veritabanı transaction mekanizması domain consistency boundary yerine geçmez.
- **Tüm modülleri tek DbContext'te tutmak:** reddedildi. Modül veri sahipliğini ve bağımsız migration sınırını ortadan kaldırır; yalnız geçiş kolaylığı sağlar.
- **Her senkron modül çağrısını Outbox/event'e çevirmek:** reddedildi. Mevcut senkron davranışı ihtiyaç olmadan değiştirir; Outbox yalnız projection/asenkron entegrasyon ihtiyacında kullanılır.
- **Cross-context `TransactionScope` veya dağıtık transaction:** reddedildi. Modüllerin deploy/persistence sınırlarını gizler ve operasyonel karmaşıklık getirir.

## Sonuçlar

- (+) Aggregate invariant'ları, use case orchestration ve DB transaction sınırları ayrı tanımlanır.
- (+) Tek `SaveChangesAsync` ile sağlanan atomiklik korunurken, aggregate'lerin yanlışlıkla birleştirilmesi önlenir.
- (+) Modül başına DbContext geçişinde mevcut cross-module writes açık bir migration işi olarak görünür; sahte ortak transaction varsayılmaz.
- (−) Books/StudySessions, Sports/StudySessions, Islam/StudySessions ve DailyTimeline/RecurringPlans akışları için source-of-truth/projection kararları gerekir.
- (−) Outbox tüketicileri idempotentlik ve eventual consistency gerektirir; bu altyapı yalnız ihtiyaç belirlenen modüllerde ayrı issue ile uygulanır.

## İlgili işler

- [#497 Domain primitive ve aggregate geçiş planı](https://github.com/rdvnabay/plans/issues/497)
- [#499 Aggregate, use case ve DB transaction sınırlarını netleştir](https://github.com/rdvnabay/plans/issues/499)
- [#441 Teknik kalite yol haritası](https://github.com/rdvnabay/plans/issues/441)
- [#450–#458 StudySessions Contracts geçişi](https://github.com/rdvnabay/plans/issues/450)
- [#460 StudySessions persistence sahipliği](https://github.com/rdvnabay/plans/issues/460)
- [#305 DailyTimeline/RecurringPlans atomiklik sınırı](https://github.com/rdvnabay/plans/issues/305)
