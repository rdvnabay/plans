using Microsoft.Extensions.DependencyInjection;
using PersonalHub.Modules.Users.Application.Abstractions;
using PersonalHub.Modules.Users.Contracts;
using PersonalHub.Modules.Users.Infrastructure.Repositories;

namespace PersonalHub.Modules.Users.Infrastructure;

public static class DependencyInjection
{
    public static IServiceCollection AddUsersModuleInfrastructure(this IServiceCollection services)
    {
        services.AddScoped<IUserPreferencesRepository, SqlUserPreferencesRepository>();
        services.AddScoped<IUserTimeZoneProvider, SqlUserTimeZoneProvider>();
        return services;
    }
}
