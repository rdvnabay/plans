using Microsoft.AspNetCore.Routing;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using PersonalHub.Api.Modularity;
using PersonalHub.Modules.Users.Api;
using PersonalHub.Modules.Users.Api.Endpoints;
using PersonalHub.Modules.Users.Application;
using PersonalHub.Modules.Users.Infrastructure;

namespace PersonalHub.Api.Modules;

internal sealed class UsersModule : IModule
{
    public string Name => "Users";

    public void RegisterServices(
        IServiceCollection services,
        IConfiguration configuration,
        IHostEnvironment environment)
    {
        services.AddUsersModuleApi();
        services.AddUsersModuleApplication();
        services.AddUsersModuleInfrastructure(configuration);
    }

    public void MapEndpoints(IEndpointRouteBuilder endpoints)
    {
        endpoints.MapUsersEndpoints();
    }
}
