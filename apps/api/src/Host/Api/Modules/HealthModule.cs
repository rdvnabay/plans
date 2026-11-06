using Microsoft.AspNetCore.Routing;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using PersonalHub.Api.Modularity;
using PersonalHub.Modules.Health.Api;
using PersonalHub.Modules.Health.Application;
using PersonalHub.Modules.Health.Infrastructure;

namespace PersonalHub.Api.Modules;

internal sealed class HealthModule : IModule
{
    public string Name => "Health";

    public void RegisterServices(
        IServiceCollection services,
        IConfiguration configuration,
        IHostEnvironment environment)
    {
        services.AddHealthModuleApi();
        services.AddHealthModuleApplication();
        services.AddHealthModuleInfrastructure(configuration);
    }

    public void MapEndpoints(IEndpointRouteBuilder endpoints)
    {
        endpoints.MapHealthEndpoints();
    }
}
