using Microsoft.Extensions.DependencyInjection;
using PersonalHub.Modules.Users.Application.Commands.UpdateModulePreferences;
using PersonalHub.Modules.Users.Application.Queries.GetModulePreferences;

namespace PersonalHub.Modules.Users.Application;

public static class DependencyInjection
{
    public static IServiceCollection AddUsersApplication(this IServiceCollection services)
    {
        services.AddScoped<GetModulePreferencesQueryHandler>();
        services.AddScoped<UpdateModulePreferencesCommandHandler>();
        return services;
    }
}
