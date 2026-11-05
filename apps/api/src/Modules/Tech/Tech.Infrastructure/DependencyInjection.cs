using Microsoft.Extensions.DependencyInjection;
using PersonalHub.BuildingBlocks.Infrastructure;
using PersonalHub.Modules.Tech.Application.Abstractions;
using PersonalHub.Modules.Tech.Domain.Abstractions;
using PersonalHub.Modules.Tech.Infrastructure.Persistence;
using PersonalHub.Modules.Tech.Infrastructure.Repositories;

namespace PersonalHub.Modules.Tech.Infrastructure;

public static class DependencyInjection
{
    public static IServiceCollection AddTechModuleInfrastructure(this IServiceCollection services)
    {
        services.AddScoped<ITechRepository, SqlTechRepository>();
        services.AddScoped<ITechCurriculumRepository, SqlTechCurriculumRepository>();
        services.AddScoped<ITechActivityRepository, SqlTechActivityApi>();
        services.AddSingleton<IModuleModelConfiguration, TechModelConfiguration>();
        return services;
    }
}
