using Microsoft.Extensions.DependencyInjection;
using PersonalHub.Modules.Health.Application;

namespace PersonalHub.Modules.Health.Api;

public static class DependencyInjection
{
    public static IServiceCollection AddHealthModuleApi(this IServiceCollection services)
    {
        services.AddHealthApplication();
        services.AddEndpoints(typeof(DependencyInjection).Assembly);
        return services;
    }
}
