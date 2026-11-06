using Microsoft.Extensions.DependencyInjection;

namespace PersonalHub.Modules.Islam.Api;

public static class DependencyInjection
{
    public static IServiceCollection AddIslamModuleApi(this IServiceCollection services)
    {
        services.AddEndpoints(typeof(DependencyInjection).Assembly);
        return services;
    }
}
