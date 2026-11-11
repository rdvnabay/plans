using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using PersonalHub.BuildingBlocks.Infrastructure.Data.Interceptors;
using PersonalHub.Domain.Abstractions;
using PersonalHub.Modules.DailyTimeline.Application.Abstractions;
using PersonalHub.Modules.DailyTimeline.Infrastructure.Persistence;
using PersonalHub.Modules.DailyTimeline.Infrastructure.Repositories;

namespace PersonalHub.Modules.DailyTimeline.Infrastructure;

public static class DependencyInjection
{
    public static Task MigrateDailyTimelineDatabaseAsync(this IServiceProvider services, CancellationToken cancellationToken = default)
    {
        var dbContext = services.GetRequiredService<DailyTimelineDbContext>();
        return dbContext.Database.MigrateAsync(cancellationToken);
    }

    public static IServiceCollection AddDailyTimelineModuleInfrastructure(
        this IServiceCollection services,
        IConfiguration? configuration = null)
    {
        if (configuration is not null)
        {
            var connectionString = configuration.GetConnectionString("DefaultConnection")
                ?? throw new InvalidOperationException("Connection string 'DefaultConnection' is not configured.");
            services.AddDbContext<DailyTimelineDbContext>(options => options
                .UseSqlServer(connectionString, sql => sql.MigrationsHistoryTable("__EFMigrationsHistory", "daily_timeline"))
                .AddInterceptors(new UniqueConstraintViolationInterceptor()));
        }

        services.AddScoped<IDailyTimelineRepository, DailyTimelineRepository>();
        services.AddScoped<IDailyTimelineUnitOfWork, DailyTimelineUnitOfWork>();
        return services;
    }
}
