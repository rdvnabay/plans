FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src

# Central package versions and shared build settings live at the repo root.
COPY Directory.Build.props Directory.Packages.props ./
COPY apps/api/PersonalHub.Api/PersonalHub.Api.csproj apps/api/PersonalHub.Api/packages.lock.json apps/api/PersonalHub.Api/
COPY apps/api/PersonalHub.Application/PersonalHub.Application.csproj apps/api/PersonalHub.Application/packages.lock.json apps/api/PersonalHub.Application/
COPY apps/api/PersonalHub.Domain/PersonalHub.Domain.csproj apps/api/PersonalHub.Domain/packages.lock.json apps/api/PersonalHub.Domain/
COPY apps/api/PersonalHub.Infrastructure/PersonalHub.Infrastructure.csproj apps/api/PersonalHub.Infrastructure/packages.lock.json apps/api/PersonalHub.Infrastructure/
RUN dotnet restore apps/api/PersonalHub.Api/PersonalHub.Api.csproj --locked-mode

COPY apps/api/ apps/api/
RUN dotnet publish apps/api/PersonalHub.Api/PersonalHub.Api.csproj \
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
