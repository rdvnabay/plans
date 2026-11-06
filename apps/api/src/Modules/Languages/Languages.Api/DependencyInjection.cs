using Microsoft.Extensions.DependencyInjection;
using PersonalHub.BuildingBlocks.Web;
using PersonalHub.Modules.Languages.Application;

namespace PersonalHub.Modules.Languages.Api;

public static class DependencyInjection
{
    public static IServiceCollection AddLanguagesModuleApi(this IServiceCollection services)
    {
        services.AddLanguagesApplication();
        services.AddEndpoints(typeof(DependencyInjection).Assembly);

        return services;
    }
}
