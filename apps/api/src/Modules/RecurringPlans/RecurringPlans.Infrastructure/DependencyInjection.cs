using Microsoft.Extensions.DependencyInjection;
using PersonalHub.BuildingBlocks.Infrastructure;
using PersonalHub.Modules.RecurringPlans.Application.Abstractions;
using PersonalHub.Modules.RecurringPlans.Infrastructure.Persistence;
using PersonalHub.Modules.RecurringPlans.Infrastructure.Repositories;

namespace PersonalHub.Modules.RecurringPlans.Infrastructure;

public static class DependencyInjection
{
    public static IServiceCollection AddRecurringPlansModuleInfrastructure(this IServiceCollection services)
    {
        services.AddScoped<IRecurringPlanRepository, SqlRecurringPlanRepository>();
        services.AddScoped<IRecurringPlanClock, RecurringPlanClockAdapter>();
        services.AddSingleton<IModuleModelConfiguration, RecurringPlanModelConfiguration>();
        return services;
    }
}
