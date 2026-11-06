# ADR 0015: Entity kimlik standardı: Guid, tek üretim noktası ve modül içi tipli kimlik

- Durum: Önerildi
- Tarih: 2026-11-06

## Bağlam

Faz 0 envanteri (`main` @ 637bd757) şunu gösterdi:

- Sağlayıcı SQL Server; PK'ler varsayılan clustered. `int`/`long` kimlik ve veritabanı üretimli kimlik yok.
- Kimlik üretimi dağınık: handler'larda 30'dan fazla `Guid.CreateVersion7()`, entity kimliği için 8 dosyada `Guid.NewGuid()`. `Guid.CreateVersion7()` SQL Server `uniqueidentifier` sıralamasında sıralı değil; bu yüzden clustered PK'lerde rastgele Guid'e benzer bir indeks parçalanması oluşuyor.
- Kimlikler hep primitif `Guid` veya `string`; farklı aggregate'lerin kimlikleri derleyici tarafından ayırt edilmiyor (DDD-04).
- 15 entity `Entity<TId>`/`AggregateRoot<TId>` tabanını kullanmıyor ve `public Guid Id { get; private set; }` taşıyor.
- Seed katalog entity'leri (ExamSubject, ExamTopic, IslamCategory, IslamTopic, TechPhase, TechTopic) kararlı `string` anahtar kullanıyor (DDD-13).
- Books gibi modül tabloları hem modül DbContext'i hem host `PersonalHubDbContext` tarafından eşleniyor. `IModuleModelConfiguration` yalnız `ModelBuilder` alıyor, convention kancası yok.
- Çevrimdışı oluşturulan kayıtta kimliği istemci üretiyor (API-15).

## Karar

