using Microsoft.Extensions.DependencyInjection;
using PersonalHub.BuildingBlocks.Web;
using PersonalHub.Modules.Budget.Application;

namespace PersonalHub.Modules.Budget.Api;

public static class DependencyInjection
{
    public static IServiceCollection AddBudgetModuleApi(this IServiceCollection services)
    {
        services.AddBudgetApplication();
        services.AddEndpoints(typeof(DependencyInjection).Assembly);
        return services;
    }
}
