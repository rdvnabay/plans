using Microsoft.AspNetCore.Routing;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using PersonalHub.Api.Modularity;
using PersonalHub.Modules.StudySessions.Api;
using PersonalHub.Modules.StudySessions.Api.Endpoints;
using PersonalHub.Modules.StudySessions.Infrastructure;

namespace PersonalHub.Api.Modules;

internal sealed class StudySessionsModule : IModule
{
    public string Name => "StudySessions";

    public void RegisterServices(
        IServiceCollection services,
        IConfiguration configuration,
        IHostEnvironment environment)
    {
        services.AddStudySessionsModuleApi();
        services.AddStudySessionsModuleInfrastructure();
    }

    public void MapEndpoints(IEndpointRouteBuilder endpoints)
    {
        endpoints.MapStudySessionsEndpoints();
    }
}
