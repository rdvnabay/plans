using Microsoft.Extensions.DependencyInjection;

namespace PersonalHub.Modules.Users.Api;

public static class DependencyInjection
{
    public static IServiceCollection AddUsersModuleApi(this IServiceCollection services)
    {
        return services;
    }
}
