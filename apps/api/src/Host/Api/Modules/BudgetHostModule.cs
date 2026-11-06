using Microsoft.AspNetCore.Routing;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using PersonalHub.Api.Modularity;
using PersonalHub.Modules.Budget.Api;
using PersonalHub.Modules.Budget.Api.Endpoints;
using PersonalHub.Modules.Budget.Application;
using PersonalHub.Modules.Budget.Infrastructure;

namespace PersonalHub.Api.Modules;

internal sealed class BudgetHostModule : IModule
{
    public string Name => "Budget";

    public void RegisterServices(
        IServiceCollection services,
        IConfiguration configuration,
        IHostEnvironment environment)
    {
        services.AddBudgetModuleApi();
        services.AddBudgetModuleApplication();
        services.AddBudgetModuleInfrastructure(configuration);
    }

    public void MapEndpoints(IEndpointRouteBuilder endpoints)
    {
        endpoints.MapBudgetEndpoints();
    }
}
