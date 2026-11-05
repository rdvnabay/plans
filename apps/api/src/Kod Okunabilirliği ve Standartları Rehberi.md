# Kod Okunabilirliği ve Standartları Rehberi

**.NET 10 Modular Monolith · Backend** · Sürüm 1.0 · Kasım 2026 · Hazırlayan: Claude

## 1. Amaç ve Kullanım

Kod bir kez yazılır, defalarca okunur. Bu rehberin amacı, mevcut uygulamada herkesin aynı biçimde yazdığı, ilk okumada niyeti anlaşılan ve otomatik denetlenebilen bir kod tabanına ulaşmaktır.

- **ZORUNLU**: Formatter veya analyzer ile otomatik denetlenir, ihlalde build/CI kırılır.
- **ÖNERİLİR**: PR incelemesinde istenir; gerekçe yazılarak sapılabilir.
- Her kuralın bir ID'si vardır (ör. `N-03`). PR yorumlarında bu ID ile referans verilir.

## 2. Temel İlkeler

1. **Niyet ilk bakışta anlaşılmalı.** İsim ve yapı, yorumdan önce gelir.
2. **Basit olan, akıllı olandan iyidir.** Tek satıra sığdırmak için okunabilirlik feda edilmez.
3. **Küçük birimler.** Küçük metot, küçük sınıf, küçük PR.
4. **Tutarlılık, kişisel tercihten üstündür.**
5. **Otomatikleşebilen kural insana bırakılmaz.** Tartışma `.editorconfig` ve analyzer'a taşınır.
6. **Dokunduğun yeri bıraktığından temiz bırak.**

## 3. İsimlendirme

| ID | Seviye | Kural | Örnek |
| --- | --- | --- | --- |
| N-01 | ZORUNLU | Tip, metot, property: `PascalCase`. Parametre ve local: `camelCase`. Private alan: `_camelCase`. Interface: `I` öneki | `OrderService`, `_logger`, `IMailer` |
| N-02 | ZORUNLU | Kısaltma ve tek harfli isim yok (döngü sayacı `i` hariç) | `items`, değil `l` |
| N-03 | ZORUNLU | Belirsiz sınıf adları yasak: `Manager`, `Helper`, `Utils`, `Common`, `Misc` | `OrderPriceCalculator` |
| N-04 | ZORUNLU | Task dönen metotlar `Async` ile biter | `GetOrderAsync` |
| N-05 | ÖNERİLİR | `bool` üyeler `Is`, `Has`, `Can`, `Should` ile başlar | `IsActive`, `HasDiscount` |
| N-06 | ÖNERİLİR | Koleksiyon isimleri çoğul | `orders`, `OrderItems` |
| N-07 | ZORUNLU | CQRS tipleri: `CreateOrderCommand`, `GetOrderByIdQuery`, `...Handler`, `...Validator`, `...Response`; event'ler `OrderCreatedDomainEvent` / `OrderCreatedIntegrationEvent` |  |
| N-08 | ZORUNLU | Kod içindeki tüm isimler tek dilde (İngilizce). Türkçe-İngilizce karışımı yok | `GetOrderList`, değil `GetSiparisList` |
| N-09 | ÖNERİLİR | Domain terimleri iş diliyle (Ubiquitous Language) birebir aynı olmalı |  |
| N-10 | ÖNERİLİR | Test adı: `Metot_Senaryo_BeklenenSonuc` | `Pay_OrderNotConfirmed_ReturnsFailure` |

## 4. Biçimlendirme (Dikey Yazım)

| ID | Seviye | Kural |
| --- | --- | --- |
| F-01 | ZORUNLU | File-scoped namespace (`namespace X;`) |
| F-02 | ZORUNLU | Satır uzunluğu en fazla 100 karakter |
| F-03 | ZORUNLU | Tek satırlık `if/for/foreach` bile olsa süslü parantez kullan |
| F-04 | ZORUNLU | **Parametre ve argümanlar:** 3 veya daha fazlaysa ya da satır 100 karakteri aşıyorsa her biri ayrı satırda. Aynı kural constructor, primary constructor ve record için de geçerli |
| F-05 | ZORUNLU | **Property'ler:** her biri ayrı satırda. Mantıksal gruplar arasında boş satır bırak |
| F-06 | ZORUNLU | Object ve collection initializer 2 veya daha fazla elemansa alt alta |
| F-07 | ZORUNLU | Fluent zincirde 3 veya daha fazla çağrı varsa her çağrı yeni satırda, satır `.` ile başlar |
| F-08 | ÖNERİLİR | Uzun koşullarda operatör (`&&`, `\|\|`) satır başında |
| F-09 | ÖNERİLİR | Üye sırası: sabitler, alanlar, constructor, property'ler, public metotlar, private metotlar |
| F-10 | ZORUNLU | `System` using'leri önce, kullanılmayan using yok, `global using` yalnızca `GlobalUsings.cs` içinde |
| F-11 | ZORUNLU | Üyeler arasında tek boş satır, art arda iki boş satır yok |

