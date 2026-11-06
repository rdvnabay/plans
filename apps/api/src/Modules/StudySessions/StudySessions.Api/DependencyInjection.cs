using Microsoft.Extensions.DependencyInjection;
using PersonalHub.Modules.StudySessions.Application;

namespace PersonalHub.Modules.StudySessions.Api;

public static class DependencyInjection
{
    public static IServiceCollection AddStudySessionsModuleApi(this IServiceCollection services)
    {
        services.AddStudySessionsApplication();
        services.AddEndpoints(typeof(DependencyInjection).Assembly);

        return services;
    }
}
