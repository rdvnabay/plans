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

Do **not** run this command directly against the existing `PersonalHubDb`. A read-only schema inspection found 17 application tables, matching columns, four foreign keys, and the expected indexes, but no `__EFMigrationsHistory` table. Applying `InitialSchema` directly would try to create tables that already exist. No application data was read and no database changes were made during inspection. Before baseline adoption, take and verify a restorable backup, then use a reviewed procedure to record the existing schema as migrated. For a new empty database, the command above remains the normal setup path.

Production schema changes must be applied by a reviewed, explicit migration/deployment step. The application no longer creates or migrates the schema during startup.
