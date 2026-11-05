using Microsoft.Extensions.DependencyInjection;
using PersonalHub.BuildingBlocks.Infrastructure;
using PersonalHub.Domain.Goals.Abstractions;
using PersonalHub.Modules.Goals.Application.Abstractions;
using PersonalHub.Modules.Goals.Infrastructure.Persistence;
using PersonalHub.Modules.Goals.Infrastructure.Repositories;

namespace PersonalHub.Modules.Goals.Infrastructure;

public static class DependencyInjection
{
    public static IServiceCollection AddGoalsModuleInfrastructure(this IServiceCollection services)
    {
        services.AddScoped<IGoalRepository, SqlGoalRepository>();
        services.AddScoped<IGoalAggregateRepository, SqlGoalRepository>();
        services.AddSingleton<IModuleModelConfiguration, GoalModelConfiguration>();
        return services;
    }
}