1. **Tip.** Tüm aggregate ve entity kimlikleri `Guid` tabanlıdır. Public API'de sıralı `int` kimlik dışarı verilmez. Küçük, sabit referans listeleri için `int`/enum yalnız yazılı onayla kullanılır.
2. **Seed katalog kimlikleri.** `string` anahtarlar `Guid`'e taşınır. Bu kırıcı API ve veri değişikliğidir; BRK-02 ve DATA-07'ye göre ayrı, onaylı bir expand-contract planıyla yapılır (#614). Geçiş tamamlanana kadar bu altı entity geçici istisnadır; yeni `string` kimlikli entity eklenmez.
3. **Üretim.** Sunucu tarafındaki kimlik üretiminin tek noktası `BuildingBlocks.Domain` içindeki `IdGenerator.New()` metodudur. SQL Server için bu metot, v7 zaman damgasını SQL Server'ın `uniqueidentifier` karşılaştırma sırasına (bayt 10–15, 8–9, 6–7, 4–5, 0–3) yerleştiren varyantı kullanır. Böylece şema değişmeden ardışık eklemeler sıralı olur. Canlıya almadan önce gerçek bir tabloda ardışık eklemelerin sıralı geldiği doğrulanır.
4. **Doğrudan çağrı yasağı.** Entity kimliği için `Guid.NewGuid()` ve `Guid.CreateVersion7()` doğrudan çağrılmaz. Kimlik olmayan rastgele değerler (JWT `jti`, dosya adı, dummy parola) bu kuralın dışındadır.
5. **İstemci kimliği.** API-15 gereği istemcinin gönderdiği UUID kabul edilir. `Guid.Empty` command validator'da reddedilir. Sunucu kimliği yalnız istemci kimlik göndermediğinde üretir.
6. **Tipli kimlik.** Her entity'nin modül Domain'inde `internal readonly record struct <Ad>Id(Guid Value)` tipinde bir kimliği vardır; `New()` fabrikası ve `ToString()` override'ı taşır. Tipli kimlikler modüle özeldir, BuildingBlocks'a konmaz. Tipli kimlik taşıyan entity de `internal` olur. Erişim yalnız aynı modülün friend assembly'leriyle açılır (ADR 0009 md. 4).
7. **Domain saflığı (DDD-09).** Domain fabrikaları kimliği parametre olarak alır. `<Ad>Id.New()` yalnız Application katmanında çağrılır.
8. **EF Core.** Her tipli kimliğin `ValueConverter<<Ad>Id, Guid>` sınıfı modülün `Infrastructure/Persistence` klasöründedir. Converter'lar modül başına tek yerde, `IModuleModelConfiguration.ConfigureConventions(ModelConfigurationBuilder)` içinde kaydedilir. Bu kayıt hem modül DbContext'inde hem host `PersonalHubDbContext`'te uygulanır; foreign key property'leri de aynı dönüşümü kullanır. Her entity configuration'ında kimlik için `ValueGeneratedNever()` verilir. Sorgularda karşılaştırma tipli kimlik üzerinden yapılır (`x.Id == id`); `.Value` yalnız son projeksiyonda kullanılır. Converter'da `static abstract` üye kullanılmaz.
9. **Sınır.** DTO, command, query, response, `Contracts` arayüzleri ve integration event'ler ham `Guid` taşır. Tipli kimlik serileştirilmez ve modül dışına çıkmaz. Bir modül başka modülün tipli kimliğine referans vermez.
10. **Anlam.** Kimlikten zaman veya sıra bilgisi çıkarılmaz, kimlik parse edilmez; sıralama `CreatedAt` ile yapılır.
11. **Taban sınıf.** `Entity<TId>.Id` `protected init` olarak kalır, public setter açılmaz. Tabanı olmayan entity'ler geçiş sırasında `Entity<TId>`/`AggregateRoot<TId>` tabanına taşınır.
12. **Koruma.** Yeni test yazılmaz (`docs/process.md` §6). Kural, `backend.md` DDD-14 ve `backend-reviewer` incelemesiyle korunur.
13. **Geçiş.** Her faz ayrı issue ve PR'dır:
    - Altyapı: #611
    - Books pilotu: #612
    - Kalan modüller ve `Guid.NewGuid()` temizliği: #613
    - Seed katalog kimlikleri: #614

    Her migration ve snapshot farkı önceden açık onay alır. Mevcut kolonlar zaten `uniqueidentifier` olduğundan tipli kimliğe geçişte SQL farkı beklenmez; yalnız snapshot'taki `ValueGeneratedOnAdd` notu kalkar.

## Alternatifler

- **Primitif `Guid` kalsın:** Değişiklik gerektirmez, ama farklı aggregate kimliklerinin karışmasını derleyici yakalamaz (DDD-04). Reddedildi.
- **Tipli kimlikler BuildingBlocks'ta veya Contracts'ta:** Modüller arasında tip bağımlılığı doğurur ve ADR 0009 sınırını deler. Reddedildi.
- **Kaynak üreteci paketi (StronglyTypedId, Vogen):** Tekrarlanan kodu azaltır, ama yeni bağımlılık ve lisans değerlendirmesi gerektirir. Elle yazılan kalıp birkaç satırdır. Şimdilik reddedildi.
- **Saf `Guid.CreateVersion7()`:** SQL Server sıralamasında sıralı olmadığı için clustered PK'de parçalanma sürer. Reddedildi.
- **Non-clustered PK + `CreatedAt` clustered indeks:** Her tabloda şema değişikliği ve migration gerektirir. Reddedildi.
- **Veritabanı üretimi (`NEWSEQUENTIALID()`):** Aggregate kimliksiz doğar ve istemci kimliğiyle (API-15) çelişir. Reddedildi.

## Sonuçlar

- (+) Kimlik üretimi tek noktada toplanır; strateji değişirse tek dosyaya dokunulur.
- (+) Aggregate kimlikleri derleme zamanında ayırt edilir; modül sınırında sözleşme ham `Guid` olarak kararlı kalır.
- (+) SQL Server clustered PK'lerinde yeni kayıtlar sıralı eklenir.
- (−) Her entity için tipli kimlik ve converter kalıbı tekrarlanır.
- (−) Her modülde snapshot güncellemesi gerekir. Seed katalog geçişi kırıcı değişikliktir ve mobil istemciyle koordinasyon ister.
- (−) SQL Server varyantında kimliğin metin gösterimi RFC v7 biçiminde değildir. Kimlik opak kabul edildiği için sorun değildir.
- Açık işler: #611, #612, #613, #614.