```csharp
// F-04 + F-06: tanım ve initializer alt alta
public async Task<Result<Guid>> CreateOrderAsync(
    Guid customerId,
    IReadOnlyList<OrderItemDto> items,
    string shippingAddress,
    CancellationToken ct)
{
    var order = new Order
    {
        CustomerId = customerId,
        ShippingAddress = shippingAddress,
        Status = OrderStatus.New
    };

    // F-07: zincir
    services
        .AddOptions<PaymentOptions>()
        .BindConfiguration(PaymentOptions.SectionName)
        .ValidateOnStart();

    // F-08: koşul
    if (user.IsActive
        && user.EmailConfirmed
        && !user.IsLocked)
    {
        // ...
    }
}
```

```csharp
// F-05: property'ler
public sealed class Customer
{
    public Guid Id { get; init; }

    public required string Name { get; init; }

    public required string Email { get; init; }

    public bool IsActive { get; private set; }
}
```

## 5. Metot ve Sınıf Tasarımı

| Metrik | Hedef | Üst sınır |
| --- | --- | --- |
| Metot uzunluğu | 20 satır | 40 satır |
| Parametre sayısı | 3 | 4 üstü bir nesneye toplanır |
| İç içe seviye | 2 | 3 |
| Cognitive complexity | 10 | 15 |
| Sınıf uzunluğu | 200 satır | 400 satır |
| Constructor bağımlılığı | 5 | 7 (aşılırsa sınıf bölünür) |
| Dosya başına tip | 1 | 1 |

