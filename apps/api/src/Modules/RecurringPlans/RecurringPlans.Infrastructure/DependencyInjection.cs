using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using PersonalHub.BuildingBlocks.Infrastructure;
using PersonalHub.Infrastructure.Data.Interceptors;
using PersonalHub.Modules.RecurringPlans.Application.Abstractions;
using PersonalHub.Modules.RecurringPlans.Infrastructure.Persistence;
using PersonalHub.Modules.RecurringPlans.Infrastructure.Repositories;

namespace PersonalHub.Modules.RecurringPlans.Infrastructure;

public static class DependencyInjection
{
    public static IServiceCollection AddRecurringPlansModuleInfrastructure(
        this IServiceCollection services,
        IConfiguration? configuration = null)
    {
        if (configuration is not null)
        {
            var connectionString = configuration.GetConnectionString("DefaultConnection")
                ?? throw new InvalidOperationException("Connection string 'DefaultConnection' is not configured.");
            services.AddDbContext<RecurringPlansDbContext>(options => options
                .UseSqlServer(
                    connectionString,
                    sql => sql.MigrationsHistoryTable("__EFMigrationsHistory", "recurring_plans"))
                .AddInterceptors(new UniqueConstraintViolationInterceptor()));
        }

        services.AddScoped<IRecurringPlanRepository, SqlRecurringPlanRepository>();
        services.AddScoped<IRecurringPlanClock, RecurringPlanClockAdapter>();
        services.AddScoped<IRecurringPlansUnitOfWork, RecurringPlansUnitOfWork>();
        services.AddSingleton<IModuleModelConfiguration, RecurringPlanModelConfiguration>();
        return services;
    }

    public static async Task MigrateRecurringPlansDatabaseAsync(this IServiceProvider services)
    {
        using var scope = services.CreateScope();
        var context = scope.ServiceProvider.GetRequiredService<RecurringPlansDbContext>();
        await context.Database.MigrateAsync();
    }
}
