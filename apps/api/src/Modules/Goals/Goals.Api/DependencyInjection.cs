using Microsoft.Extensions.DependencyInjection;

namespace PersonalHub.Modules.Goals.Api;

public static class DependencyInjection
{
    public static IServiceCollection AddGoalsModuleApi(this IServiceCollection services)
    {
        services.AddEndpoints(typeof(DependencyInjection).Assembly);
        return services;
    }
}
