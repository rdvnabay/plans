using Microsoft.Extensions.DependencyInjection;
using PersonalHub.Modules.Sports.Application.Abstractions;
using PersonalHub.Modules.Sports.Contracts;
using PersonalHub.Modules.Sports.Infrastructure.Repositories;

namespace PersonalHub.Modules.Sports.Infrastructure;

public static class DependencyInjection
{
    public static IServiceCollection AddSportsModuleInfrastructure(this IServiceCollection services)
    {
        services.AddScoped<ISportRepository, SqlSportRepository>();
        services.AddScoped<ISportsGoalProgressApi, SqlSportsGoalProgressApi>();
        services.AddScoped<ISportsActivityApi, SqlSportsActivityApi>();
        services.AddScoped<ISportsTimeZoneApi, SqlSportsTimeZoneApi>();
        services.AddScoped<ISportsPreferencesRepository, SqlSportsPreferencesRepository>();
        return services;
    }
}
