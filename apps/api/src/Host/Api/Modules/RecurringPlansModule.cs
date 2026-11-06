using Microsoft.AspNetCore.Routing;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using PersonalHub.Api.Modularity;
using PersonalHub.Modules.RecurringPlans.Api;
using PersonalHub.Modules.RecurringPlans.Application;
using PersonalHub.Modules.RecurringPlans.Infrastructure;

namespace PersonalHub.Api.Modules;

internal sealed class RecurringPlansModule : IModule
{
    public string Name => "RecurringPlans";

    public void RegisterServices(
        IServiceCollection services,
        IConfiguration configuration,
        IHostEnvironment environment)
    {
        services.AddRecurringPlansModuleApi();
        services.AddRecurringPlansModuleApplication();
        services.AddRecurringPlansModuleInfrastructure(configuration);
    }

    public void MapEndpoints(IEndpointRouteBuilder endpoints)
    {
        endpoints.MapRecurringPlansEndpoints();
    }
}
