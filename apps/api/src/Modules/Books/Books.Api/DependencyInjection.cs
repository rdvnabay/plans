using Microsoft.Extensions.DependencyInjection;
using PersonalHub.Modules.Books.Api.Endpoints;
using PersonalHub.Modules.Books.Application;

namespace PersonalHub.Modules.Books.Api;

public static class DependencyInjection
{
    public static IServiceCollection AddBooksModuleApi(this IServiceCollection services)
    {
        services.AddBooksApplication();
        services.AddEndpoints(typeof(DependencyInjection).Assembly);
        return services;
    }
}