- **M-01 (ZORUNLU)** Guard clause ve erken çıkış kullan; iç içe `if` piramidi kurma.
- **M-02 (ZORUNLU)** Boolean flag parametre yok. Ayrı metot veya enum kullan.
- **M-03 (ÖNERİLİR)** Bir metot tek soyutlama seviyesinde kalır; hikâye gibi okunur (doğrula, oluştur, kaydet, bildir).
- **M-04 (ÖNERİLİR)** Komut-sorgu ayrımı: ya durum değiştirir ya değer döner.
- **M-05 (ZORUNLU)** `out` ve `ref` yerine `Result<T>` veya record döndür.
- **M-06 (ZORUNLU)** Sınıflar varsayılan olarak `sealed`.
- **M-07 (ÖNERİLİR)** İş kuralı servis içine değil, ait olduğu entity veya value object içine yazılır (anemic model'den kaçın).
- **M-08 (ZORUNLU)** `Nullable` her projede açık. Koleksiyon dönen metot `null` değil boş koleksiyon döner.

## 6. İfade ve Modern C# Kuralları

- **E-01** `var` yalnızca tip sağ taraftan okunuyorsa kullanılır (`var order = new Order()`). Aksi halde tipi yaz.
- **E-02** `== null` yerine `is null` / `is not null`.
- **E-03** 2'den fazla `else if` zinciri yerine `switch` expression veya pattern matching.
- **E-04** İç içe ternary yasak.
- **E-05** Magic number ve magic string yasak; `const`, `enum` veya Options kullan.
- **E-06** `DateTime.Now` / `UtcNow` doğrudan kullanılmaz, `TimeProvider` enjekte edilir.
- **E-07** LINQ zinciri en fazla 4-5 operatör. Karmaşık lambda isimli bir metoda veya domain metoduna taşınır. `Count() > 0` yerine `Any()`.
- **E-08** Log mesajlarında interpolation değil message template: `Log("Ödeme alındı {OrderId}", id)`.
- **E-09** DTO ve request/response için `record`, değişmez yapılar için `init`/`required`, koleksiyonlar için `[]` collection expression.
- **E-10** Public API'de dönüş tipi `IReadOnlyList<T>` / `IReadOnlyCollection<T>`.

## 7. Async ve Hata Yönetimi

- **A-01 (ZORUNLU)** `async void` yok (event handler hariç), `.Result` ve `.Wait()` yok.
- **A-02 (ZORUNLU)** I/O yapan her metot `CancellationToken` alır ve aşağıya geçirir.
- **A-03 (ZORUNLU)** Boş `catch` yok. Ya logla ya yeniden fırlat (`throw;`, asla `throw ex;`).
- **A-04 (ZORUNLU)** Spesifik exception yakala; `catch (Exception)` yalnızca global handler'da.
- **A-05 (ÖNERİLİR)** Beklenen iş kuralı hataları exception ile değil `Result` ve `Error` tipleriyle taşınır.
- **A-06 (ÖNERİLİR)** Exception akış kontrolü için kullanılmaz.

## 8. Yorum ve Dokümantasyon

- **Y-01** Yorum "ne"yi değil "neden"i anlatır. Kodu tekrar eden yorum silinir.
- **Y-02** Yorum satırına alınmış (ölü) kod commit edilmez.
- **Y-03** `TODO` biçimi: `// TODO(#123): açıklama`. Issue numarasız TODO yasak.
- **Y-04** Modüllerin `Contracts` katmanındaki public tipler XML doc ile belgelenir.
- **Y-05** Mimari kararlar kodda değil ADR dosyalarında tutulur.

## 9. Dosya ve Klasör Organizasyonu

- **D-01** Dosya adı, içindeki tipin adıyla aynıdır; bir dosyada bir tip bulunur.
- **D-02** Use-case (feature) bazlı klasörleme: bir komutun command, handler, validator ve response dosyaları yan yana durur.
- **D-03** EF konfigürasyonu entity başına ayrı `IEntityTypeConfiguration<T>` dosyasındadır.
- **D-04** `Common`, `Helpers`, `Misc` gibi çöp klasörler açılmaz. Ortak kod gerçekten ortaksa `SharedKernel`, değilse ilgili modüle aittir.
- **D-05** Katman ve modül bağımlılık kuralları mimari testlerle (NetArchTest / ArchUnitNET) denetlenir.

```
Application/
 └─ Orders/
     └─ CreateOrder/
         ├─ CreateOrderCommand.cs
         ├─ CreateOrderCommandHandler.cs
         ├─ CreateOrderCommandValidator.cs
         └─ CreateOrderResponse.cs
```

## 10. Test Okunabilirliği

- **T-01** Arrange / Act / Assert blokları boş satırla ayrılır.
- **T-02** Bir testte tek davranış doğrulanır; testin içinde `if`, `for` gibi mantık olmaz.
- **T-03** Test verisi builder veya object mother ile kurulur; 15 satırlık elle kurulum yasak.
- **T-04** Assertion için tek bir kütüphane (ör. FluentAssertions veya Shouldly) standardı seçilir.

## 11. Otomasyon ve Araçlar

### 11.1 `.editorconfig` (çekirdek)

```ini
root = true

[*.cs]
indent_style = space
indent_size = 4
end_of_line = lf
charset = utf-8
insert_final_newline = true
max_line_length = 100

# Stil
csharp_style_namespace_declarations = file_scoped:warning
csharp_prefer_braces = true:warning
csharp_style_prefer_switch_expression = true:suggestion
csharp_style_prefer_pattern_matching = true:suggestion
csharp_style_prefer_primary_constructors = true:suggestion
dotnet_style_prefer_collection_expression = true:suggestion
dotnet_sort_system_directives_first = true
csharp_style_var_elsewhere = false:suggestion

# İsimlendirme: private alan _camelCase
dotnet_naming_rule.private_fields_underscore.symbols = private_fields
dotnet_naming_rule.private_fields_underscore.style = underscore_camel
dotnet_naming_rule.private_fields_underscore.severity = warning
dotnet_naming_symbols.private_fields.applicable_kinds = field
dotnet_naming_symbols.private_fields.applicable_accessibilities = private
dotnet_naming_style.underscore_camel.required_prefix = _
dotnet_naming_style.underscore_camel.capitalization = camel_case

# İsimlendirme: interface I öneki
dotnet_naming_rule.interfaces_prefix_i.symbols = interfaces
dotnet_naming_rule.interfaces_prefix_i.style = prefix_i
dotnet_naming_rule.interfaces_prefix_i.severity = warning
dotnet_naming_symbols.interfaces.applicable_kinds = interface
dotnet_naming_style.prefix_i.required_prefix = I
dotnet_naming_style.prefix_i.capitalization = pascal_case
```

### 11.2 `Directory.Build.props`

```xml
<Project>
  <PropertyGroup>
    <TargetFramework>net10.0</TargetFramework>
    <LangVersion>latest</LangVersion>
    <Nullable>enable</Nullable>
    <ImplicitUsings>enable</ImplicitUsings>
    <TreatWarningsAsErrors>true</TreatWarningsAsErrors>
    <EnforceCodeStyleInBuild>true</EnforceCodeStyleInBuild>
    <AnalysisLevel>latest-recommended</AnalysisLevel>
  </PropertyGroup>

  <ItemGroup>
    <PackageReference Include="SonarAnalyzer.CSharp" PrivateAssets="all" />
    <PackageReference Include="Roslynator.Analyzers" PrivateAssets="all" />
    <PackageReference Include="Meziantou.Analyzer" PrivateAssets="all" />
  </ItemGroup>
</Project>
```

### 11.3 Formatter ve CI

- **Formatter:** Dikey yazım kurallarını (F-04, F-06, F-07) her IDE'de aynı uygulamak için **CSharpier** (`printWidth: 100`) önerilir. Yalnızca Rider kullanılıyorsa `resharper_wrap_*` ayarlarıyla `chop_always` da yeterlidir.
- **Pre-commit:** `dotnet csharpier format .` otomatik çalışır.
- **CI adımları:** `dotnet csharpier check .`, `dotnet format style --verify-no-changes`, `dotnet build -warnaserror`, `dotnet test`.
- **Mimari kurallar:** Mimari testler CI'da zorunlu geçer.

## 12. PR İnceleme Kontrol Listesi

- [ ] İsimler niyeti anlatıyor mu? Kısaltma veya belirsiz sınıf adı var mı?
- [ ] Metot 20-40 satırı, parametre sayısı 3'ü aşıyor mu?
- [ ] İç içe seviye 2'yi geçiyor mu? Guard clause kullanılabilir mi?
- [ ] Magic number veya magic string kaldı mı?
- [ ] `CancellationToken` aşağı geçirildi mi? `.Result` / `async void` var mı?
- [ ] Hata yutulan veya `throw ex;` yazılan yer var mı?
- [ ] Yorumlar "neden"i mi anlatıyor? Ölü kod veya issue'suz TODO var mı?
- [ ] İş kuralı doğru katmanda mı (domain), yoksa handler/controller içinde mi?
- [ ] Yeni kod için test var mı ve okunabilir mi?
- [ ] Formatter ve analyzer uyarısı sıfır mı?

## 13. Mevcut Koda Kademeli Uygulama Planı

Tüm kod tabanını tek seferde düzeltmek riskli ve incelenemez bir PR üretir. Önerilen sıra:

1. **Araçları ekle, kodu değiştirme.** `.editorconfig`, `Directory.Build.props` ve analyzer'lar önce `suggestion` seviyesinde devreye girer. Böylece build kırılmaz.
2. **Tek seferlik format commit'i.** Sadece biçimlendirme içeren, mantık değişikliği içermeyen ayrı bir PR/commit (`style: apply csharpier formatting`) atılır. Commit hash'i `.git-blame-ignore-revs` dosyasına eklenip `git config blame.ignoreRevsFile .git-blame-ignore-revs` ile blame geçmişi korunur.
3. **Seviyeyi kademeli yükselt.** Kural kural `suggestion` → `warning` → hata yapılır. Her adımda ihlal sayısı önce sıfırlanır, sonra seviye artırılır.
4. **Dokundukça düzelt.** Bir dosyada değişiklik yapan, o dosyadaki ihlalleri de düzeltir (ayrı `refactor:` commit'iyle).
5. **Öncelikli borçlar.** En uzun metotlar, en büyük sınıflar ve 7'den fazla bağımlılığı olan constructor'lar listelenir; modül modül, kendi issue'ları ile ele alınır.
6. **Yeni kod için sıfır tolerans.** CI'da yeni kodda uyarı kabul edilmez; eski kod için baseline tutulur.

## 14. Ek: CLAUDE.md İçin Kısa Kural Bloğu

Claude Code veya benzeri ajanların bu standartlara uyması için `CLAUDE.md` içine eklenebilecek özet:

```markdown
## C# Kod Okunabilirliği
- Tüm isimler İngilizce; kısaltma ve Manager/Helper/Utils/Common sınıf adı yok.
- File-scoped namespace, satır en fazla 100 karakter, her if/for için süslü parantez.
- 3+ parametre, initializer ve 3+ çağrılı fluent zincir alt alta yazılır; property'ler ayrı satırda.
- Metot en fazla ~20 satır, iç içe en fazla 2 seviye; guard clause kullan.
- Boolean flag parametre yok; magic number/string yok; DateTime.Now yerine TimeProvider.
- Async metotlar Async ile biter, CancellationToken alır; async void, .Result, .Wait() yok.
- Beklenen iş hataları Result ile döner; boş catch ve `throw ex;` yok.
- Sınıflar varsayılan sealed; DTO'lar record; Nullable açık.
- Yorum "neden"i anlatır; ölü kod ve issue'suz TODO yok.
- Değişiklik sonrası: `dotnet csharpier format .` ve `dotnet build -warnaserror` çalıştır.
```
