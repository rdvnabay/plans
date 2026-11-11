using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using PersonalHub.BuildingBlocks.Infrastructure;
using PersonalHub.BuildingBlocks.Infrastructure.Data.Interceptors;
using PersonalHub.Modules.StudySessions.Application.Abstractions;
using PersonalHub.Modules.StudySessions.Contracts;
using PersonalHub.Modules.StudySessions.Infrastructure.Persistence;
using PersonalHub.Modules.StudySessions.Infrastructure.Repositories;

namespace PersonalHub.Modules.StudySessions.Infrastructure;

public static class DependencyInjection
{
    public static IServiceCollection AddStudySessionsModuleInfrastructure(
        this IServiceCollection services,
        IConfiguration? configuration = null)
    {
        if (configuration is not null)
        {
            var connectionString = configuration.GetConnectionString("DefaultConnection")
                ?? throw new InvalidOperationException("Connection string 'DefaultConnection' is not configured.");
            services.AddDbContext<StudySessionsDbContext>(options => options
                .UseSqlServer(
                    connectionString,
                    sql => sql.MigrationsHistoryTable("__EFMigrationsHistory", "study_sessions"))
                .AddInterceptors(new UniqueConstraintViolationInterceptor()));
        }

        services.AddScoped<StudySessionRepository>();
        services.AddScoped<IStudySessionRepository>(provider => provider.GetRequiredService<StudySessionRepository>());
        services.AddScoped<IStudySessionStore>(provider => provider.GetRequiredService<StudySessionRepository>());
        services.AddScoped<IStudySessionActivityReader>(provider => provider.GetRequiredService<StudySessionRepository>());
        services.AddScoped<IStudySessionActivityWriter>(provider => provider.GetRequiredService<StudySessionRepository>());
        services.AddScoped<IBookReadingSessionStore>(provider => provider.GetRequiredService<StudySessionRepository>());
        services.AddScoped<IStudySessionGoalProgressReader>(provider => provider.GetRequiredService<StudySessionRepository>());
        services.AddScoped<IStudySessionDashboardReader>(provider => provider.GetRequiredService<StudySessionRepository>());
        services.AddScoped<IStudySessionExportReader>(provider => provider.GetRequiredService<StudySessionRepository>());
        services.AddScoped<IStudySessionTimeZoneProvider, StudySessionTimeZoneProvider>();
        services.AddScoped<IStudySessionsUnitOfWork, StudySessionsUnitOfWork>();
        services.AddSingleton<IModuleModelConfiguration, StudySessionModelConfiguration>();
        return services;
    }

    public static async Task MigrateStudySessionsDatabaseAsync(this IServiceProvider services)
    {
        using var scope = services.CreateScope();
        var context = scope.ServiceProvider.GetRequiredService<StudySessionsDbContext>();
        await context.Database.MigrateAsync();
    }
}
