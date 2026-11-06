using Microsoft.Extensions.DependencyInjection;

namespace PersonalHub.Modules.StudySessions.Api;

public static class DependencyInjection
{
    public static IServiceCollection AddStudySessionsModuleApi(this IServiceCollection services)
    {
        services.AddEndpoints(typeof(DependencyInjection).Assembly);

        return services;
    }
}
