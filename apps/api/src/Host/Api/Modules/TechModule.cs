using Microsoft.AspNetCore.Routing;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using PersonalHub.Api.Modularity;
using PersonalHub.Modules.Tech.Api;
using PersonalHub.Modules.Tech.Application;
using PersonalHub.Modules.Tech.Api.Endpoints;
using PersonalHub.Modules.Tech.Infrastructure;

namespace PersonalHub.Api.Modules;

internal sealed class TechModule : IModule
{
    public string Name => "Tech";

    public void RegisterServices(
        IServiceCollection services,
        IConfiguration configuration,
        IHostEnvironment environment)
    {
        services.AddTechModuleApi();
        services.AddTechModuleApplication();
        services.AddTechModuleInfrastructure();
    }

    public void MapEndpoints(IEndpointRouteBuilder endpoints)
    {
        endpoints.MapTechEndpoints();
    }
}
