using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using PersonalHub.BuildingBlocks.Infrastructure;
using PersonalHub.BuildingBlocks.Infrastructure.Data.Interceptors;
using PersonalHub.Domain.Abstractions;
using PersonalHub.Modules.Goals.Application.Abstractions;
using PersonalHub.Modules.Goals.Infrastructure.Persistence;
using PersonalHub.Modules.Goals.Infrastructure.Repositories;

namespace PersonalHub.Modules.Goals.Infrastructure;

public static class DependencyInjection
{
    public static IServiceCollection AddGoalsModuleInfrastructure(
        this IServiceCollection services,
        IConfiguration? configuration = null)
    {
        if (configuration is not null)
        {
            var connectionString = configuration.GetConnectionString("DefaultConnection")
                ?? throw new InvalidOperationException("Connection string 'DefaultConnection' is not configured.");
            services.AddDbContext<GoalsDbContext>(options => options
                .UseSqlServer(
                    connectionString,
                    sql => sql.MigrationsHistoryTable("__EFMigrationsHistory", "goals"))
                .AddInterceptors(new UniqueConstraintViolationInterceptor()));
        }

        services.AddScoped<IGoalRepository, GoalRepository>();
        services.AddScoped<IGoalAggregateRepository, GoalRepository>();
        services.AddScoped<IGoalsUnitOfWork, GoalsUnitOfWork>();
        services.AddSingleton<IModuleModelConfiguration, GoalModelConfiguration>();
        return services;
    }

    public static async Task MigrateGoalsDatabaseAsync(this IServiceProvider services)
    {
        using var scope = services.CreateScope();
        var context = scope.ServiceProvider.GetRequiredService<GoalsDbContext>();
        await context.Database.MigrateAsync();
    }
}
