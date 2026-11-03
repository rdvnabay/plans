# PersonalHub

PersonalHub is a modular personal productivity app designed mobile-first: the Expo mobile app is the only client. This repository contains the Expo mobile app, an ASP.NET Core API, and a SQL Server database.

## Start the API and database with Docker

Docker Compose is the quickest way to run the API and database the mobile app talks to. It works on Windows with Docker Desktop in Linux container mode, macOS, and Linux. Allow Docker Desktop at least 4 GB of memory for the SQL Server container.

Requirements:

- Git
- Docker Desktop (or Docker Engine with the Compose plugin)

Clone the repository and create the local environment file:

```bash
git clone <repository-url>
cd <repository-directory>
cp .env.example .env
```

In PowerShell, use `Copy-Item .env.example .env` instead of `cp` if needed. The example password is for this local development database only; change it in `.env` if the machine is shared.

Build and start the services:

```bash
docker compose up --build
```

On the first run, Docker downloads the images and builds the API. Compose waits for SQL Server to become healthy, then starts the API. In Development mode, the API applies the Entity Framework migrations and seeds the exam curriculum when it connects to the database.

The API is at [http://localhost:5000](http://localhost:5000), and its readiness check is [http://localhost:5000/health/ready](http://localhost:5000/health/ready). The readiness check should return `Healthy`.

Useful commands:

```bash
docker compose ps                 # See service health
docker compose logs -f api        # Follow API and migration logs
docker compose logs -f sqlserver  # Follow database startup logs
docker compose down               # Stop containers; keep the database volume
```

SQL Server data is stored in the named `sqldata` volume and remains after `docker compose down`. To permanently delete the local database and start over, run `docker compose down --volumes`.

The Compose ports bind to loopback only. This setup is for local development, not production deployment. The local-only SQL Server password and Development authentication settings must not be reused on a public server.

## Run the API on your computer

This option is useful when editing code with hot reload. It still uses the SQL Server container for the database.

Requirements:

- .NET 10 SDK
- Node.js 24 LTS (exact version in `.nvmrc`; `nvm use` picks it up)
- pnpm 12.10.1 (pinned in `devEngines.packageManager` of the root `package.json`)
- Docker Compose

Start SQL Server:

```bash
docker compose up -d sqlserver
```

Install JavaScript packages from the repository root:

```bash
npm install -g pnpm@12.10.1
pnpm install --frozen-lockfile
```

In a terminal for the API, set a connection string using the password from `.env`. In PowerShell:

```powershell
$env:ConnectionStrings__DefaultConnection = "Server=localhost,1433;Database=PersonalHubDb;User Id=sa;Password=<MSSQL_SA_PASSWORD>;Encrypt=True;TrustServerCertificate=True"
pnpm --filter @personalhub/api dev
```

On macOS or Linux:

```bash
export ConnectionStrings__DefaultConnection='Server=localhost,1433;Database=PersonalHubDb;User Id=sa;Password=<MSSQL_SA_PASSWORD>;Encrypt=True;TrustServerCertificate=True'
pnpm --filter @personalhub/api dev
```

Replace `<MSSQL_SA_PASSWORD>` with the value from `.env`. Keep this connection string in your shell or .NET User Secrets; do not commit credentials. The API listens on port 5000 and applies pending migrations when it starts in Development mode.

## Mobile app

See [apps/mobile/README.md](apps/mobile/README.md) for Android/iOS setup and device networking. When using a physical phone, configure the API base URL to your computer's LAN IP; `localhost` on the phone points to the phone itself.

## Troubleshooting

- **The API reports that the database is unavailable:** wait for `docker compose ps` to show SQL Server as healthy, then inspect `docker compose logs -f sqlserver api`.
- **Port 5000 or 1433 is already in use:** stop the other local service or change the host-side port mapping in `docker-compose.yml`. If you change the API's host port, also update `EXPO_PUBLIC_API_BASE_URL` in `apps/mobile/.env`.
- **The mobile app opens but API calls fail:** check that `api` is healthy and that `EXPO_PUBLIC_API_BASE_URL` points to an address the phone or emulator can reach.
- **Docker says the SQL Server password is invalid:** set `MSSQL_SA_PASSWORD` in `.env` to at least eight characters with characters from at least three groups: uppercase, lowercase, digits, and symbols. See Microsoft's [SQL Server Docker quickstart](https://learn.microsoft.com/sql/linux/quickstart-install-connect-docker) for password requirements and container connection details.
- **You want a clean database:** `docker compose down --volumes` removes all local SQL Server data in the Compose volume.
- **A tool inside `apps/mobile` fails with `Cannot find module`:** dependencies were installed from somewhere other than the repository root (for example with `--ignore-workspace` or from WSL), leaving links to a store that no longer exists. Remove `apps/mobile/node_modules` and run `pnpm install` from the repository root.

## Repository layout

- repository root — workspace and repo-wide tooling only: pnpm workspace, Turborepo, git hooks (Husky, lint-staged, commitlint), Prettier and the local Docker Compose stack. App-specific configuration lives inside each app ([ADR 0005](docs/adr/0005-monorepo-layout.md))
- `apps/mobile` — Expo mobile app (the product's client)
- `apps/api` — self-contained .NET solution: `global.json`, `Directory.Build.props`, `Directory.Packages.props`, `dotnet-tools.json` and the C# `.editorconfig` rules live here; run `dotnet` commands from this folder
- `apps/api/src/Host/Api` — ASP.NET Core host and composition root
- `apps/api/src/Host/Infrastructure` — shared platform persistence: `PersonalHubDbContext`, Identity mapping and the migration set, retained until module-owned persistence (#305) and Identity extraction (#346) complete
- `apps/api/src/BuildingBlocks` — shared technical domain, application, infrastructure and web projects
- `apps/api/src/Modules` — module projects; extraction is proceeding module by module
- `apps/api/tests` — architecture tests and the existing API test suite
- `packages` — shared API types, UI tokens, shared utilities, and the base TypeScript config (`packages/typescript-config`)
