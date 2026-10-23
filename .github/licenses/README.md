# NuGet lisans incelemesi

Yeni veya güncellenen API paketlerinin doğrudan ve transitif bağımlılık lisanslarını yerel olarak inceleyin. İzinli liste dışındaki lisansları kullanmadan önce gözden geçirin.

- `allowed-licenses.json`: İncelemesiz kullanılabilen SPDX lisansları.
- `licenseurl-mappings.json`: Yalnız lisans URL’i yayımlayan paketlerin lisans eşlemesi.
- `reviewed-packages.json`: Sabit sürümde incelenmiş, SPDX dışı lisans koşulları. Bu paketlerin sürümü değiştiğinde yeni sürüm tekrar incelenir.

## İncelenmiş istisnalar

| Paket | Sürüm | Koşullar | Bağımlı olduğu paket |
|---|---|---|---|
| Microsoft.Data.SqlClient.SNI.runtime | 6.0.2 | Microsoft Software License Terms (free, redistributable native SNI library) | Microsoft.Data.SqlClient (EF Core SQL Server) |
| Microsoft.Identity.Client.NativeInterop | 0.20.6 | Microsoft Software License Terms (MSAL broker interop) | Azure.Identity via Microsoft.Data.SqlClient |

Bu koşulların kabul edilebilirliği hukuki ve ticari bir karardır; liste yalnızca inceleme kararını açıkça kaydeder.

Aracı yerel olarak `apps/api` içinden çalıştırın (araç manifesti ve `global.json` burada bulunur):

```bash
dotnet tool restore
dotnet nuget-license -i PersonalHub.slnx -t -a ../../.github/licenses/allowed-licenses.json -mapping ../../.github/licenses/licenseurl-mappings.json -override ../../.github/licenses/reviewed-packages.json -err
```
