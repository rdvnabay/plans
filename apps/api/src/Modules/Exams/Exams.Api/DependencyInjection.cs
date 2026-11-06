using Microsoft.Extensions.DependencyInjection;

namespace PersonalHub.Modules.Exams.Api;

public static class DependencyInjection
{
    public static IServiceCollection AddExamsModuleApi(this IServiceCollection services)
    {
        services.AddEndpoints(typeof(DependencyInjection).Assembly);
        return services;
    }
}
