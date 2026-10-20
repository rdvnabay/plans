# NuGet license gate

CI runs `nuget-license` (local dotnet tool, see `apps/api/dotnet-tools.json`) over every direct and transitive
package of `apps/api/PersonalHub.slnx` and fails on a license outside `allowed-licenses.json`.

- `allowed-licenses.json`: SPDX identifiers that may be used without review.
- `licenseurl-mappings.json`: packages that only publish a license URL, mapped to the license behind it.
- `reviewed-packages.json`: packages under non-SPDX license terms that were reviewed, pinned to an exact
  version. Upgrading such a package fails the gate until the new version is reviewed again.

## Reviewed exceptions

| Package | Version | Terms | Pulled in by |
|---|---|---|---|
| Microsoft.Data.SqlClient.SNI.runtime | 6.0.2 | Microsoft Software License Terms (free, redistributable native SNI library) | Microsoft.Data.SqlClient (EF Core SQL Server) |
| Microsoft.Identity.Client.NativeInterop | 0.20.6 | Microsoft Software License Terms (MSAL broker interop) | Azure.Identity via Microsoft.Data.SqlClient |

Whether these terms are acceptable is a legal/business decision; the gate only makes the exception explicit.

Run locally from `apps/api` (the tool manifest and `global.json` live there):

```bash
dotnet tool restore
dotnet nuget-license -i PersonalHub.slnx -t -a ../../.github/licenses/allowed-licenses.json -mapping ../../.github/licenses/licenseurl-mappings.json -override ../../.github/licenses/reviewed-packages.json -err
```
