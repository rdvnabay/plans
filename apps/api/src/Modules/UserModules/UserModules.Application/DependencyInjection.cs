using Microsoft.Extensions.DependencyInjection;
using PersonalHub.Modules.UserModules.Application.Commands.UpdateUserModules;
using PersonalHub.Modules.UserModules.Application.Queries.GetUserModules;

namespace PersonalHub.Modules.UserModules.Application;

public static class DependencyInjection
{
    public static IServiceCollection AddUserModulesApplication(this IServiceCollection services)
    {
        services.AddScoped<GetUserModulesQueryHandler>();
        services.AddScoped<UpdateUserModulesCommandHandler>();
        return services;
    }
}
