using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using PersonalHub.BuildingBlocks.Infrastructure;
using PersonalHub.BuildingBlocks.Infrastructure.Data.Interceptors;
using PersonalHub.Domain.Abstractions;
using PersonalHub.Modules.Tech.Application.Abstractions;
using PersonalHub.Modules.Tech.Infrastructure.Persistence;
using PersonalHub.Modules.Tech.Infrastructure.Repositories;

namespace PersonalHub.Modules.Tech.Infrastructure;

public static class DependencyInjection
{
    public static IServiceCollection AddTechModuleInfrastructure(
        this IServiceCollection services,
        IConfiguration? configuration = null)
    {
        if (configuration is not null)
        {
            var connectionString = configuration.GetConnectionString("DefaultConnection")
                ?? throw new InvalidOperationException("Connection string 'DefaultConnection' is not configured.");
            services.AddDbContext<TechDbContext>(options => options
                .UseSqlServer(
                    connectionString,
                    sql => sql.MigrationsHistoryTable("__EFMigrationsHistory", "tech"))
                .AddInterceptors(new UniqueConstraintViolationInterceptor()));
        }

        services.AddScoped<ITechRepository, TechRepository>();
        services.AddScoped<ITechCurriculumRepository, TechCurriculumRepository>();
        services.AddScoped<ITechActivityRepository, SqlTechActivityApi>();
        services.AddScoped<ITechUnitOfWork, TechUnitOfWork>();
        services.AddSingleton<IModuleModelConfiguration, TechModelConfiguration>();
        return services;
    }

    public static async Task MigrateTechDatabaseAsync(this IServiceProvider services)
    {
        using var scope = services.CreateScope();
        var context = scope.ServiceProvider.GetRequiredService<TechDbContext>();
        await context.Database.MigrateAsync();
    }
}
