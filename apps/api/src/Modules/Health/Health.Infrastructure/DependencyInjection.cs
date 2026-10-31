using Microsoft.Extensions.DependencyInjection;
using PersonalHub.BuildingBlocks.Infrastructure;
using PersonalHub.Modules.Health.Application.Abstractions;
using PersonalHub.Modules.Health.Contracts;
using PersonalHub.Modules.Health.Infrastructure.Persistence;
using PersonalHub.Modules.Health.Infrastructure.Repositories;

namespace PersonalHub.Modules.Health.Infrastructure;

public static class DependencyInjection
{
    public static IServiceCollection AddHealthModuleInfrastructure(this IServiceCollection services)
    {
        services.AddScoped<IHealthRepository, SqlHealthRepository>();
        services.AddScoped<IHealthSummaryReader, SqlHealthSummaryReader>();
        services.AddScoped<IHealthTimeZoneApi, SqlHealthTimeZoneApi>();
        services.AddSingleton<IModuleModelConfiguration, HealthModelConfiguration>();
        return services;
    }
}
