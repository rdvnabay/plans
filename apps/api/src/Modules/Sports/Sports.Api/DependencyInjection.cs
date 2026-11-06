using Microsoft.Extensions.DependencyInjection;
using PersonalHub.BuildingBlocks.Web;

namespace PersonalHub.Modules.Sports.Api;

public static class DependencyInjection
{
    public static IServiceCollection AddSportsModuleApi(this IServiceCollection services)
    {
        services.AddEndpoints(typeof(DependencyInjection).Assembly);

        return services;
    }
}
