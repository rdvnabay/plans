# PersonalHub

PersonalHub is a modular personal productivity app. This repository contains a React web app, an ASP.NET Core API, a SQL Server database, and an optional Expo mobile app.

## Start the full app with Docker

Docker Compose is the quickest way to run the web app, API, and database together. It works on Windows with Docker Desktop in Linux container mode, macOS, and Linux. Allow Docker Desktop at least 4 GB of memory for the SQL Server container.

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

Build and start the app:

```bash
docker compose up --build
```

On the first run, Docker downloads the images and builds the API and web app. Compose waits for SQL Server to become healthy, then starts the API. In Development mode, the API applies the Entity Framework migrations and seeds the exam curriculum when it connects to the database.

Open [http://localhost:3000](http://localhost:3000). The API is at [http://localhost:5000](http://localhost:5000), and its readiness check is [http://localhost:5000/health/ready](http://localhost:5000/health/ready). The readiness check should return `Healthy`.

Useful commands:

```bash
docker compose ps                 # See service health
docker compose logs -f api        # Follow API and migration logs
docker compose logs -f sqlserver  # Follow database startup logs
docker compose down               # Stop containers; keep the database volume
```

SQL Server data is stored in the named `sqldata` volume and remains after `docker compose down`. To permanently delete the local database and start over, run `docker compose down --volumes`.

The Compose ports bind to loopback only. This setup is for local development, not production deployment. The local-only SQL Server password and Development authentication settings must not be reused on a public server.

## Run the web app and API on your computer

This option is useful when editing code with hot reload. It still uses the SQL Server container for the database.

Requirements:

- .NET 10 SDK
- Node.js 18 or later
- pnpm 9 (enable it with Corepack)
- Docker Compose

Start SQL Server:

```bash
docker compose up -d sqlserver
```

Install JavaScript packages from the repository root:

```bash
corepack enable
corepack prepare pnpm@9.0.0 --activate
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

In a second terminal at the repository root, start the web app:

```bash
pnpm --filter @personalhub/web dev
```

Open [http://localhost:3000](http://localhost:3000). The web client uses `VITE_API_URL` when set and otherwise connects to `http://localhost:5000`.

## Mobile app

The Expo app is optional. See [apps/mobile/README.md](apps/mobile/README.md) for Android/iOS setup and device networking. When using a physical phone, configure the API base URL to your computer's LAN IP; `localhost` on the phone points to the phone itself.

## Troubleshooting

- **The API reports that the database is unavailable:** wait for `docker compose ps` to show SQL Server as healthy, then inspect `docker compose logs -f sqlserver api`.
- **Port 3000, 5000, or 1433 is already in use:** stop the other local service or change the host-side port mapping in `docker-compose.yml`. If you change the API's host port, also update `VITE_API_URL` in `.env` and rebuild the web image with `docker compose up --build`.
- **The web page opens but API calls fail:** check that `api` is healthy and that `VITE_API_URL` points to the API address used by your browser. After changing a Vite build argument, rebuild the web image.
- **Docker says the SQL Server password is invalid:** set `MSSQL_SA_PASSWORD` in `.env` to at least eight characters with characters from at least three groups: uppercase, lowercase, digits, and symbols. See Microsoft's [SQL Server Docker quickstart](https://learn.microsoft.com/sql/linux/quickstart-install-connect-docker) for password requirements and container connection details.
- **You want a clean database:** `docker compose down --volumes` removes all local SQL Server data in the Compose volume.

## Repository layout

- `apps/web` — React, TypeScript, and Vite web app
- `apps/api/PersonalHub.Api` — ASP.NET Core API
- `apps/api/PersonalHub.Application` — application use cases and validation
- `apps/api/PersonalHub.Domain` — domain entities and rules
- `apps/api/PersonalHub.Infrastructure` — SQL Server and repositories
- `apps/mobile` — Expo mobile app
- `packages` — shared API types, UI tokens, and shared utilities
