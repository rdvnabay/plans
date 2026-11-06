using Microsoft.Extensions.DependencyInjection;

namespace PersonalHub.Modules.RecurringPlans.Api;

public static class DependencyInjection
{
    public static IServiceCollection AddRecurringPlansModuleApi(this IServiceCollection services)
    {
        services.AddEndpoints(typeof(DependencyInjection).Assembly);

        return services;
    }
}
