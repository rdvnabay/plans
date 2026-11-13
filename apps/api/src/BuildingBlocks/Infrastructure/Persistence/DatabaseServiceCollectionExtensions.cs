using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using PersonalHub.BuildingBlocks.Infrastructure.Data.Interceptors;

namespace PersonalHub.BuildingBlocks.Infrastructure.Persistence;

public static class DatabaseServiceCollectionExtensions
{
    /// <summary>
    /// Configures and registers a DbContext with provider abstraction (SQL Server default, prepared for PostgreSQL),
    /// shared interceptors, and consistent schema-specific migration history tables.
    /// </summary>
    public static IServiceCollection AddModuleDbContext<TContext>(
        this IServiceCollection services,
        IConfiguration configuration,
        string schema,
        Action<DbContextOptionsBuilder>? configureOptions = null)
        where TContext : DbContext
    {
        ArgumentNullException.ThrowIfNull(services);
        ArgumentNullException.ThrowIfNull(configuration);
        ArgumentException.ThrowIfNullOrWhiteSpace(schema);

        var connectionString = configuration.GetConnectionString("DefaultConnection")
            ?? throw new InvalidOperationException("Connection string 'DefaultConnection' is not configured.");

        var providerString = configuration[$"{DatabaseOptions.SectionName}:Provider"];
        var provider = Enum.TryParse<DatabaseProvider>(providerString, ignoreCase: true, out var parsedProvider)
            ? parsedProvider
            : DatabaseProvider.SqlServer;

        services.AddDbContext<TContext>((serviceProvider, options) =>
        {
            options.AddInterceptors(new UniqueConstraintViolationInterceptor());

            switch (provider)
            {
                case DatabaseProvider.SqlServer:
                    options.UseSqlServer(connectionString, sql =>
                    {
                        sql.MigrationsHistoryTable("__EFMigrationsHistory", schema);
                    });
                    break;

                case DatabaseProvider.PostgreSql:
                    throw new NotSupportedException(
                        "PostgreSQL provider is prepared in the architectural abstraction and will be active once Npgsql package is enabled.");

                default:
                    throw new InvalidOperationException($"Unsupported database provider: {provider}");
            }

            configureOptions?.Invoke(options);
        });

        return services;
    }
}
