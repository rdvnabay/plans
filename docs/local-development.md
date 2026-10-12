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

## Frontend origin

Development allows the Vite origins `http://localhost:3000`, `http://localhost:5173`, and `http://localhost:4173`. For another local port, add it to `Cors:AllowedOrigins` in an untracked local configuration override or set `Cors__AllowedOrigins__0` / `Cors__AllowedOrigins__1` as environment variables. Production must set an explicit origin allowlist.

## Health endpoints

- `GET /health/live` indicates that the API process is running.
- `GET /health/ready` checks SQL Server connectivity and returns an unhealthy status when the database cannot be reached.

## Authentication and existing local data

- Register and sign in in the web app. The API exposes ASP.NET Core Identity's first-party bearer-token endpoints under `/api/v1/auth`; access and refresh tokens are held in the browser session storage.
- In `Development` and `Testing` only, the sign-in screen also offers **Misafir olarak devam et**. Guest requests use the shared legacy `demo_user` identity, so guest sessions share and can modify the same demo data. The browser session flag is cleared on sign-out. Guest authentication is rejected in every other environment; it is intended only for local testing, not private per-user storage.
- New account passwords require at least six characters. Character composition requirements (uppercase, lowercase, digit, or symbol) are disabled for now.
- Account time zone is stored as an IANA ID (default `Europe/Istanbul`) and can be changed in Settings. The current local `PersonalHubDb` has `AddUserTimeZonePreference` applied. Older databases must apply the migration with the reviewed backup procedure; the application does not change schemas at startup.
- The API migration fallback policy requires an authenticated principal for controller endpoints. Personal data ownership comes from the token's user ID claim; callers cannot select another `userId` in the query string.
- The existing `demo_user` data remains unchanged after migration and is not visible to a newly registered account until explicitly transferred. After registering the intended owner account, back up the database and review [`TransferLegacyDemoData.sql`](../apps/api/PersonalHub.Infrastructure/Data/Migrations/TransferLegacyDemoData.sql). Replace its email placeholder and run only if those legacy records belong to that account.
- Shared curriculum and Tech roadmap mutation endpoints require the `Administrator` role. To grant it after registration, take a backup, review [`GrantPersonalHubAdministrator.sql`](../apps/api/PersonalHub.Infrastructure/Data/Migrations/GrantPersonalHubAdministrator.sql), replace the email placeholder, and run it once.
- The existing local DB has the baseline, Identity, and `AddUserTimeZonePreference` migrations applied. `AddExamPreparationPreferences` and `AddPrayerTrackingDays` are additive migrations and are not yet applied to that database. Before applying them to the existing database, take and verify a `COPY_ONLY`/`CHECKSUM` backup using the reviewed procedure; then apply pending migrations with the command below. A clean database can use the same command. Production must configure persistent ASP.NET Core Data Protection keys, HTTPS, explicit CORS origins, and account recovery/email verification before public use.
- The budget module adds the additive `AddBudgetEntries` migration. On an existing database, follow the verified backup procedure before applying pending migrations, then restart the API so the new `/api/v1/budget/entries` endpoints are loaded. Personal and household records are scoped to the signed-in account; household member names are labels, not separate account sharing.

## Database migrations

Install the EF command-line tool at the solution's EF Core version once:

```powershell
dotnet tool install --global dotnet-ef --version 10.0.12
```

An empty local database can be created from the current model with:

```powershell
dotnet ef database update --project apps/api/PersonalHub.Infrastructure/PersonalHub.Infrastructure.csproj --startup-project apps/api/PersonalHub.Api/PersonalHub.Api.csproj --configuration Release
```

`PersonalHubDbContextFactory` reads Development settings, User Secrets, and environment variables without starting the web host. Development curriculum seeding runs after the schema exists.

Do **not** run this command directly against the existing `PersonalHubDb`. A read-only schema inspection found 17 application tables, matching columns, four foreign keys, and the expected indexes, but no `__EFMigrationsHistory` table. Applying `InitialSchema` directly would try to create tables that already exist. No application data was read and no database changes were made during inspection.

The existing `PersonalHubDb` has `InitialSchema`, `AddIdentityUsers`, and `AddUserTimeZonePreference` recorded. The EF migration command applies pending migrations on an existing adopted database and creates all tables in a new empty database. **Do not rerun** [`BaselineExistingPersonalHubDb.sql`](../apps/api/PersonalHub.Infrastructure/Data/Migrations/BaselineExistingPersonalHubDb.sql); it is retained as an auditable one-time adoption script and refuses to run when migration history exists.

Production schema changes must be applied by a reviewed, explicit migration/deployment step. The application no longer creates or migrates the schema during startup.
