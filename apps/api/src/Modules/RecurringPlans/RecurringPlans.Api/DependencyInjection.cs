using Microsoft.Extensions.DependencyInjection;
using PersonalHub.BuildingBlocks.Web;
using PersonalHub.Modules.RecurringPlans.Api.Endpoints;
using PersonalHub.Modules.RecurringPlans.Application;

namespace PersonalHub.Modules.RecurringPlans.Api;

public static class DependencyInjection
{
    public static IServiceCollection AddRecurringPlansModuleApi(this IServiceCollection services)
    {
        services.AddRecurringPlansModule();
        services.AddEndpoints(typeof(DependencyInjection).Assembly);

        return services;
    }
}
