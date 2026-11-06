using Microsoft.AspNetCore.Routing;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;

namespace PersonalHub.Api.Modularity;

internal interface IModule
{
    string Name { get; }

    void RegisterServices(
        IServiceCollection services,
        IConfiguration configuration,
        IHostEnvironment environment);

    void MapEndpoints(IEndpointRouteBuilder endpoints);
}
