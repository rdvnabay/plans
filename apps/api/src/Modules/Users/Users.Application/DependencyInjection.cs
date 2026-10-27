using Microsoft.Extensions.DependencyInjection;
using PersonalHub.Modules.Users.Application.Commands.UpdateUserModules;
using PersonalHub.Modules.Users.Application.Queries.GetUserModules;

namespace PersonalHub.Modules.Users.Application;

public static class DependencyInjection
{
    public static IServiceCollection AddUsersApplication(this IServiceCollection services)
    {
        services.AddScoped<GetUserModulesQueryHandler>();
        services.AddScoped<UpdateUserModulesCommandHandler>();
        return services;
    }
}
