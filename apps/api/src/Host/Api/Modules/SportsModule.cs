using Microsoft.AspNetCore.Routing;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using PersonalHub.Api.Modularity;
using PersonalHub.Modules.Sports.Api;
using PersonalHub.Modules.Sports.Api.Endpoints;
using PersonalHub.Modules.Sports.Application;
using PersonalHub.Modules.Sports.Infrastructure;

namespace PersonalHub.Api.Modules;

internal sealed class SportsModule : IModule
{
    public string Name => "Sports";

    public void RegisterServices(
        IServiceCollection services,
        IConfiguration configuration,
        IHostEnvironment environment)
    {
        services.AddSportsModuleApi();
        services.AddSportsModuleApplication();
        services.AddSportsModuleInfrastructure(configuration);
    }

    public void MapEndpoints(IEndpointRouteBuilder endpoints)
    {
        endpoints.MapSportsEndpoints();
    }
}
