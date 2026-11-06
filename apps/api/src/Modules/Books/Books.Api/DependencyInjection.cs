using Microsoft.Extensions.DependencyInjection;
using PersonalHub.Modules.Books.Api.Endpoints;

namespace PersonalHub.Modules.Books.Api;

public static class DependencyInjection
{
    public static IServiceCollection AddBooksModuleApi(this IServiceCollection services)
    {
        services.AddEndpoints(typeof(DependencyInjection).Assembly);
        return services;
    }
}
