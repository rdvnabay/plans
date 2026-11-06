using Microsoft.AspNetCore.Routing;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using PersonalHub.Api.Modularity;
using PersonalHub.Modules.StudySessions.Api;
using PersonalHub.Modules.StudySessions.Application;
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
        services.AddStudySessionsModuleApplication();
        services.AddStudySessionsModuleInfrastructure(configuration);
    }

    public void MapEndpoints(IEndpointRouteBuilder endpoints)
    {
        endpoints.MapStudySessionsEndpoints();
    }
}
