using Microsoft.AspNetCore.Routing;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using PersonalHub.Api.Modularity;
using PersonalHub.Modules.Islam.Api;
using PersonalHub.Modules.Islam.Application;
using PersonalHub.Modules.Islam.Infrastructure;

namespace PersonalHub.Api.Modules;

internal sealed class IslamModule : IModule
{
    public string Name => "Islam";

    public void RegisterServices(
        IServiceCollection services,
        IConfiguration configuration,
        IHostEnvironment environment)
    {
        services.AddIslamModuleApi();
        services.AddIslamModuleApplication();
        services.AddIslamModuleInfrastructure(configuration);
    }

    public void MapEndpoints(IEndpointRouteBuilder endpoints)
    {
        endpoints.MapIslamEndpoints();
    }
}
