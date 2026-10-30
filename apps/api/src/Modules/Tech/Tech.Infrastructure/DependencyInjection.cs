using Microsoft.Extensions.DependencyInjection;
using PersonalHub.Modules.Tech.Application.Abstractions;
using PersonalHub.Modules.Tech.Infrastructure.Repositories;

namespace PersonalHub.Modules.Tech.Infrastructure;

public static class DependencyInjection
{
    public static IServiceCollection AddTechModuleInfrastructure(this IServiceCollection services)
    {
        services.AddScoped<ITechRepository, SqlTechRepository>();
        services.AddScoped<ITechActivityRepository, SqlTechActivityApi>();
        return services;
    }
}
