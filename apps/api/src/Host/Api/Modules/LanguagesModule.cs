using Microsoft.AspNetCore.Routing;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using PersonalHub.Api.Modularity;
using PersonalHub.Modules.Languages.Api;
using PersonalHub.Modules.Languages.Application;
using PersonalHub.Modules.Languages.Infrastructure;

namespace PersonalHub.Api.Modules;

internal sealed class LanguagesModule : IModule
{
    public string Name => "Languages";

    public void RegisterServices(
        IServiceCollection services,
        IConfiguration configuration,
        IHostEnvironment environment)
    {
        services.AddLanguagesModuleApi();
        services.AddLanguagesModuleApplication();
        services.AddLanguagesModuleInfrastructure(configuration);
    }

    public void MapEndpoints(IEndpointRouteBuilder endpoints)
    {
        endpoints.MapLanguagesEndpoints();
    }
}
