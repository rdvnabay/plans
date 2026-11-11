using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using PersonalHub.BuildingBlocks.Infrastructure.Data.Interceptors;
using PersonalHub.Modules.Health.Application.Abstractions;
using PersonalHub.Modules.Health.Contracts;
using PersonalHub.Modules.Health.Infrastructure.Persistence;
using PersonalHub.Modules.Health.Infrastructure.Repositories;

namespace PersonalHub.Modules.Health.Infrastructure;

public static class DependencyInjection
{
    public static IServiceCollection AddHealthModuleInfrastructure(
        this IServiceCollection services,
        IConfiguration? configuration = null)
    {
        if (configuration is not null)
        {
            var connectionString = configuration.GetConnectionString("DefaultConnection")
                ?? throw new InvalidOperationException("Connection string 'DefaultConnection' is not configured.");
            services.AddDbContext<HealthDbContext>(options => options
                .UseSqlServer(
                    connectionString,
                    sql => sql.MigrationsHistoryTable("__EFMigrationsHistory", "health"))
                .AddInterceptors(new UniqueConstraintViolationInterceptor()));
        }

        services.AddScoped<IHealthRepository, HealthRepository>();
        services.AddScoped<IHealthSummaryReader, SqlHealthSummaryReader>();
        services.AddScoped<IHealthTimeZoneApi, SqlHealthTimeZoneApi>();
        services.AddScoped<IHealthUnitOfWork, HealthUnitOfWork>();
        return services;
    }

    public static async Task MigrateHealthDatabaseAsync(this IServiceProvider services)
    {
        using var scope = services.CreateScope();
        var context = scope.ServiceProvider.GetRequiredService<HealthDbContext>();
        await context.Database.MigrateAsync();
    }
}
