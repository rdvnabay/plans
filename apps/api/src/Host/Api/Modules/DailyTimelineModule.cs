using Microsoft.AspNetCore.Routing;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using PersonalHub.Api.Modularity;
using PersonalHub.Modules.DailyTimeline.Api;
using PersonalHub.Modules.DailyTimeline.Application;
using PersonalHub.Modules.DailyTimeline.Api.Endpoints;
using PersonalHub.Modules.DailyTimeline.Infrastructure;

namespace PersonalHub.Api.Modules;

internal sealed class DailyTimelineModule : IModule
{
    public string Name => "DailyTimeline";

    public void RegisterServices(
        IServiceCollection services,
        IConfiguration configuration,
        IHostEnvironment environment)
    {
        services.AddDailyTimelineModuleApi();
        services.AddDailyTimelineModuleApplication();
        services.AddDailyTimelineModuleInfrastructure(configuration);
    }

    public void MapEndpoints(IEndpointRouteBuilder endpoints)
    {
        endpoints.MapDailyTimelineEndpoints();
    }
}
