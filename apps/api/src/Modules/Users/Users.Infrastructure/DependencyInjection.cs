using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using PersonalHub.BuildingBlocks.Infrastructure.Data.Interceptors;
using PersonalHub.Modules.Users.Application.Abstractions;
using PersonalHub.Modules.Users.Contracts;
using PersonalHub.Modules.Users.Infrastructure.Persistence;
using PersonalHub.Modules.Users.Infrastructure.Repositories;

namespace PersonalHub.Modules.Users.Infrastructure;

public static class DependencyInjection
{
    public static IServiceCollection AddUsersModuleInfrastructure(
        this IServiceCollection services,
        IConfiguration? configuration = null)
    {
        if (configuration is not null)
        {
            var connectionString = configuration.GetConnectionString("DefaultConnection")
                ?? throw new InvalidOperationException("Connection string 'DefaultConnection' is not configured.");
            services.AddDbContext<UsersDbContext>(options => options
                .UseSqlServer(
                    connectionString,
                    sql => sql.MigrationsHistoryTable("__EFMigrationsHistory", "users"))
                .AddInterceptors(new UniqueConstraintViolationInterceptor()));
        }

        services.AddScoped<IUserPreferencesRepository, UserPreferencesRepository>();
        services.AddScoped<IUserTimeZoneProvider, SqlUserTimeZoneProvider>();
        return services;
    }

    public static async Task MigrateUsersDatabaseAsync(this IServiceProvider services)
    {
        using var scope = services.CreateScope();
        var context = scope.ServiceProvider.GetRequiredService<UsersDbContext>();
        await context.Database.MigrateAsync();
    }
}
