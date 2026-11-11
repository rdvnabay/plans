using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using PersonalHub.BuildingBlocks.Infrastructure;
using PersonalHub.BuildingBlocks.Infrastructure.Data.Interceptors;
using PersonalHub.Domain.Abstractions;
using PersonalHub.Modules.Islam.Application.Abstractions;
using PersonalHub.Modules.Islam.Infrastructure.Persistence;
using PersonalHub.Modules.Islam.Infrastructure.Repositories;

namespace PersonalHub.Modules.Islam.Infrastructure;

public static class DependencyInjection
{
    public static IServiceCollection AddIslamModuleInfrastructure(
        this IServiceCollection services,
        IConfiguration? configuration = null)
    {
        if (configuration is not null)
        {
            var connectionString = configuration.GetConnectionString("DefaultConnection")
                ?? throw new InvalidOperationException("Connection string 'DefaultConnection' is not configured.");
            services.AddDbContext<IslamDbContext>(options => options
                .UseSqlServer(
                    connectionString,
                    sql => sql.MigrationsHistoryTable("__EFMigrationsHistory", "islam"))
                .AddInterceptors(new UniqueConstraintViolationInterceptor()));
        }

        services.AddScoped<IIslamRepository, IslamRepository>();
        services.AddScoped<IIslamCategoryRepository, IslamCategoryRepository>();
        services.AddScoped<IIslamActivityRepository, SqlIslamActivityApi>();
        services.AddScoped<IPrayerTrackingRepository, PrayerTrackingRepository>();
        services.AddScoped<IQuranReadingProgressRepository, QuranReadingProgressRepository>();
        services.AddScoped<IIslamUnitOfWork, IslamUnitOfWork>();
        services.AddSingleton<IModuleModelConfiguration, IslamModelConfiguration>();
        return services;
    }

    public static async Task MigrateIslamDatabaseAsync(this IServiceProvider services)
    {
        using var scope = services.CreateScope();
        var context = scope.ServiceProvider.GetRequiredService<IslamDbContext>();
        await context.Database.MigrateAsync();
    }
}
