using Microsoft.Extensions.DependencyInjection;

namespace PersonalHub.Modules.Languages.Api;

public static class DependencyInjection
{
    public static IServiceCollection AddLanguagesModuleApi(this IServiceCollection services)
    {
        services.AddEndpoints(typeof(DependencyInjection).Assembly);

        return services;
    }
}
