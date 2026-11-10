using Microsoft.AspNetCore.Routing;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using PersonalHub.Api.Modularity;
using PersonalHub.Modules.Courses.Api;
using PersonalHub.Modules.Courses.Api.Endpoints;
using PersonalHub.Modules.Courses.Application;
using PersonalHub.Modules.Courses.Infrastructure;

namespace PersonalHub.Api.Modules;

internal sealed class CoursesHostModule : IModule
{
    public string Name => "Courses";

    public void RegisterServices(
        IServiceCollection services,
        IConfiguration configuration,
        IHostEnvironment environment)
    {
        services.AddCoursesModuleApi();
        services.AddCoursesModuleApplication();
        services.AddCoursesModuleInfrastructure(configuration);
    }

    public void MapEndpoints(IEndpointRouteBuilder endpoints)
    {
        endpoints.MapCoursesEndpoints();
    }
}
