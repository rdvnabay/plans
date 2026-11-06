using Microsoft.AspNetCore.Routing;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using PersonalHub.Api.Modularity;
using PersonalHub.Modules.Books.Api;
using PersonalHub.Modules.Books.Application;
using PersonalHub.Modules.Books.Infrastructure;

namespace PersonalHub.Api.Modules;

internal sealed class BooksModule : IModule
{
    public string Name => "Books";

    public void RegisterServices(
        IServiceCollection services,
        IConfiguration configuration,
        IHostEnvironment environment)
    {
        services.AddBooksModuleApi();
        services.AddBooksModuleApplication();
        services.AddBooksModuleInfrastructure(configuration);
    }

    public void MapEndpoints(IEndpointRouteBuilder endpoints)
    {
        endpoints.MapBooksEndpoints();
    }
}
