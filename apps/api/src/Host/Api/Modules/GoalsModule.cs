using Microsoft.AspNetCore.Routing;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using PersonalHub.Api.Modularity;
using PersonalHub.Modules.Goals.Api;
using PersonalHub.Modules.Goals.Api.Endpoints;
using PersonalHub.Modules.Goals.Application;
using PersonalHub.Modules.Goals.Infrastructure;

namespace PersonalHub.Api.Modules;

internal sealed class GoalsModule : IModule
{
    public string Name => "Goals";

    public void RegisterServices(
        IServiceCollection services,
        IConfiguration configuration,
        IHostEnvironment environment)
    {
        services.AddGoalsModuleApi();
        services.AddGoalsModuleApplication();
        services.AddGoalsModuleInfrastructure(configuration);
    }

    public void MapEndpoints(IEndpointRouteBuilder endpoints)
    {
        endpoints.MapGoalsEndpoints();
    }
}
