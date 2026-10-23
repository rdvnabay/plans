FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src

# Build context is apps/api; shared build settings and central package versions live there.
COPY Directory.Build.props Directory.Packages.props ./
COPY src/Host/Api/PersonalHub.Api.csproj src/Host/Api/packages.lock.json src/Host/Api/
COPY src/BuildingBlocks/Application/PersonalHub.BuildingBlocks.Application.csproj src/BuildingBlocks/Application/packages.lock.json src/BuildingBlocks/Application/
COPY src/BuildingBlocks/Domain/PersonalHub.BuildingBlocks.Domain.csproj src/BuildingBlocks/Domain/packages.lock.json src/BuildingBlocks/Domain/
COPY src/BuildingBlocks/Infrastructure/PersonalHub.BuildingBlocks.Infrastructure.csproj src/BuildingBlocks/Infrastructure/packages.lock.json src/BuildingBlocks/Infrastructure/
COPY src/BuildingBlocks/Web/PersonalHub.BuildingBlocks.Web.csproj src/BuildingBlocks/Web/packages.lock.json src/BuildingBlocks/Web/
COPY PersonalHub.Application/PersonalHub.Application.csproj PersonalHub.Application/packages.lock.json PersonalHub.Application/
COPY PersonalHub.Domain/PersonalHub.Domain.csproj PersonalHub.Domain/packages.lock.json PersonalHub.Domain/
COPY PersonalHub.Infrastructure/PersonalHub.Infrastructure.csproj PersonalHub.Infrastructure/packages.lock.json PersonalHub.Infrastructure/
COPY src/Modules/Budget/Budget.Domain/PersonalHub.Modules.Budget.Domain.csproj src/Modules/Budget/Budget.Domain/packages.lock.json src/Modules/Budget/Budget.Domain/
COPY src/Modules/Budget/Budget.Application/PersonalHub.Modules.Budget.Application.csproj src/Modules/Budget/Budget.Application/packages.lock.json src/Modules/Budget/Budget.Application/
COPY src/Modules/Budget/Budget.Infrastructure/PersonalHub.Modules.Budget.Infrastructure.csproj src/Modules/Budget/Budget.Infrastructure/packages.lock.json src/Modules/Budget/Budget.Infrastructure/
COPY src/Modules/Budget/Budget.Api/PersonalHub.Modules.Budget.Api.csproj src/Modules/Budget/Budget.Api/packages.lock.json src/Modules/Budget/Budget.Api/
COPY src/Modules/Budget/Budget.Contracts/PersonalHub.Modules.Budget.Contracts.csproj src/Modules/Budget/Budget.Contracts/packages.lock.json src/Modules/Budget/Budget.Contracts/
RUN dotnet restore src/Host/Api/PersonalHub.Api.csproj --locked-mode

COPY . .
RUN dotnet publish src/Host/Api/PersonalHub.Api.csproj \
    --configuration Release \
    --no-restore \
    --output /app/publish

FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS runtime
WORKDIR /app
RUN apt-get update \
    && apt-get install --yes --no-install-recommends curl \
    && rm -rf /var/lib/apt/lists/*
COPY --from=build /app/publish .

ENV ASPNETCORE_URLS=http://+:5000
EXPOSE 5000
HEALTHCHECK --interval=10s --timeout=5s --start-period=30s --retries=12 \
    CMD curl --fail --silent http://localhost:5000/health/ready || exit 1

ENTRYPOINT ["dotnet", "PersonalHub.Api.dll"]
