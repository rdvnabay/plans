using Microsoft.AspNetCore.Routing;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using PersonalHub.Api.Modularity;
using PersonalHub.Modules.Exams.Api;
using PersonalHub.Modules.Exams.Api.Endpoints;
using PersonalHub.Modules.Exams.Application;
using PersonalHub.Modules.Exams.Infrastructure;

namespace PersonalHub.Api.Modules;

internal sealed class ExamsModule : IModule
{
    public string Name => "Exams";

    public void RegisterServices(
        IServiceCollection services,
        IConfiguration configuration,
        IHostEnvironment environment)
    {
        services.AddExamsModuleApi();
        services.AddExamsModuleApplication();
        services.AddExamsModuleInfrastructure(configuration);
    }

    public void MapEndpoints(IEndpointRouteBuilder endpoints)
    {
        endpoints.MapExamsEndpoints();
    }
}
