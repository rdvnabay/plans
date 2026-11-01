using Microsoft.Extensions.DependencyInjection;
using PersonalHub.BuildingBlocks.Infrastructure;
using PersonalHub.Modules.Goals.Application.Abstractions;
using PersonalHub.Modules.StudySessions.Application.Abstractions;
using PersonalHub.Modules.StudySessions.Infrastructure.Persistence;
using PersonalHub.Modules.StudySessions.Infrastructure.Repositories;

namespace PersonalHub.Modules.StudySessions.Infrastructure;

public static class DependencyInjection
{
    public static IServiceCollection AddStudySessionsModuleInfrastructure(this IServiceCollection services)
    {
        services.AddScoped<SqlStudySessionRepository>();
        services.AddScoped<IStudySessionRepository>(provider => provider.GetRequiredService<SqlStudySessionRepository>());
        services.AddScoped<IStudySessionStore>(provider => provider.GetRequiredService<SqlStudySessionRepository>());
        services.AddScoped<IGoalStudySessionProvider>(provider => provider.GetRequiredService<SqlStudySessionRepository>());
        services.AddScoped<IStudySessionTimeZoneProvider, StudySessionTimeZoneProvider>();
        services.AddSingleton<IModuleModelConfiguration, StudySessionModelConfiguration>();
        return services;
    }
}
