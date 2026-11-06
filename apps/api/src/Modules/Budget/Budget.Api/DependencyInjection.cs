using Microsoft.Extensions.DependencyInjection;
using PersonalHub.BuildingBlocks.Web;

namespace PersonalHub.Modules.Budget.Api;

public static class DependencyInjection
{
    public static IServiceCollection AddBudgetModuleApi(this IServiceCollection services)
    {
        services.AddEndpoints(typeof(DependencyInjection).Assembly);
        return services;
    }
}
