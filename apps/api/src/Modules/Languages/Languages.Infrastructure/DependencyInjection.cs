using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using PersonalHub.BuildingBlocks.Infrastructure;
using PersonalHub.BuildingBlocks.Infrastructure.Data.Interceptors;
using PersonalHub.Domain.Abstractions;
using PersonalHub.Modules.Languages.Application.Abstractions;
using PersonalHub.Modules.Languages.Infrastructure.Persistence;
using PersonalHub.Modules.Languages.Infrastructure.Repositories;

namespace PersonalHub.Modules.Languages.Infrastructure;

public static class DependencyInjection
{
    public static IServiceCollection AddLanguagesModuleInfrastructure(
        this IServiceCollection services,
        IConfiguration? configuration = null)
    {
        if (configuration is not null)
        {
            var connectionString = configuration.GetConnectionString("DefaultConnection")
                ?? throw new InvalidOperationException("Connection string 'DefaultConnection' is not configured.");
            services.AddDbContext<LanguagesDbContext>(options => options
                .UseSqlServer(
                    connectionString,
                    sql => sql.MigrationsHistoryTable("__EFMigrationsHistory", "languages"))
                .AddInterceptors(new UniqueConstraintViolationInterceptor()));
        }

        services.AddScoped<ILanguageRepository, LanguageRepository>();
        services.AddScoped<ILanguageProfileRepository, LanguageProfileRepository>();
        services.AddScoped<IVocabularyCardRepository, VocabularyCardRepository>();
        services.AddScoped<ILanguagesActivityRepository, SqlLanguagesActivityApi>();
        services.AddScoped<ILanguagesUnitOfWork, LanguagesUnitOfWork>();
        services.AddSingleton<IModuleModelConfiguration, LanguagesModelConfiguration>();
        return services;
    }

    public static async Task MigrateLanguagesDatabaseAsync(this IServiceProvider services)
    {
        using var scope = services.CreateScope();
        var context = scope.ServiceProvider.GetRequiredService<LanguagesDbContext>();
        await context.Database.MigrateAsync();
    }
}
