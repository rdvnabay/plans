using Microsoft.Extensions.DependencyInjection;
using PersonalHub.Modules.Exams.Application;

namespace PersonalHub.Modules.Exams.Api;

public static class DependencyInjection
{
    public static IServiceCollection AddExamsModuleApi(this IServiceCollection services)
    {
        services.AddExamsApplication();
        services.AddEndpoints(typeof(DependencyInjection).Assembly);
        return services;
    }
}
