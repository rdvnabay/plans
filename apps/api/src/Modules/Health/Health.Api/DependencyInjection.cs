using Microsoft.Extensions.DependencyInjection;

namespace PersonalHub.Modules.Health.Api;

public static class DependencyInjection
{
    public static IServiceCollection AddHealthModuleApi(this IServiceCollection services)
    {
        services.AddEndpoints(typeof(DependencyInjection).Assembly);
        return services;
    }
}
