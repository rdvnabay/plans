using Microsoft.AspNetCore.Routing;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using PersonalHub.Api.Modularity;
using PersonalHub.Modules.Auth.Api;
using PersonalHub.Modules.Auth.Infrastructure;

namespace PersonalHub.Api.Modules;

internal sealed class AuthModule : IModule
{
    public string Name => "Auth";

    public void RegisterServices(
        IServiceCollection services,
        IConfiguration configuration,
        IHostEnvironment environment)
    {
        services.AddAuthModule();
        services.AddAuthModuleInfrastructure(configuration, environment);
    }

    public void MapEndpoints(IEndpointRouteBuilder endpoints)
    {
        endpoints.MapAuthEndpoints();
    }
}
