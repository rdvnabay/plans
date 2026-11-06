using Microsoft.Extensions.DependencyInjection;
using PersonalHub.BuildingBlocks.Web;
using PersonalHub.Modules.Sports.Application;

namespace PersonalHub.Modules.Sports.Api;

public static class DependencyInjection
{
    public static IServiceCollection AddSportsModule(this IServiceCollection services)
    {
        services.AddSportsApplication();
        services.AddEndpoints(typeof(DependencyInjection).Assembly);

        return services;
    }
}
