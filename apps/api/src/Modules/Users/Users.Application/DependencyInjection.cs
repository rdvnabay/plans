using Microsoft.Extensions.DependencyInjection;
using PersonalHub.Modules.Users.Application.Commands.UpdateExamPreparation;
using PersonalHub.Modules.Users.Application.Commands.UpdateModulePreferences;
using PersonalHub.Modules.Users.Application.Commands.UpdateTimeZone;
using PersonalHub.Modules.Users.Application.Queries.GetExamPreparation;
using PersonalHub.Modules.Users.Application.Queries.GetModulePreferences;
using PersonalHub.Modules.Users.Application.Queries.GetTimeZone;

namespace PersonalHub.Modules.Users.Application;

public static class DependencyInjection
{
    public static IServiceCollection AddUsersModuleApplication(this IServiceCollection services)
    {
        services.AddScoped<GetModulePreferencesQueryHandler>();
        services.AddScoped<UpdateModulePreferencesCommandHandler>();
        services.AddScoped<GetUserTimeZoneQueryHandler>();
        services.AddScoped<UpdateUserTimeZoneCommandHandler>();
        services.AddScoped<GetExamPreparationPreferencesQueryHandler>();
        services.AddScoped<UpdateExamPreparationPreferencesCommandHandler>();
        return services;
    }
}
