using Microsoft.Extensions.DependencyInjection;
using PersonalHub.Infrastructure.Time;

namespace PersonalHub.Infrastructure;

public static class DependencyInjection
{
    public static IServiceCollection AddPersonalHubInfrastructure(this IServiceCollection services)
    {
        services.AddScoped<UserClock>();
        return services;
    }
}
