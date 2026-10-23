# Bağımlılık standardı

_NuGet (`apps/api`) ve npm (`apps/mobile`, `packages/*`, kök araçlar) · Yeni paket, güncelleme ve lisans_

## 1. Yeni paket eklemeden önce

1. **İhtiyaç.** Çerçevenin yerleşik çözümü yeterli değil mi? .NET'te `TimeProvider`, `HybridCache`, RateLimiter, Resilience, `Microsoft.AspNetCore.OpenApi`, `System.Text.Json`; Expo'da SDK modülleri. Küçük bir işlev için büyük paket eklenmez.
2. **Lisans.** İzinli lisans listesindedir (`.github/licenses/allowed-licenses.json`); ticari, çift lisanslı, AGPL ya da ücret veya "maintenance fee" modeli olan paket yok.
3. **Bakım.** Son sürüm 12 aydan yeni, bakım aktif, bilinen zafiyet yok.
4. **Etki.** Boyut ve transitif bağımlılık sayısı; mobilde New Architecture uyumu ve development build gerektirip gerektirmediği.
5. **Karar.** Gerekçe (neden, alternatifler, lisans, bakım) PR açıklamasına yazılır. Yeni bağımlılık açık onay ister.

## 2. Yasaklı ve dikkat gerektiren paketler

Lisans durumu sık değişir; tablo 18 Ekim 2026 itibarıyladır ve her paket ayrıca §1 ile doğrulanır. Gelir eşiğine bağlı ücretin doğup doğmadığı hukuki ve ticari bir karardır; ajan yalnız raporlar.

| Paket | Durum | Ücretsiz alternatif |
|---|---|---|
| MediatR | Ticari lisans | Doğrudan handler DI (bu repo), `Mediator` (source generator, MIT) |
| AutoMapper | Ticari lisans | Elle mapping (bu repo), Mapperly |
| MassTransit v9+ | Ticari | Wolverine, Rebus, broker istemcisi + Outbox |
| FluentAssertions v8+ | Ticari kullanımda ücretli | xUnit `Assert`, Shouldly, AwesomeAssertions |
| Polly | Maintenance fee modeli duyuruldu | `Microsoft.Extensions.Resilience` |
| Verify | Maintenance fee | Elle golden-file karşılaştırması |
| Duende IdentityServer | Gelir eşiği üstünde ticari | ASP.NET Core Identity + JWT (bu repo), OpenIddict |
| EPPlus 5+, iText, Aspose.\*, IronPDF/IronXL, Syncfusion, Telerik, DevExpress, Hangfire Pro, ImageSharp, QuestPDF | Ticari veya çift lisans | ClosedXML, MiniExcel, PDFsharp, SkiaSharp, Hangfire çekirdek, Quartz.NET, `BackgroundService` |

## 3. .NET (PKG)

| ID | Önem | Kural |
|---|---|---|
| PKG-01 | K | Yeni doğrudan ve transitif paketlerin lisansı ekleme öncesi `dotnet nuget-license` ve izinli listeyle incelenir; incelenmiş istisnalar `.github/licenses/` altındadır. |
| PKG-02 | Y | Central Package Management: sürümler yalnız `apps/api/Directory.Packages.props`'ta; csproj'da sürüm yok. |
| PKG-03 | Y | `packages.lock.json` commit edilir; yerel restore’da `dotnet restore --locked-mode` kullanılır. |
| PKG-04 | K | `NuGetAudit` açık ve `all`; NU1901–NU1904 hata sayılır. |
| PKG-05 | O | `nuget.config` ile package source mapping (#112). |
| PKG-06 | O | Kullanılmayan paket kaldırılır; Newtonsoft.Json yerine `System.Text.Json`. |
| PKG-07 | Y | Katman başına paket kısıtı: Domain yalnız BCL'e bağlıdır; Application'da EF Core ve ASP.NET Core yoktur. |
| PKG-08 | Y | GitHub Actions kapalıdır; NuGet zafiyet denetimi restore sırasında işler, kullanımdan kalkma ve lisans denetimleri otomatik çalışmaz. |
| PKG-09 | O | Yeni paket §1'deki ölçütlerden geçer. |
| PKG-10 | Y | Ücretsiz son sürümü pin'lemek geçici çözümdür; çıkış planı issue olarak açılır. |

## 4. JavaScript (JS)

| ID | Önem | Kural |
|---|---|---|
| JS-01 | Y | `pnpm install` yalnız repo kökünden çalıştırılır; pnpm sürümü kök `package.json`'daki `devEngines.packageManager`'da, Node sürümü `.nvmrc`'de sabittir. Workspace dışı (`--ignore-workspace`) veya başka ortamdan (WSL) kurulum yapılmaz ([ADR 0005](../adr/0005-monorepo-layout.md)). Mobil paket ekleme JS-02'ye göre yapılır. |
| JS-02 | Y | Mobil bağımlılığı `apps/mobile` içinde `npx expo install <paket>` ile eklenir; SDK ile uyumlu sürüm seçilir. |
| JS-03 | Y | Kök `devDependencies` yalnız repo araçlarıdır (turbo, prettier, husky, lint-staged, commitlint, typescript). |
| JS-04 | O | İç paketler `workspace:*` ile bağlanır. |
| JS-05 | Y | Kurulumda `pnpm install --frozen-lockfile` kullanılır; `pnpm-lock.yaml` bağımlılık commit’iyle birlikte gider. |
| JS-06 | Y | Kurulum script'i çalıştıran bağımlılık `pnpm-workspace.yaml`'daki `allowBuilds` ile açıkça onaylanır ya da engellenir. |
| JS-07 | Y | Üretim bağımlılıkları otomatik denetlenmez; güncelleme öncesi manuel `pnpm audit --prod` çalıştırılır. Kritik, yüksek ve orta bulgular Expo SDK yükseltmesinde gözden geçirilir. |

## 5. Güncelleme

- Dependabot NuGet güncellemeleri için haftalık ve gruplu PR açar; mesaj öneki `build(deps)`. GitHub Actions iş akışları kaldırılmıştır.
- Expo ve React Native paketleri Dependabot'a bırakılmaz; SDK yükseltmesiyle `npx expo install --fix` ve `npx expo-doctor` ile güncellenir. SDK yükseltmesi ayrı PR'dır.
- Güvenlik güncellemesi önceliklidir; commit body'sinde CVE yazılır.
- Bağımlılık commit'i `build(deps)`'tir; kod uyarlaması gerekiyorsa aynı commit'te. Ücretli paketten davranışsız geçiş `refactor`'dır ([git.md](git.md) INT-03).
