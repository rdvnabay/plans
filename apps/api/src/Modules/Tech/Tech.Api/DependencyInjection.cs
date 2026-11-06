using Microsoft.Extensions.DependencyInjection;

namespace PersonalHub.Modules.Tech.Api;

public static class DependencyInjection
{
    public static IServiceCollection AddTechModuleApi(this IServiceCollection services)
    {
        services.AddEndpoints(typeof(DependencyInjection).Assembly);
        return services;
    }
}
