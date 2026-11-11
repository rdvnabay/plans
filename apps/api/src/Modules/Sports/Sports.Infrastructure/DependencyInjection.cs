using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using PersonalHub.BuildingBlocks.Infrastructure;
using PersonalHub.BuildingBlocks.Infrastructure.Data.Interceptors;
using PersonalHub.Modules.Sports.Application.Abstractions;
using PersonalHub.Modules.Sports.Contracts;
using PersonalHub.Modules.Sports.Infrastructure.Persistence;
using PersonalHub.Modules.Sports.Infrastructure.Repositories;

namespace PersonalHub.Modules.Sports.Infrastructure;

public static class DependencyInjection
{
    public static IServiceCollection AddSportsModuleInfrastructure(
        this IServiceCollection services,
        IConfiguration? configuration = null)
    {
        if (configuration is not null)
        {
            var connectionString = configuration.GetConnectionString("DefaultConnection")
                ?? throw new InvalidOperationException("Connection string 'DefaultConnection' is not configured.");
            services.AddDbContext<SportsDbContext>(options => options
                .UseSqlServer(
                    connectionString,
                    sql => sql.MigrationsHistoryTable("__EFMigrationsHistory", "sports"))
                .AddInterceptors(new UniqueConstraintViolationInterceptor()));
        }

        services.AddScoped<ISportRepository, SportRepository>();
        services.AddScoped<ISportsGoalProgressApi, SqlSportsGoalProgressApi>();
        services.AddScoped<ISportsActivityApi, SqlSportsActivityApi>();
        services.AddScoped<ISportsTimeZoneApi, SqlSportsTimeZoneApi>();
        services.AddScoped<ISportsPreferencesRepository, SportsPreferencesRepository>();
        services.AddScoped<ISportsUnitOfWork, SportsUnitOfWork>();
        services.AddSingleton<IModuleModelConfiguration, SportsModelConfiguration>();
        return services;
    }

    public static async Task MigrateSportsDatabaseAsync(this IServiceProvider services)
    {
        using var scope = services.CreateScope();
        var context = scope.ServiceProvider.GetRequiredService<SportsDbContext>();
        await context.Database.MigrateAsync();
    }
}
