using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using PersonalHub.Modules.Budget.Application.Abstractions;
using PersonalHub.Modules.Budget.Domain.Abstractions;
using PersonalHub.Modules.Budget.Infrastructure.Persistence;
using PersonalHub.Modules.Budget.Infrastructure.Persistence.Repositories;

namespace PersonalHub.Modules.Budget.Infrastructure;

public static class BudgetModule
{
    public static Task MigrateBudgetDatabaseAsync(
        this IServiceProvider services,
        CancellationToken cancellationToken = default
    )
    {
        var dbContext = services.GetRequiredService<BudgetDbContext>();
        return dbContext.Database.MigrateAsync(cancellationToken);
    }

    public static IServiceCollection AddBudgetModuleInfrastructure(
        this IServiceCollection services,
        IConfiguration configuration
    )
    {
        var connectionString =
            configuration.GetConnectionString("DefaultConnection")
            ?? throw new InvalidOperationException(
                "Connection string 'DefaultConnection' is not configured."
            );
        services.AddDbContext<BudgetDbContext>(options =>
            options.UseSqlServer(
                connectionString,
                sql => sql.MigrationsHistoryTable("__EFMigrationsHistory", "budget")
            )
        );
        services.AddScoped<IBudgetRepository, SqlBudgetRepository>();
        services.AddScoped<IBudgetUnitOfWork, BudgetUnitOfWork>();
        return services;
    }
}
