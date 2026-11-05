using Microsoft.Extensions.DependencyInjection;
using PersonalHub.Modules.Islam.Application;

namespace PersonalHub.Modules.Islam.Api;

public static class DependencyInjection
{
    public static IServiceCollection AddIslamModuleApi(this IServiceCollection services)
    {
        services.AddIslamApplication();
        services.AddEndpoints(typeof(DependencyInjection).Assembly);
        return services;
    }
}
