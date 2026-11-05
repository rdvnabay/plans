using Microsoft.Extensions.DependencyInjection;
using PersonalHub.Modules.Goals.Application;

namespace PersonalHub.Modules.Goals.Api;

public static class DependencyInjection
{
    public static IServiceCollection AddGoalsModuleApi(this IServiceCollection services)
    {
        services.AddGoalsApplication();
        services.AddEndpoints(typeof(DependencyInjection).Assembly);
        return services;
    }
}
