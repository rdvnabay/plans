# Local development setup

The API uses SQL Server. Keep connection strings and credentials outside tracked settings files.

## API connection string

Start the SQL Server development container and copy the environment template first:

```powershell
Copy-Item .env.example .env
docker compose up -d sqlserver
```

From the repository root, set a developer-local connection string with .NET User Secrets:

```powershell
dotnet user-secrets set --project apps/api/PersonalHub.Api/PersonalHub.Api.csproj "ConnectionStrings:DefaultConnection" "Server=localhost;Database=PersonalHubDb;Trusted_Connection=True;TrustServerCertificate=True;"
```

For the Compose SQL Server, store a connection string using SQL authentication in User Secrets, substituting the actual password from the untracked `.env` file:

```powershell
dotnet user-secrets set --project apps/api/PersonalHub.Api/PersonalHub.Api.csproj "ConnectionStrings:DefaultConnection" "Server=localhost,1433;Database=PersonalHubDb;User Id=sa;Password=<MSSQL_SA_PASSWORD>;Encrypt=True;TrustServerCertificate=True;"
```

Replace `<MSSQL_SA_PASSWORD>` locally before running the command. For an existing local SQL Server using Windows authentication, use the trusted connection string shown above instead. In deployment, provide `ConnectionStrings__DefaultConnection` through the environment or the platform's secret store. The API fails fast when the required connection string is missing. Redis is currently only an optional local service and is not configured as an API dependency.

## Browser origins (CORS)

The product's only client is the native mobile app, which does not use CORS, so no browser origin is allowed by default in any environment. To call the API from a browser during local work (for example Expo web on `http://localhost:8081`), add the origin to `Cors:AllowedOrigins` in an untracked local configuration override or set `Cors__AllowedOrigins__0` as an environment variable. A deployment that serves browsers must set an explicit origin allowlist.

## Health endpoints

- `GET /health/live` indicates that the API process is running.
- `GET /health/ready` checks SQL Server connectivity and returns an unhealthy status when the database cannot be reached.

## Authentication and existing local data

- Register and sign in in the mobile app. The API exposes bearer-token endpoints under `/api/v1/auth`; the mobile app keeps access and refresh tokens in SecureStore (see `docs/security/auth.md`).
- In `Development` only, the sign-in screen also offers **Misafir olarak devam et**. Guest requests use the shared legacy `demo_user` identity, so guest sessions share and can modify the same demo data. Guest authentication is unavailable outside Development; it is intended only for local use, not private per-user storage.
- New account passwords require at least 12 characters, including uppercase, lowercase, digit, and symbol characters. Account lockout starts after five failed attempts and lasts 15 minutes.
- Account time zone is stored as an IANA ID (default `Europe/Istanbul`) and can be changed in Settings. In `Development`, API startup applies pending EF migrations when SQL Server is reachable, then seeds curriculum data. For an existing database, take and verify a backup before starting the API with pending migrations.
- The API migration fallback policy requires an authenticated principal for controller endpoints. Personal data ownership comes from the token's user ID claim; callers cannot select another `userId` in the query string.
- The existing `demo_user` data remains unchanged after migration and is not visible to a newly registered account until explicitly transferred. After registering the intended owner account, back up the database and review [`TransferLegacyDemoData.sql`](../apps/api/PersonalHub.Infrastructure/Data/Migrations/TransferLegacyDemoData.sql). Replace its email placeholder and run only if those legacy records belong to that account.
- Shared curriculum and Tech roadmap mutation endpoints require the `Administrator` role. To grant it after registration, take a backup, review [`GrantPersonalHubAdministrator.sql`](../apps/api/PersonalHub.Infrastructure/Data/Migrations/GrantPersonalHubAdministrator.sql), replace the email placeholder, and run it once.
- The last recorded local DB inspection had the baseline, Identity, and `AddUserTimeZonePreference` migrations applied, with `AddExamPreparationPreferences` and `AddPrayerTrackingDays` pending. Later migrations have since been added, so check actual status with `dotnet ef migrations list` when SQL Server is reachable. This environment could not reach the database on 13 October 2026, so the current applied migration is unknown. Before updating an existing database, take and verify a `COPY_ONLY`/`CHECKSUM` backup using the reviewed procedure. Production must configure persistent ASP.NET Core Data Protection keys, HTTPS, explicit CORS origins, and account recovery/email verification before public use.
- The budget module adds the additive `AddBudgetEntries` migration. On an existing database, follow the verified backup procedure before applying pending migrations, then restart the API so the new `/api/v1/budget/entries` endpoints are loaded. Personal and household records are scoped to the signed-in account; household member names are labels, not separate account sharing.

## Database migrations

The EF command-line tool is pinned as a local tool in `apps/api/dotnet-tools.json` (same version as the EF Core packages). `dotnet` finds the tool manifest and `global.json` from the current directory, so run these commands from `apps/api`. Restore the tool once:

```powershell
cd apps/api
dotnet tool restore
```

An empty local database can be created from the current model with:

```powershell
dotnet ef database update --project PersonalHub.Infrastructure/PersonalHub.Infrastructure.csproj --startup-project PersonalHub.Api/PersonalHub.Api.csproj --configuration Release
```

`PersonalHubDbContextFactory` reads Development settings, User Secrets, and environment variables without starting the web host. Development curriculum seeding runs after the schema exists.

Do **not** run this command directly against the existing `PersonalHubDb`. A read-only schema inspection found 17 application tables, matching columns, four foreign keys, and the expected indexes, but no `__EFMigrationsHistory` table. Applying `InitialSchema` directly would try to create tables that already exist. No application data was read and no database changes were made during inspection.

The existing `PersonalHubDb` has `InitialSchema`, `AddIdentityUsers`, and `AddUserTimeZonePreference` recorded. The EF migration command applies pending migrations on an existing adopted database and creates all tables in a new empty database. **Do not rerun** [`BaselineExistingPersonalHubDb.sql`](../apps/api/PersonalHub.Infrastructure/Data/Migrations/BaselineExistingPersonalHubDb.sql); it is retained as an auditable one-time adoption script and refuses to run when migration history exists.

Development startup applies pending migrations only when SQL Server is reachable. Production schema changes must be applied by a reviewed, explicit migration/deployment step; production startup does not apply migrations.

## API request protections

- Development guest authentication is registered only when `ASPNETCORE_ENVIRONMENT=Development`.
- The API accepts request bodies up to 10 MiB and applies a 30-second request timeout. Long-running endpoints should receive a dedicated policy before the default is raised.
- Production enables HTTPS redirection and HSTS. Configure TLS at the deployment edge and provide an explicit `Cors:AllowedOrigins` allowlist.
- Behind a TLS-terminating reverse proxy, list it in `ReverseProxy:KnownProxies` (IP addresses) or `ReverseProxy:KnownNetworks` (CIDR, e.g. `10.0.0.0/8`), for example via `ReverseProxy__KnownNetworks__0`. Only listed proxies may set `X-Forwarded-For`/`X-Forwarded-Proto`; with both empty only loopback is trusted. Without this, HSTS/HTTPS redirection see plain HTTP and the per-IP auth rate limits put every client in the proxy's bucket.
- Error responses use Problem Details with a trace ID; internal exception messages and stack traces are not returned to clients.
